// The day stack: one dog per row, in strict appointment order.
//
// This module answers one question — "what does this row say about time?" —
// and nothing else. It owns no colour, no layout and no actions. Ordering and
// membership come from `buildDailyBriefFeed`, which is consumed rather than
// reimplemented, because that same feed also drives needs-attention and the
// next-open-day brief and there must be exactly one answer to "what is on
// today, in what order".
//
// Why a stack rather than the four-zone board it replaces: position in a zone
// says where a dog is, but it cannot say how long it has been there. On a
// board, a dog checked in at 08:35 and one checked in at 11:50 sit side by side
// looking identical. Strict time order plus one elapsed figure per row makes
// that difference the most visible thing on the screen, which is what the
// people running the salon actually need from it.
import { BOOKING_STATUS, DOG_SIZE, SERVICES, isStackVisibleStatus } from "../constants/index";
import { computeBookingPricing } from "./bookingRules";
import { buildDailyBriefFeed } from "./dailyBrief";
import {
  collectionWaitMinutes,
  formatDuration,
  londonDateStr,
  minutesUntilSlot,
  timeInSalonMinutes,
} from "./today";
import type { TodayFeedEntry } from "./today";
import { NO_ARRIVAL_MINUTES, IN_SALON_LONG_MINUTES } from "./salonBoard";
import type { Booking } from "../types/index";

/**
 * A dog waiting this long to be collected gets a heavier left rule and a clock.
 *
 * Deliberately lower than the board's `READY_URGENT_MINUTES` (60). The board
 * was ranking tokens against each other, where 60 minutes kept the urgent set
 * small enough to scan. The stack is a list in time order, so the threshold is
 * answering a different question: how long is too long to leave an owner
 * standing. Three quarters of an hour is the answer the salon gave.
 */
export const READY_OVERDUE_MINUTES = 45;

export interface DayStackRow {
  entry: TodayFeedEntry;
  booking: Booking;
  /** Stable string id, for keys and DOM hooks. */
  id: string;
  /** Minutes-of-day of the appointment. Rows are already in this order. */
  sortMinutes: number;
  /** The appointment time as shown, or null for a booking with no slot. */
  time: string | null;
  /** "Cockapoo · Full Groom", with either half omitted when unknown. */
  subtitle: string;
  /**
   * The one timing line, already worded.
   *
   * Null when there is nothing truthful to say — a booking from before the
   * lifecycle stamps existed (July 2026) has no arrival time, and a browsed
   * date has no live clock. Both degrade to silence rather than to "n/a",
   * because a row that admits it does not know is worse than a row that simply
   * does not mention it.
   */
  timing: string | null;
  /**
   * The timing line should read as urgent: heavier weight, not a different
   * hue. Colour already carries the status and must not be asked to carry a
   * second meaning on top.
   */
  urgent: boolean;
  /** Ready past READY_OVERDUE_MINUTES — thicker rule plus a clock icon. */
  readyOverdue: boolean;
  /**
   * This row carries the day's one countdown ("in 27 min"). True on at most
   * one row: the next dog not yet arrived and not late (`entry.isNext`).
   */
  countdown: boolean;
}

function serviceLabel(serviceId: string | null | undefined): string {
  if (!serviceId) return "";
  return SERVICES.find((s) => s.id === serviceId)?.name || "";
}

function subtitleFor(booking: Booking, breed: string): string {
  return [breed, serviceLabel(booking.service)].filter(Boolean).join(" · ");
}

interface TimingResult {
  timing: string | null;
  urgent: boolean;
  readyOverdue: boolean;
  countdown: boolean;
}

const QUIET: TimingResult = { timing: null, urgent: false, readyOverdue: false, countdown: false };

/**
 * The last word of the owner's name, for the strip. A strip has room for one
 * word of owner, and the surname is the one that tells two Bellas apart.
 */
export function ownerSurname(name: string | null | undefined): string {
  const words = String(name || "").trim().split(/\s+/).filter(Boolean);
  return words.length ? words[words.length - 1] : "";
}

/**
 * What this row says about time, by stage.
 *
 * Only ever called for the browsed date being today. A past or future day has
 * no live elapsed time, and computing one from a stamp would produce "3 days"
 * on a row a member of staff is reading as history.
 */
function timingFor(entry: TodayFeedEntry, now: Date, isNextArrival: boolean): TimingResult {
  const booking = entry.booking;

  if (isNextArrival && booking.slot) {
    // One countdown for the whole day, on the next dog to come through the
    // door. Twelve "X min away" lines said the same thing twelve times and
    // buried the one that mattered; the rest of the day is already in time
    // order, which is the countdown for everyone else.
    const until = minutesUntilSlot(booking.slot, now);
    if (Number.isFinite(until)) {
      // Inside the late-arrival grace the slot has passed but the dog is not
      // late yet: "in -4 min" is nonsense, and "late" would be untrue.
      const timing = until <= 0 ? "due now" : `in ${formatDuration(until)}`;
      return { timing, urgent: false, readyOverdue: false, countdown: true };
    }
  }

  if (entry.stage === "ready") {
    const wait = entry.waitMinutes ?? collectionWaitMinutes(booking, now);
    if (wait == null) return QUIET;
    return {
      timing: `waiting ${formatDuration(wait)}`,
      urgent: wait >= READY_OVERDUE_MINUTES,
      readyOverdue: wait >= READY_OVERDUE_MINUTES,
      countdown: false,
    };
  }

  if (entry.stage === "inSalon") {
    const elapsed = timeInSalonMinutes(booking, now);
    if (elapsed == null) return QUIET;
    return {
      timing: formatDuration(elapsed),
      urgent: elapsed >= IN_SALON_LONG_MINUTES,
      readyOverdue: false,
      countdown: false,
    };
  }

  if (entry.stage === "booked") {
    if (entry.isLate) {
      // Past a couple of hours, "5 hrs late" stops being true in any human
      // sense. The dog has not come. Say that instead.
      const timing = entry.overdueMinutes >= NO_ARRIVAL_MINUTES
        ? "No arrival"
        : `${formatDuration(entry.overdueMinutes)} late`;
      return { timing, urgent: true, readyOverdue: false, countdown: false };
    }
    return QUIET;
  }

  return QUIET;
}

/**
 * Where a Booked dog stands on confirmation, for the card's colour and word.
 *
 *   reminderFailed  the reminder never reached the owner
 *                (`applyReminderFailures`): they have not been told. Shown as
 *                "Reminder failed" so staff know why it needs chasing (owner
 *                decision, 24 November 2026).
 *   unconfirmed  we asked and have no answer: the reminder went out with no
 *                reply. Needs chasing, so it must not read as calm.
 *   confirmed    the owner answered: a recorded confirmation, or a typed reply
 *                found in the inbox (`applyChatConfirmations`).
 *   null         nothing to wait for yet (no reminder due, or staff booked it
 *                with confirmation off), or the dog is past Booked and the
 *                status says everything.
 *
 * Read from the board token's entry, which has both folds applied, so the
 * card and the attention strip's "to confirm" count are one answer.
 */
export type StackConfirmation = "unconfirmed" | "reminderFailed" | "confirmed" | null;

export function stackConfirmation(entry: {
  booking: { status?: string | null; reminderState?: string | null; reminderConfirmedAt?: string | null };
  isUnconfirmed?: boolean;
  reminderFailed?: boolean;
  chatConfirmation?: unknown;
} | null | undefined): StackConfirmation {
  if (!entry || entry.booking?.status !== BOOKING_STATUS.BOOKED) return null;
  // A recorded confirmation always wins, exactly as applyReminderFailures
  // refuses to mark a confirmed booking.
  if (entry.reminderFailed && entry.isUnconfirmed
      && entry.booking.reminderState !== "confirmed" && !entry.booking.reminderConfirmedAt) {
    return "reminderFailed";
  }
  if (entry.isUnconfirmed) return "unconfirmed";
  if (entry.booking.reminderState === "confirmed" || entry.chatConfirmation) return "confirmed";
  return null;
}

/**
 * The id of the next dog not yet through the door, or null: the first visible
 * Booked or Reconfirmed dog, in time order, that is not late. The feed's own
 * `isNext` is the same rule, but it is computed across the whole feed — which
 * includes a booking with an unrecognised status the stack does not show — so
 * the countdown is chosen from the rows the stack actually draws.
 */
function nextArrivalId(entries: TodayFeedEntry[]): string | null {
  const next = entries.find((entry) => entry.stage === "booked" && !entry.isLate && entry.booking.slot);
  return next ? String(next.booking.id ?? "") : null;
}

export interface DayStackInput {
  bookings: Booking[];
  /** The browsed date, which is not necessarily today. */
  dateStr: string;
  now: Date;
  /** Resolved breed per booking id, so this layer needs no dog lookup. */
  breedById?: Readonly<Record<string, string>>;
  /** The web wallet retains collected cards in their appointment positions. */
  includeCollected?: boolean;
}

/**
 * Build the stack: the active and recoverable bookings on the date, in
 * appointment order.
 *
 * Nothing is grouped and nothing is re-sorted by status. A dog that has been in
 * since 08:30 stays at the top of the list all morning, which is the entire
 * point of the screen; bucketing it under "In the salon" would hide exactly the
 * fact the stack exists to show.
 */
export function buildDayStack({
  bookings,
  dateStr,
  now,
  breedById = {},
  includeCollected = false,
}: DayStackInput): DayStackRow[] {
  const isToday = dateStr === londonDateStr(now);
  // A no-show stays in the stack because it is the only terminal outcome staff
  // may need to correct from this screen ("They turned up"). Ordinary
  // cancellations remain excluded by the feed. Completed dogs drop out below
  // into the collected summary.
  const feed = buildDailyBriefFeed(bookings, dateStr, now, { includeNoShows: true });

  const visible = feed.filter((entry) => entry.stage === "noShow"
    || isStackVisibleStatus(entry.booking.status)
    || (includeCollected && entry.booking.status === BOOKING_STATUS.COMPLETED));
  const nextId = isToday ? nextArrivalId(visible) : null;

  return visible
    .map((entry) => {
      const id = String(entry.booking.id ?? "");
      const timing = isToday ? timingFor(entry, now, id === nextId) : QUIET;
      return {
        entry,
        booking: entry.booking,
        id,
        sortMinutes: entry.slotMinutes,
        time: entry.booking.slot || null,
        subtitle: subtitleFor(entry.booking, breedById[id] || ""),
        ...timing,
      };
    });
}

/** The bookings that have left the stack, most recently collected first. */
export function selectCollected(bookings: Booking[], dateStr: string, now: Date): Booking[] {
  return buildDailyBriefFeed(bookings, dateStr, now)
    .filter((entry) => entry.stage === "collected")
    .map((entry) => entry.booking)
    .sort((a, b) => {
      const aTime = Date.parse(a.completedAt ?? "");
      const bTime = Date.parse(b.completedAt ?? "");
      if (!Number.isFinite(aTime) && !Number.isFinite(bTime)) return 0;
      if (!Number.isFinite(aTime)) return 1;
      if (!Number.isFinite(bTime)) return -1;
      return bTime - aTime;
    });
}

// ---- Check out ---------------------------------------------------------------
//
// Handing a dog back is ONE press, whether or not there is money to take:
//
//     Cash £42 | Card £42        (Change amount)
//     Collected                  (nothing owed)
//
// The owner asked for this (Dec 2026): the old chain — Check out, then Cash or
// Card, then "Collected · £42 cash" — was three presses for the commonest thing
// that happens at the counter, at the price the dog nearly always pays. The
// figure on the button IS the confirmation, and Undo on the toast is the way
// back from a wrong press, as it is for every other move on `/today`.
//
// "Change amount" is the secondary path: when the customer hands over more (a
// tip, simply added to the total — the owner decided not to track tips apart)
// or less, staff open a small editor and the Cash/Card buttons follow the
// figure they set. That amount is what `paid_amount` records, and takings and
// reports already read `paid_amount`, so no other number needs to change.
//
// Taking the money and handing the dog back stay ONE database write, so a dog
// cannot end up collected but unpaid because somebody was interrupted.

/** Where a card's check-out has got to. `null` = the pay buttons; "adjust" = editing the amount. */
export type CheckoutStep = null | "adjust";

export interface CheckoutButton {
  id: "cash" | "card" | "collect" | "adjust" | "reset";
  label: string;
  kind: "primary" | "default" | "quiet";
  /** The payment method this press records, when it records one. */
  method?: "cash" | "card";
  /** True when the amount being edited is not a figure that can be taken. */
  disabled?: boolean;
}

export interface CheckoutChainInput {
  step: CheckoutStep;
  /** Balance still owed (£). Zero or null means there is nothing to take. */
  amountDue: number | null;
  /**
   * The figure staff set in the "Change amount" editor, in pounds. Null or
   * undefined means "the balance owed". Ignored when nothing is owed.
   */
  amount?: number | null;
}

/** The quick nudges the amount editor offers, in pounds. */
export const CHECKOUT_AMOUNT_STEPS: readonly number[] = [-1, 1, 5];

/** A figure larger than this is almost certainly a typing slip (4200 for £42). */
export const CHECKOUT_MAX_AMOUNT = 999;

/**
 * The one way a figure on `/today` is written.
 *
 * Whole pounds read faster across a counter, and the salon's prices are whole
 * pounds; a genuine 50p balance still prints in full rather than rounding away,
 * because a figure a customer can dispute must match the card machine.
 *
 * Exported because the card used to round separately, so a £32.50 balance read
 * "£33 due" in the header and "Cash £32.50" on the button beneath it, for the
 * same booking at the same moment (#878). Two renderings of one figure is a
 * disagreement with a customer waiting for it to be resolved.
 */
export function money(amount: number): string {
  return Number.isInteger(amount) ? `£${amount}` : `£${amount.toFixed(2)}`;
}

/** Rounds to whole pence, so 0.1 + 0.2 never reaches a card machine. */
function toPence(amount: number): number {
  return Math.round(amount * 100) / 100;
}

/** True for a figure staff may take: more than £0 and no more than the cap. */
export function isTakeableAmount(amount: number | null | undefined): amount is number {
  return amount != null && Number.isFinite(amount) && amount > 0 && amount <= CHECKOUT_MAX_AMOUNT;
}

/**
 * The figure the pay buttons take: the edited amount when one is set, else
 * the balance owed. Null when nothing is owed, or the edited figure is not one
 * that can be taken (empty, zero, negative, or past the cap).
 */
export function checkoutAmount({ amountDue, amount }: Pick<CheckoutChainInput, "amountDue" | "amount">): number | null {
  if (amountDue == null || !(amountDue > 0)) return null;
  if (amount == null) return toPence(amountDue);
  return isTakeableAmount(amount) ? toPence(amount) : null;
}

/** One press of a nudge in the editor: never below zero, always whole pence. */
export function adjustCheckoutAmount(current: number, delta: number): number {
  return Math.max(0, toPence(current + delta));
}

/**
 * Reads what staff typed into the amount field: "47", "47.5", "£47.50".
 * Returns null for anything that is not a plain positive figure.
 */
export function parseCheckoutAmount(text: string): number | null {
  const cleaned = text.replace(/£/g, "").trim();
  if (!/^\d+(\.\d{1,2})?$/.test(cleaned) && !/^\.\d{1,2}$/.test(cleaned)) return null;
  const value = Number(cleaned);
  return Number.isFinite(value) ? toPence(value) : null;
}

/**
 * How the edited figure compares with what was owed, said plainly so a slip
 * (420 for 42) shows before the press: "£5 more than the usual £42".
 * Null when they match or there is nothing to compare.
 */
export function checkoutAmountNote(amountDue: number | null, amount: number | null | undefined): string | null {
  if (amountDue == null || !(amountDue > 0) || !isTakeableAmount(amount)) return null;
  const diff = toPence(amount - amountDue);
  if (diff === 0) return null;
  const usual = money(toPence(amountDue));
  return diff > 0
    ? `${money(diff)} more than the usual ${usual}`
    : `${money(-diff)} less than the usual ${usual}`;
}

/**
 * The buttons for where the check-out has got to.
 *
 * Pure, so the sequence can be tested without a card: given where we are, what
 * is owed and what staff typed, what does the staff member see.
 */
export function checkoutChain({ step, amountDue, amount }: CheckoutChainInput): CheckoutButton[] {
  const owed = amountDue != null && amountDue > 0;
  if (!owed) {
    return [{ id: "collect", label: "Collected", kind: "primary" }];
  }

  const take = checkoutAmount({ amountDue, amount: step === "adjust" ? amount : null });
  const figure = take == null ? "" : ` ${money(take)}`;
  const disabled = take == null;
  const pay: CheckoutButton[] = [
    { id: "cash", label: `Cash${figure}`, kind: "primary", method: "cash", ...(disabled ? { disabled } : {}) },
    { id: "card", label: `Card${figure}`, kind: "primary", method: "card", ...(disabled ? { disabled } : {}) },
  ];
  return step === "adjust"
    ? [...pay, { id: "reset", label: `Back to ${money(toPence(amountDue as number))}`, kind: "quiet" }]
    : [...pay, { id: "adjust", label: "Change amount", kind: "quiet" }];
}

/** The step a press moves to, or "done" when it is the one that writes. */
export function nextCheckoutStep(buttonId: CheckoutButton["id"]): CheckoutStep | "done" {
  if (buttonId === "cash" || buttonId === "card" || buttonId === "collect") return "done";
  if (buttonId === "adjust") return "adjust";
  return null;
}

/**
 * One row per dog that has gone home, settled or not.
 *
 * `buildTakingsByMethod` answers "what is in the till", which by definition is
 * only the bookings that paid. That is the right answer to that question and
 * the wrong answer to "who has left", and using it for both is how a dog handed
 * back without paying came to appear nowhere on `/today` at all (#878): it had
 * left the stack and it was not in the takings. The board this replaced showed
 * every collected dog, and `tokenActions` still carries a "collected but owing"
 * branch precisely because the state matters.
 *
 * A settled row takes its figure and its label straight from the takings rather
 * than recomputing them, so the list and the total underneath it cannot
 * disagree. An unsettled row carries what is still OWED — the number staff need
 * in order to chase it — and says so, so the two can never be read as the same
 * kind of money.
 */
export interface CollectedRow {
  booking: Booking;
  /** Taken, on a settled row. Still owed, on an unsettled one. */
  amount: number;
  /** "Cash", "Card", "Not recorded" — or "owed" when nothing was taken. */
  label: string;
  settled: boolean;
}

export function buildCollectedRows(
  collected: Booking[],
  takings: { bookings: { booking: { id?: unknown }; amount: number; label: string }[] },
): CollectedRow[] {
  const settledById = new Map(
    (takings?.bookings ?? []).map((row) => [String(row.booking?.id), row]),
  );

  return collected.map((booking) => {
    const settled = settledById.get(String(booking.id));
    if (settled) {
      return { booking, amount: settled.amount, label: settled.label, settled: true };
    }
    return {
      booking,
      amount: outstandingOn(booking),
      label: "owed",
      settled: false,
    };
  });
}

/**
 * What a collected-but-unpaid booking still owes.
 *
 * Reached by the same route `buildTakingsByMethod` uses for a row with no
 * recorded amount, so the figure staff chase is the figure the invoice would
 * have shown. A deposit already taken is netted off by `computeBookingPricing`
 * via the booking's `payment`, so this is the balance rather than the gross.
 */
function outstandingOn(booking: Booking): number {
  return computeBookingPricing({
    service: booking.service ?? "",
    size: booking.size ?? DOG_SIZE.SMALL,
    bookingDate: booking._bookingDate,
    addons: booking.addons ?? null,
    payment: booking.payment ?? null,
    priceOverride: booking.priceOverride ?? null,
  }).amountDue;
}
