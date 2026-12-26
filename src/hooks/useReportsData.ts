import { useState, useEffect, useMemo } from "react";
import { supabase } from "../supabase/client";
import { SERVICES, SALON_SLOTS, BOOKING_STATUS, DOG_SIZE, ALL_DAYS, isNoShowReason } from "../constants/index";
import { getDefaultOpenForDate } from "../engine/utils";
import { computeBookingPricing, isCountableBooking } from "../engine/bookingRules";
import { computeFillRate } from "../engine/utilisation";
import {
  computeSlotFill,
  computeSlotLevers,
  computeServiceValue,
  computeOutcomes,
  computeSourceMix,
  computeCollectedByMethod,
  type AnalyticsEvent,
} from "../engine/reportsAnalytics";
import { fetchDaySettingsWeek } from "../supabase/queries/bootQueries.js";
import { fetchAllPostgrestPages } from "../supabase/pagination";
import { logger } from "../lib/logger";
import type { Booking, Dog, Human } from "../types/index";

/** Open-day predicate: did/does the salon open on this "YYYY-MM-DD" date? */
export type IsOpenDate = (dateStr: string) => boolean;

/**
 * Weekday default (Mon–Wed open) — the fallback when no per-date day_settings
 * row exists. Used everywhere as the "at minimum" rule so closed-by-default
 * weekdays (Thu–Sun) never reach an aggregation, average or "busiest/quietest"
 * pick, even before any settings are fetched.
 */
function defaultIsOpen(dateStr: string): boolean {
  return getDefaultOpenForDate(new Date(dateStr + "T00:00:00"));
}

type ReportDogMap = Record<string, { humanId: string; customPrice: number | null }>;
type ReportHumanMap = Record<string, string>;

// Offline report sources can hold app-shaped bookings or legacy sample rows
// (numeric ids, snake_case fields), so every field is read defensively.
interface ReportSalonBooking extends Partial<Omit<Booking, "id">> {
  id?: string | number;
  dog_id?: string;
  booking_date?: string;
}

interface ReportBookingRow {
  id: string;
  booking_date: string;
  service: string;
  size: string;
  status: string;
  payment: string;
  slot: string;
  dog_id: string;
  addons: string[];
  deposit_amount: number | null;
  // Extra columns the decision reports need (2C outcomes, 2E source). Optional
  // so offline/legacy rows without them degrade to null.
  cancel_reason?: string | null;
  created_by_role?: string | null;
  source?: string | null;
  reminder_confirmed_at?: string | null;
  checked_in_at?: string | null;
  ready_at?: string | null;
  payment_method?: string | null;
  paid_amount?: number | null;
  price_override?: number | null;
}

/** Per-date extra/immediate slot levers, for the 2A uptake report. */
type DaySettingsLevers = Record<string, { extra_slots: string[]; immediate_slots: string[] }>;

interface ReportSourceData {
  bookings: ReportBookingRow[];
  dogMap: ReportDogMap;
  humanMap: ReportHumanMap;
}

interface SalonReportSource {
  bookingsByDate?: Record<string, ReportSalonBooking[]>;
  dogs?: Record<string, Dog>;
  humans?: Record<string, Human>;
}

const EMPTY_REPORT_SOURCE: ReportSourceData = {
  bookings: [],
  dogMap: {},
  humanMap: {},
};

// -- Utility functions -------------------------------------------------------

export function fmtSlot(slot: string): string {
  const [h, m] = slot.split(":").map(Number);
  const suffix = h < 12 ? "am" : "pm";
  return `${h > 12 ? h - 12 : h === 0 ? 12 : h}:${String(m).padStart(2, "0")}${suffix}`;
}

function datesInRange(n: number, today: Date): string[] {
  const out: string[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    out.push(toLocal(d));
  }
  return out;
}

export function fmtLabel(dateStr: string, short: boolean): string {
  const d = new Date(dateStr + "T00:00:00");
  return short
    ? d.toLocaleDateString("en-GB", { day: "numeric", month: "short" })
    : d.toLocaleDateString("en-GB", { weekday: "short" });
}

function toLocal(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function fullName(human: Partial<Human> | null | undefined): string {
  if (!human) return "";
  return (
    human.fullName ||
    `${human.name || ""} ${human.surname || ""}`.trim()
  );
}

function stableFallbackId(prefix: string, ...parts: unknown[]): string {
  const key = parts
    .map((part) => String(part ?? ""))
    .join("-")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${prefix}:${key || "unknown"}`;
}

function findHuman(
  humans: Record<string, Human>,
  value: unknown,
): Human | null {
  const target = String(value ?? "").trim();
  if (!target) return null;
  if (humans[target]) return humans[target];

  return (
    Object.values(humans).find((human) => {
      const name = fullName(human);
      return human.id === target || name === target;
    }) || null
  );
}

function findDog(dogs: Record<string, Dog>, value: unknown): Dog | null {
  const target = String(value ?? "").trim();
  if (!target) return null;
  if (dogs[target]) return dogs[target];

  return (
    Object.values(dogs).find(
      (dog) => dog.id === target || dog.name === target,
    ) || null
  );
}

export function buildReportSourceFromSalon(
  source: SalonReportSource = {},
): ReportSourceData {
  const bookingsByDate = source.bookingsByDate || {};
  const dogs = source.dogs || {};
  const humans = source.humans || {};
  const dogMap: ReportDogMap = {};
  const humanMap: ReportHumanMap = {};
  const bookings: ReportBookingRow[] = [];

  Object.values(humans).forEach((human) => {
    if (human.id) humanMap[human.id] = fullName(human) || "Unknown";
  });

  Object.values(dogs).forEach((dog) => {
    const owner = findHuman(humans, dog._humanId || dog.humanId);
    const humanId =
      dog._humanId ||
      owner?.id ||
      stableFallbackId("human", dog.humanId || "unknown");
    const dogId = dog.id || stableFallbackId("dog", dog.name);
    dogMap[dogId] = {
      humanId,
      customPrice: dog.customPrice ?? null,
    };
    if (!humanMap[humanId]) {
      humanMap[humanId] = fullName(owner) || dog.humanId || "Unknown";
    }
  });

  Object.entries(bookingsByDate).forEach(([dateStr, dayBookings]) => {
    (dayBookings || []).forEach((booking, index) => {
      const dog = findDog(dogs, booking._dogId || booking.dog_id || booking.dogName);
      const owner = findHuman(
        humans,
        booking._ownerId || booking.owner || dog?._humanId || dog?.humanId,
      );
      const dogId =
        booking._dogId ||
        booking.dog_id ||
        dog?.id ||
        stableFallbackId("dog", dateStr, booking.id ?? index, booking.dogName);
      const humanId =
        booking._ownerId ||
        dog?._humanId ||
        owner?.id ||
        stableFallbackId("human", booking.owner || dog?.humanId || "unknown");

      dogMap[dogId] = {
        humanId,
        customPrice: dog?.customPrice ?? dogMap[dogId]?.customPrice ?? null,
      };
      if (!humanMap[humanId]) {
        humanMap[humanId] = fullName(owner) || booking.owner || dog?.humanId || "Unknown";
      }

      bookings.push({
        id: String(booking.id ?? `${dateStr}-${index}`),
        booking_date: booking.booking_date || booking._bookingDate || dateStr,
        service: booking.service || "full-groom",
        size: booking.size || dog?.size || "small",
        status: booking.status || BOOKING_STATUS.BOOKED,
        payment: booking.payment || "",
        slot: booking.slot || "",
        dog_id: dogId,
        addons: booking.addons || [],
        deposit_amount: booking.depositAmount ?? null,
        cancel_reason: booking.cancelReason ?? null,
        created_by_role: booking.createdByRole ?? null,
        source: booking.source ?? null,
        reminder_confirmed_at: booking.reminderConfirmedAt ?? null,
        checked_in_at: booking.checkedInAt ?? null,
        ready_at: booking.readyAt ?? null,
        payment_method: booking.paymentMethod ?? null,
        paid_amount: booking.paidAmount ?? null,
      });
    });
  });

  return { bookings, dogMap, humanMap };
}

export function computeReportStats(
  days: number,
  bookings: ReportBookingRow[],
  dogMap: ReportDogMap,
  humanMap: ReportHumanMap,
  today: Date = new Date(),
  isOpen: IsOpenDate = defaultIsOpen,
) {
  const todayStr = toLocal(today);
  const cutoff = new Date(today);
  cutoff.setDate(cutoff.getDate() - days);
  const cutoffStr = toLocal(cutoff);
  // Lower bound for the previous period, so "prev" is the symmetric window
  // (cutoff − N, cutoff] rather than all history before the current window —
  // otherwise every period-over-period delta compares last-N-days against
  // everything-ever-before. The fetch already pulls today − 2*days of rows.
  const prevCutoff = new Date(today);
  prevCutoff.setDate(prevCutoff.getDate() - days * 2);
  const prevCutoffStr = toLocal(prevCutoff);

  // Open-days-only: closed dates (per day_settings, falling back to the weekday
  // default) never enter any aggregation, average or "busiest/quietest" pick —
  // the salon opens Mon–Wed, so 7-weekday stats produced nonsense otherwise.
  // Cancelled bookings are excluded everywhere via the shared isCountableBooking
  // rule. The current window is also capped at today so upcoming bookings don't
  // inflate the KPIs above what the revenue-trend chart (which stops at today)
  // can show — KPI totals then equal the chart total by construction.
  const cur = bookings.filter(
    (b) =>
      b.booking_date > cutoffStr &&
      b.booking_date <= todayStr &&
      isCountableBooking(b) &&
      isOpen(b.booking_date),
  );
  const prev = bookings.filter(
    (b) =>
      b.booking_date > prevCutoffStr &&
      b.booking_date <= cutoffStr &&
      isCountableBooking(b) &&
      isOpen(b.booking_date),
  );

  // Single pricing source (computeBookingPricing) — same engine the cash-up and
  // booking cards use, so add-ons, per-booking one-off prices, usual custom
  // prices and the expected/still-to-collect split all agree across the page.
  const pricingOf = (b: ReportBookingRow) =>
    computeBookingPricing({
      service: b.service,
      size: b.size,
      bookingDate: b.booking_date,
      addons: b.addons,
      payment: b.payment,
      depositAmount: b.deposit_amount,
      priceOverride: b.price_override,
      customPrice: dogMap[b.dog_id]?.customPrice,
    });
  const priceOf = (b: ReportBookingRow) => pricingOf(b).subtotal;
  const dueOf = (b: ReportBookingRow) => pricingOf(b).amountDue;

  const sumBy = (
    list: ReportBookingRow[],
    fn: (b: ReportBookingRow) => number,
  ) => list.reduce((s, b) => s + fn(b), 0);

  const curRev = sumBy(cur, priceOf);
  const prevRev = sumBy(prev, priceOf);
  // Expected vs collected: amountDue is what's still to take at pick-up.
  const curDue = sumBy(cur, dueOf);
  const prevDue = sumBy(prev, dueOf);
  const curN = cur.length;
  const prevN = prev.length;
  const avgPer = curN > 0 ? curRev / curN : 0;
  const prevAvgPer = prevN > 0 ? prevRev / prevN : 0;

  const allDates = datesInRange(days, today);
  const openDayDates = allDates.filter(isOpen);
  // Denominator = open calendar days in the window (not "days that happened to
  // have a booking"), so closed days don't distort the seat-fill rate.
  const openDays = openDayDates.length;
  // Capacity against the salon's real daily limit (DAILY_DOG_CAP), the same
  // scale the weekly calendar's Full/Steady/Quiet badge uses.
  const util = computeFillRate(curN, openDays);

  const dailyRev: Record<string, number> = {};
  const dailyCount: Record<string, number> = {};
  cur.forEach((b) => {
    dailyRev[b.booking_date] = (dailyRev[b.booking_date] || 0) + priceOf(b);
    dailyCount[b.booking_date] = (dailyCount[b.booking_date] || 0) + 1;
  });

  const chart =
    days <= 30
      ? // Daily view: plot open dates only — no £0 closed-day bars cluttering it.
        openDayDates.map((d) => ({
          date: d,
          rev: dailyRev[d] || 0,
          count: dailyCount[d] || 0,
        }))
      : // Weekly view: chunk the full calendar by 7 so weeks align; closed days
        // sum to 0 because dailyRev only holds open-day rows.
        Array.from({ length: Math.ceil(allDates.length / 7) }, (_, i) => {
        const week = allDates.slice(i * 7, i * 7 + 7);
        return {
          date: week[0],
          rev: week.reduce((s, d) => s + (dailyRev[d] || 0), 0),
          count: week.reduce((s, d) => s + (dailyCount[d] || 0), 0),
        };
      });
  const maxChartRev = Math.max(...chart.map((d) => d.rev), 1);

  const svcAcc: Record<string, { n: number; rev: number }> = {};
  cur.forEach((b) => {
    if (!svcAcc[b.service]) svcAcc[b.service] = { n: 0, rev: 0 };
    svcAcc[b.service].n++;
    svcAcc[b.service].rev += priceOf(b);
  });
  const svcs = SERVICES.map((s) => ({
    ...s,
    n: svcAcc[s.id]?.n || 0,
    rev: svcAcc[s.id]?.rev || 0,
  })).sort((a, b) => b.rev - a.rev);
  const maxSvcRev = Math.max(...svcs.map((s) => s.rev), 1);

  const szAcc: Record<string, { n: number; rev: number }> = {};
  cur.forEach((b) => {
    const sz = b.size || "small";
    if (!szAcc[sz]) szAcc[sz] = { n: 0, rev: 0 };
    szAcc[sz].n++;
    szAcc[sz].rev += priceOf(b);
  });
  const sizes = ["small", "medium", "large"].map((s) => ({
    size: s,
    label: s.charAt(0).toUpperCase() + s.slice(1),
    n: szAcc[s]?.n || 0,
    rev: szAcc[s]?.rev || 0,
    pct: curN > 0 ? ((szAcc[s]?.n || 0) / curN) * 100 : 0,
  }));

  const dayLabels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const dayAcc = Array.from({ length: 7 }, () => ({ n: 0, rev: 0 }));
  cur.forEach((b) => {
    const d = new Date(b.booking_date + "T00:00:00").getDay();
    const idx = d === 0 ? 6 : d - 1;
    dayAcc[idx].n++;
    dayAcc[idx].rev += priceOf(b);
  });
  // `open` marks the weekdays the salon generally trades (Mon–Wed via ALL_DAYS).
  // Closed weekdays are never rendered or ranked — busiest/quietest are chosen
  // from open weekdays only.
  const dow = dayAcc.map((d, i) => ({
    label: dayLabels[i],
    open: ALL_DAYS[i]?.defaultOpen ?? false,
    ...d,
  }));
  const openDow = dow.filter((d) => d.open);
  const maxDowN = Math.max(...openDow.map((d) => d.n), 1);
  const busiestDay = openDow.reduce(
    (best, d) => (d.n > best.n ? d : best),
    openDow[0] ?? dow[0],
  );

  const slotAcc: Record<string, number> = {};
  cur.forEach((b) => {
    if (b.slot) slotAcc[b.slot] = (slotAcc[b.slot] || 0) + 1;
  });
  const slots = SALON_SLOTS.map((s) => ({
    slot: s,
    label: fmtSlot(s),
    n: slotAcc[s] || 0,
  }));
  const maxSlotN = Math.max(...slots.map((s) => s.n), 1);
  const busiestSlot = slots.reduce(
    (best, s) => (s.n > best.n ? s : best),
    slots[0],
  );

  const pastCur = cur.filter((b) => b.booking_date < todayStr);
  const statusAcc: Record<string, number> = {};
  pastCur.forEach((b) => {
    statusAcc[b.status] = (statusAcc[b.status] || 0) + 1;
  });
  const totalPast = pastCur.length;

  // A no-show is a customer who did not turn up: staff cancel the booking and
  // record a "No-show" reason. A past booking still sitting on "Booked" is
  // unfinished paperwork, not an absence — it is the salon that has not closed
  // the record. Counting those as no-shows overstated the rate roughly 2x and,
  // worse, got *worse* the busier the salon was, because admin slipped further
  // behind. They are reported separately as work to classify (/needs-attention).
  const needsClassificationN = statusAcc[BOOKING_STATUS.BOOKED] || 0;

  // Terminal rows never reach `cur`/`prev` (isCountableBooking drops them), so
  // no-shows are counted straight off the raw rows, applying the same window,
  // open-day and past-only rules the countable cohorts use.
  //
  // Matches the No-show STATUS first. The second arm is pre-migration
  // compatibility: before 20260919090000 a no-show was a Cancelled row
  // carrying the reason, and a row that escaped conversion should still be
  // counted rather than silently dropping the salon's no-show rate to zero.
  const confirmedNoShowsIn = (afterStr: string, beforeStr: string): number =>
    bookings.filter(
      (b) =>
        b.booking_date > afterStr &&
        b.booking_date < beforeStr &&
        (b.status === BOOKING_STATUS.NO_SHOW ||
          (b.status === BOOKING_STATUS.CANCELLED && isNoShowReason(b.cancel_reason))) &&
        isOpen(b.booking_date),
    ).length;

  // Denominator: appointments that actually reached their slot — everything not
  // cancelled in advance, plus the no-shows themselves. A booking cancelled
  // ahead of time never reached a slot, so it is not attendance evidence either
  // way and must not dilute the rate.
  const noShowN = confirmedNoShowsIn(cutoffStr, todayStr);
  const noShowDenom = totalPast + noShowN;
  const noShowRate = noShowDenom > 0 ? (noShowN / noShowDenom) * 100 : 0;

  const prevPast = prev.filter((b) => b.booking_date < cutoffStr).length;
  const prevNoShowN = confirmedNoShowsIn(prevCutoffStr, cutoffStr);
  const prevNoShowDenom = prevPast + prevNoShowN;
  const prevNoShowRate =
    prevNoShowDenom > 0 ? (prevNoShowN / prevNoShowDenom) * 100 : 0;

  const custAcc: Record<string, { n: number; rev: number; dogs: Set<string> }> = {};
  cur.forEach((b) => {
    const hId = dogMap[b.dog_id]?.humanId;
    if (!hId) return;
    if (!custAcc[hId]) custAcc[hId] = { n: 0, rev: 0, dogs: new Set() };
    custAcc[hId].n++;
    custAcc[hId].rev += priceOf(b);
    custAcc[hId].dogs.add(b.dog_id);
  });
  const topCusts = Object.entries(custAcc)
    .sort(([, a], [, b]) => b.rev - a.rev)
    .slice(0, 5)
    .map(([id, d]) => ({
      name: humanMap[id] || "Unknown",
      n: d.n,
      rev: d.rev,
      dogs: d.dogs.size,
    }));
  const uniqueCusts = Object.keys(custAcc).length;
  const revPerCust = uniqueCusts > 0 ? curRev / uniqueCusts : 0;
  const prevCustAcc: Record<string, boolean> = {};
  prev.forEach((b) => {
    const hId = dogMap[b.dog_id]?.humanId;
    if (hId) prevCustAcc[hId] = true;
  });
  const prevUniqueCusts = Object.keys(prevCustAcc).length;

  return {
    curRev,
    prevRev,
    curDue,
    prevDue,
    curN,
    prevN,
    avgPer,
    prevAvgPer,
    util,
    openDays,
    chart,
    maxChartRev,
    svcs,
    maxSvcRev,
    sizes,
    dow,
    maxDowN,
    busiestDay,
    slots,
    maxSlotN,
    busiestSlot,
    statusAcc,
    totalPast,
    noShowN,
    noShowRate,
    noShowDenom,
    needsClassificationN,
    prevNoShowRate,
    topCusts,
    uniqueCusts,
    prevUniqueCusts,
    revPerCust,
  };
}

export function buildChartLabels(chart: Array<unknown>, days: number): number[] {
  const len = chart.length;
  if (!len) return [];
  if (days <= 7) return chart.map((_, i) => i);
  const step = Math.max(Math.floor(len / 5), 1);
  const indices: number[] = [];
  for (let i = 0; i < len; i += step) indices.push(i);
  if (indices[indices.length - 1] !== len - 1) indices.push(len - 1);
  return indices;
}

export function buildReportInsights(stats: ReturnType<typeof computeReportStats>) {
  const out: Record<string, string> = {};

  if (stats.svcs.length > 0 && stats.curRev > 0) {
    const top = stats.svcs[0];
    const pct = ((top.rev / stats.curRev) * 100).toFixed(0);
    out.service = `${top.name} drives ${pct}% of your revenue (\u00A3${top.rev.toFixed(0)} from ${top.n} bookings).`;
  }

  const large = stats.sizes.find((s) => s.size === DOG_SIZE.LARGE);
  if (large && large.pct > 0 && stats.curRev > 0) {
    const revPct = ((large.rev / stats.curRev) * 100).toFixed(0);
    if (parseFloat(revPct) > large.pct + 5) {
      out.size = `Large dogs are ${large.pct.toFixed(0)}% of bookings but ${revPct}% of revenue \u2014 high-value appointments.`;
    }
  }

  if (stats.busiestDay.n > 0) {
    const quietest = stats.dow
      .filter((d) => d.open)
      .reduce((q, d) => (d.n < q.n && d.n > 0 ? d : q), stats.busiestDay);
    if (quietest.label !== stats.busiestDay.label) {
      out.day = `${stats.busiestDay.label} is your busiest day. ${quietest.label} is quietest \u2014 a good candidate for promotions.`;
    } else {
      out.day = `${stats.busiestDay.label} is your busiest day with ${stats.busiestDay.n} bookings.`;
    }
  }

  if (stats.totalPast > 5) {
    const unclassified = stats.needsClassificationN;
    if (stats.noShowRate > 15) {
      out.health = `${stats.noShowRate.toFixed(0)}% confirmed no-show rate is high. Booking reminders could recover significant lost revenue.`;
    } else if (unclassified > 0) {
      // A low no-show rate on top of unclosed paperwork is ignorance, not good
      // news. Say what is missing rather than congratulating the salon on it.
      out.health = `${unclassified} past booking${unclassified === 1 ? "" : "s"} still need${unclassified === 1 ? "s" : ""} closing off \u2014 until ${unclassified === 1 ? "it is" : "they are"} classified, the attendance figure is incomplete.`;
    } else if (stats.noShowRate < 5) {
      out.health =
        "Strong attendance \u2014 your confirmed no-show rate is well below the industry average of 10-15%.";
    }
  }

  if (stats.util > 0) {
    if (stats.util < 50 && stats.openDays > 3) {
      out.capacity = `Running at ${stats.util.toFixed(0)}% capacity \u2014 room to grow without adding hours or staff.`;
    } else if (stats.util > 85) {
      out.capacity = `At ${stats.util.toFixed(0)}% capacity \u2014 consider adding slots or opening an extra day.`;
    }
  }

  return out;
}

// -- Hook --------------------------------------------------------------------

export function useReportsData(days: number, source?: SalonReportSource) {
  const [fetching, setFetching] = useState(true);
  // Which period the figures below belong to. A period change is "loading"
  // from its first render, so one period's figures never paint under another's
  // heading while the effect catches up.
  const [settledDays, setSettledDays] = useState<number | null>(null);
  const loading = fetching || settledDays !== days;
  const [error, setError] = useState<string | null>(null);
  const [reportSource, setReportSource] =
    useState<ReportSourceData>(EMPTY_REPORT_SOURCE);
  // Per-date open/closed across the analytics window. Empty ⇒ every date falls
  // back to the weekday default (Mon–Wed) via `defaultIsOpen`.
  const [dayOpenByDate, setDayOpenByDate] = useState<Record<string, boolean>>(
    {},
  );
  const [daySettingsLevers, setDaySettingsLevers] = useState<DaySettingsLevers>({});
  const [bookingEvents, setBookingEvents] = useState<AnalyticsEvent[]>([]);

  // In online mode the hook reads Supabase directly, so SalonContext realtime
  // churn on `source` must not trigger a full refetch storm; only offline/demo
  // mode reacts to `source` changes.
  const offlineSource = supabase ? undefined : source;

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      if (!supabase) {
        const computedOfflineSource = buildReportSourceFromSalon(offlineSource);
        if (!controller.signal.aborted) {
          setReportSource(computedOfflineSource);
          // Offline has no historical per-date settings — default (Mon–Wed) —
          // and no events/levers, so the outcomes + uptake reports degrade.
          setDayOpenByDate({});
          setDaySettingsLevers({});
          setBookingEvents([]);
          setError(null);
          setSettledDays(days);
          setFetching(false);
        }
        return;
      }

      const client = supabase;
      setFetching(true);
      setError(null);
      try {
        const since = new Date();
        since.setDate(since.getDate() - days * 2);
        const sinceStr = toLocal(since);
        const sinceIso = since.toISOString();
        const todayStr = toLocal(new Date());

        const [bk, dg, hm, ds, ev] = await Promise.all([
          fetchAllPostgrestPages(
            (from, to) =>
              client
                .from("bookings")
                .select("id, booking_date, service, size, status, payment, slot, dog_id, addons, deposit_amount, price_override, cancel_reason, created_by_role, source, reminder_confirmed_at, checked_in_at, ready_at, payment_method, paid_amount")
                .gte("booking_date", sinceStr)
                .order("booking_date", { ascending: true })
                .order("id", { ascending: true })
                .range(from, to)
                .abortSignal(controller.signal),
            { signal: controller.signal },
          ),
          fetchAllPostgrestPages(
            (from, to) =>
              client
                .from("dogs")
                .select("id, human_id, custom_price")
                .order("id", { ascending: true })
                .range(from, to)
                .abortSignal(controller.signal),
            { signal: controller.signal },
          ),
          fetchAllPostgrestPages(
            (from, to) =>
              client
                .from("humans")
                .select("id, name, surname")
                .order("id", { ascending: true })
                .range(from, to)
                .abortSignal(controller.signal),
            { signal: controller.signal },
          ),
          // Same source/shape useDaySettings uses, over the analytics window.
          fetchDaySettingsWeek(client, sinceStr, todayStr, controller.signal),
          // Lifecycle events (reschedule/cancel) for the outcomes report (2C).
          fetchAllPostgrestPages(
            (from, to) =>
              client
                .from("booking_events")
                .select("event_type, occurred_at, booking_date, slot, service, cancel_reason, previous_booking_date, previous_slot")
                .gte("occurred_at", sinceIso)
                .order("occurred_at", { ascending: true })
                .order("id", { ascending: true })
                .range(from, to)
                .abortSignal(controller.signal),
            { signal: controller.signal },
          ),
        ]);

        if (controller.signal.aborted) return;
        if (bk.error || dg.error || hm.error) {
          throw new Error(
            [
              bk.error?.message,
              dg.error?.message,
              hm.error?.message,
            ]
              .filter(Boolean)
              .join(" | "),
          );
        }

        const dogMap: ReportDogMap = {};
        dg.data.forEach((d) => {
          dogMap[d.id] = { humanId: d.human_id, customPrice: d.custom_price };
        });

        const humanMap: ReportHumanMap = {};
        hm.data.forEach((h) => {
          humanMap[h.id] = `${h.name || ""} ${h.surname || ""}`.trim();
        });

        // Day settings degrade gracefully: on error we keep an empty map and
        // every date falls back to the weekday default. The same rows also
        // carry the extra/immediate levers for the 2A uptake report.
        const dayOpen: Record<string, boolean> = {};
        const levers: DaySettingsLevers = {};
        if (!ds.error) {
          (
            (ds.data || []) as Array<{
              setting_date: string;
              is_open: boolean;
              extra_slots?: string[] | null;
              immediate_slots?: string[] | null;
            }>
          ).forEach((row) => {
            dayOpen[row.setting_date] = row.is_open;
            levers[row.setting_date] = {
              extra_slots: row.extra_slots || [],
              immediate_slots: row.immediate_slots || [],
            };
          });
        }

        // Events degrade gracefully too — an empty feed just means the outcomes
        // report shows its "collecting from …" caveat rather than erroring.
        const events: AnalyticsEvent[] = !ev.error ? (ev.data as AnalyticsEvent[]) : [];

        setReportSource({
          bookings: bk.data as ReportBookingRow[],
          dogMap,
          humanMap,
        });
        setDayOpenByDate(dayOpen);
        setDaySettingsLevers(levers);
        setBookingEvents(events);
        setError(null);
      } catch (err) {
        if (!controller.signal.aborted) {
          logger.error("ReportsView: failed to load data", err);
          // The figures held here belong to another period. Drop them, so a
          // failure shows as a failure and not as the wrong numbers.
          setReportSource(EMPTY_REPORT_SOURCE);
          setError(err instanceof Error ? err.message : "Failed to load reports data");
        }
      }
      if (!controller.signal.aborted) {
        setSettledDays(days);
        setFetching(false);
      }
    }

    load();
    return () => {
      controller.abort();
    };
  }, [days, offlineSource]);

  // Open-day predicate: explicit day_settings row wins, else weekday default.
  const isOpen = useMemo<IsOpenDate>(
    () => (dateStr) =>
      dateStr in dayOpenByDate ? dayOpenByDate[dateStr] : defaultIsOpen(dateStr),
    [dayOpenByDate],
  );

  const stats = useMemo(
    () =>
      computeReportStats(
        days,
        reportSource.bookings,
        reportSource.dogMap,
        reportSource.humanMap,
        new Date(),
        isOpen,
      ),
    [days, reportSource, isOpen],
  );
  const chartLabels = useMemo(
    () => buildChartLabels(stats.chart, days),
    [stats.chart, days],
  );
  const insights = useMemo(() => buildReportInsights(stats), [stats]);

  // Decision-report analytics (2A/2B/2C/2E) computed from the same window.
  const analytics = useMemo(() => {
    const today = new Date();
    return {
      slotFill: computeSlotFill(reportSource.bookings, days, today, isOpen),
      slotLevers: computeSlotLevers(daySettingsLevers, reportSource.bookings, days, today),
      serviceValue: computeServiceValue(reportSource.bookings, reportSource.dogMap, days, today, isOpen),
      outcomes: computeOutcomes(reportSource.bookings, bookingEvents, days, today, isOpen),
      sourceMix: computeSourceMix(reportSource.bookings, reportSource.dogMap, days, today, isOpen),
      collectedByMethod: computeCollectedByMethod(reportSource.bookings, reportSource.dogMap, days, today, isOpen),
    };
  }, [reportSource, bookingEvents, daySettingsLevers, days, isOpen]);

  return { loading, error, stats, chartLabels, insights, analytics };
}

export type ReportsAnalytics = ReturnType<typeof useReportsData>["analytics"];
