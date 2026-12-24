import { useEffect, useRef, useState } from "react";
import { useHolidayNotices } from "../../../supabase/hooks/useHolidayNotices";
import { holidayCopy, isHolidayDate, londonDate } from "../../../engine/holidayNotice";
import { londonWallClockToUtcMs } from "../../../engine/londonTime";
import { useCustomerAvailability } from "../../../supabase/hooks/useCustomerAvailability";
import { getDefaultOpenForDate } from "../../../engine/utils";
import { findGroupedSlots } from "../../../engine/capacity";
import { allocationIsImmediate } from "../../../engine/immediateBooking";
import { buildSlotGrid } from "../../../engine/slotGrid";
import { DAY_CAPACITY } from "../../../engine/utilisation";
import { SALON_SLOTS } from "../../../constants/index";
import { logger } from "../../../lib/logger";
import type { Booking, WizardDog, SlotOverrides } from "../../../types/index";
import { ArrowRight, Bell, BellRing, ChevronLeft, ChevronRight, Zap } from "lucide-react";
import { Button } from "../../ui/Button.jsx";
import { WizardTick } from "./WizardTick";

interface DateSelectionProps {
  bookingHorizonDays?: number;
  policyPending?: boolean;
  policyError?: string;
  retryPolicy?: () => void;
  selectedDogs?: WizardDog[];
  selectedDate: string | null;
  onSelect: (date: string) => void;
  onNext: () => void;
  onBack: () => void;
  monthly?: boolean;
  onWaitlist?: (date:string) => void;
  waitingDates?: string[];
  page?: number;
  onPageChange?: (page: number) => void;
  pageCache?: Map<string, DatePageAvailability>;
  /**
   * Reports how many days on the current page the customer can actually
   * pick. The wizard uses it to record a funnel blocker when the first page
   * offers nothing — it never changes what this component renders.
   */
  onAvailabilitySummary?: (summary: {
    pageIndex: number;
    openDayCount: number;
    complete: boolean;
  }) => void;
}

export interface DatePageAvailability {
  rangeKey: string;
  daySettings: Record<string, { is_open: boolean }>;
  occupancyByDate: Record<string, Booking[]> | null;
  blockedByDate: Record<string, Record<string, SlotOverrides>>;
  complete: boolean;
}

type DayState = "closed" | "full" | "open";

const PAGE_SIZE = 28;
const DAY_HEADERS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function toDateStr(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/**
 * Continue stays available for a date chosen on another page (or restored from
 * a draft) — SlotSelection re-checks capacity. Past dates stay blocked even
 * when they are off-page. Today is outside the grid and only remains bookable
 * while a live last-minute offer exists. On-page days that are closed or full
 * keep Continue disabled.
 */
export function isContinueDisabled({
  selectedDate,
  displayLoading,
  dayStates,
  holidays,
  todayAvailable,
  immediateDate,
  todayStr,
}: {
  selectedDate: string | null;
  displayLoading: boolean;
  dayStates: Map<string, DayState>;
  holidays: Parameters<typeof isHolidayDate>[0];
  todayAvailable: boolean;
  immediateDate: string | null;
  todayStr: string;
}): boolean {
  if (!selectedDate || displayLoading) return true;
  if (isHolidayDate(holidays, selectedDate)) return true;
  // immediateDate is London today from get_immediate_slots and can precede the
  // device calendar. Decide that offer before the past-date guard, or Continue
  // stays disabled for a live "Today — last minute" selection.
  if (selectedDate === todayStr || selectedDate === immediateDate) {
    return !(todayAvailable && selectedDate === immediateDate);
  }
  // ISO YYYY-MM-DD compares lexicographically; drafts can outlive the day they
  // picked, and those past dates are absent from dayStates just like later pages.
  if (selectedDate < todayStr) return true;

  if (!dayStates.has(selectedDate)) return false;
  return dayStates.get(selectedDate) !== "open";
}

function incompletePage(rangeKey: string): DatePageAvailability {
  return {
    rangeKey,
    daySettings: {},
    occupancyByDate: null,
    blockedByDate: {},
    complete: false,
  };
}

function startOfToday(): Date {
  return new Date(londonDate() + "T00:00:00");
}

// Compare calendar days, so the page boundary survives UK clock changes.
function daysFromToday(date: string, today: Date): number {
  return (Date.parse(date + "T00:00:00Z") - Date.parse(toDateStr(today) + "T00:00:00Z")) / 86400000;
}

function monthLabelFor(days: Date[]): string {
  if (days.length === 0) return "";
  const first = days[0];
  const last = days[days.length - 1];
  const sameMonth = first.getMonth() === last.getMonth() && first.getFullYear() === last.getFullYear();
  if (sameMonth) {
    return first.toLocaleDateString("en-GB", { month: "long", year: "numeric" });
  }
  const firstLabel = first.toLocaleDateString("en-GB", { month: "short" });
  const lastLabel = last.toLocaleDateString("en-GB", { month: "short", year: "numeric" });
  return `${firstLabel} → ${lastLabel}`;
}

export function DateSelection({
  bookingHorizonDays = PAGE_SIZE,
  policyPending,
  policyError,
  retryPolicy,
  selectedDogs = [],
  selectedDate,
  onSelect,
  onNext,
  onBack,
  monthly, onWaitlist, waitingDates,
  page: controlledPage,
  onPageChange,
  pageCache: controlledPageCache,
  onAvailabilitySummary,
}: DateSelectionProps) {
  const holidays = useHolidayNotices();
  const [refresh, setRefresh] = useState(0);
  const [today] = useState(startOfToday);
  const starts = [1];
  for (let i = 2; i <= bookingHorizonDays; i++) {
    const day = new Date(today);
    day.setDate(today.getDate()+i);
    if (monthly ? day.getDate() === 1 : (i-1)%PAGE_SIZE === 0) starts.push(i);
  }
  const pageCount = starts.length;
  const pageFor = (distance:number) => starts.filter(start => start <= distance).length - 1;
  const [internalPage, setInternalPage] = useState(0);
  const requestedPage = controlledPage ?? internalPage;
  const currentPage = Math.min(requestedPage, pageCount - 1);
  const [pageAvailability, setPageAvailability] = useState<DatePageAvailability | null>(null);
  const [immediate, setImmediate] = useState<{ date: string | null; slots: string[] }>({ date: null, slots: [] });
  const [immediateChecked, setImmediateChecked] = useState(false);
  const [skippedFirstPage, setSkippedFirstPage] = useState(false);
  const [loading, setLoading] = useState(true);
  const internalPageCache = useRef(new Map<string, DatePageAvailability>());
  const pageCache = controlledPageCache ?? internalPageCache.current;
  const availability = useCustomerAvailability();

  // Cached availability goes stale when the tab regains focus or the London
  // date rolls over (a holiday notice can appear or disappear at midnight).
  useEffect(() => {
    const invalidate = () => { pageCache.clear(); setRefresh(value => value + 1); };
    const msUntilNextLondonMidnight = () => {
      const tomorrow = new Date(`${londonDate()}T00:00:00Z`);
      tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
      return Math.max(1_000, londonWallClockToUtcMs(tomorrow.toISOString().slice(0, 10), "00:00") - Date.now() + 1_000);
    };
    let timer = window.setTimeout(function tick() { invalidate(); timer = window.setTimeout(tick, msUntilNextLondonMidnight()); }, msUntilNextLondonMidnight());
    window.addEventListener('focus', invalidate);
    return () => { clearTimeout(timer); window.removeEventListener('focus', invalidate); };
  }, [pageCache]);

  useEffect(() => {
    if (requestedPage <= pageCount - 1) return;
    const clampedPage = pageCount - 1;
    if (onPageChange) onPageChange(clampedPage);
    else setInternalPage(clampedPage);
  }, [onPageChange, pageCount, requestedPage]);

  const firstOffset = starts[currentPage];
  const lastOffset = (starts[currentPage+1] ?? bookingHorizonDays+1)-1;
  const days: Date[] = [];
  for (let offset = firstOffset; offset <= lastOffset; offset += 1) {
    const day = new Date(today);
    day.setDate(today.getDate() + offset);
    days.push(day);
  }

  // The first page includes today only for the immediate-slot engine. Every
  // later request starts on its first customer-facing date.
  const rangeStart = toDateStr(currentPage === 0 ? today : days[0]);
  const rangeEnd = toDateStr(days[days.length - 1]);
  const rangeKey = `${rangeStart}:${rangeEnd}`;

  // Today is independent of whichever calendar page is visible. Fetch it
  // once per mounted date step so paging cannot multiply RPC traffic.
  useEffect(() => {
    let cancelled = false;
    if (!availability.connected) return;
    void availability.loadImmediateSlots().then((result) => {
      if (cancelled) return;
      setImmediate(result);
      setImmediateChecked(true);
    });
    return () => { cancelled = true; };
  }, [availability, refresh]);

  useEffect(() => {
    let cancelled = false;
    const cached = pageCache.get(rangeKey);
    if (cached) {
      setPageAvailability(cached);
      setLoading(false);
      return () => { cancelled = true; };
    }

    void (async () => {
      setLoading(true);
      if (!availability.connected) {
        if (!cancelled) {
          setPageAvailability(incompletePage(rangeKey));
          setLoading(false);
        }
        return;
      }

      try {
        const [openRes, occRes, blockedResults] =
          await availability.loadPageAvailability(rangeStart, rangeEnd);
        if (cancelled) return;

        const daySettings: Record<string, { is_open: boolean }> = {};
        if (openRes.error) {
          logger.error("Failed to fetch day closures", openRes.error, {
            tags: { component: "DateSelection", op: "get_open_days" },
          });
        } else {
          (openRes.data || []).forEach((row: { setting_date: string; is_open: boolean }) => {
            daySettings[row.setting_date] = { is_open: row.is_open };
          });
        }

        let occupancyByDate: Record<string, Booking[]> | null = null;
        if (occRes.error) {
          // Preserve the existing open/closed-only fallback if this optional
          // preflight fails; the slot step and database remain authoritative.
          logger.error("Failed to fetch occupancy", occRes.error, {
            tags: { component: "DateSelection", op: "get_occupancy_range" },
          });
        } else {
          occupancyByDate = occRes.byDate;
        }

        const blockedByDate: Record<string, Record<string, SlotOverrides>> = {};
        let blockedSeatsComplete = true;
        for (const blockedResult of blockedResults) {
          Object.assign(blockedByDate, blockedResult.byDate);
          if (blockedResult.error) {
            blockedSeatsComplete = false;
            logger.error("Failed to fetch blocked seats", blockedResult.error, {
              tags: { component: "DateSelection", op: "get_blocked_seats" },
            });
          }
        }

        const complete = !openRes.error && !occRes.error && blockedSeatsComplete;
        const nextPage: DatePageAvailability = {
          rangeKey,
          daySettings,
          occupancyByDate,
          blockedByDate,
          complete,
        };
        // A degraded page remains usable, but it is not a completed cache
        // entry: returning to it must retry every required availability read.
        if (complete) pageCache.set(rangeKey, nextPage);
        setPageAvailability(nextPage);
      } catch (requestError) {
        logger.error("Failed to fetch availability page", requestError, {
          tags: { component: "DateSelection", op: "get_page_availability" },
        });
        if (!cancelled) setPageAvailability(incompletePage(rangeKey));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => { cancelled = true; };
  }, [availability, pageCache, rangeEnd, rangeKey, rangeStart, refresh]);

  const visibleAvailability =
    pageAvailability?.rangeKey === rangeKey ? pageAvailability : null;
  const displayLoading = loading || visibleAvailability === null;

  const isOpen = (date: Date): boolean => {
    const dateStr = toDateStr(date);
    if (isHolidayDate(holidays, dateStr)) return false;
    if (visibleAvailability?.daySettings[dateStr] !== undefined) {
      return visibleAvailability.daySettings[dateStr].is_open;
    }
    return getDefaultOpenForDate(date);
  };

  const dogsForEngine = selectedDogs.map((dog) => ({ id: dog.dogId, size: dog.size }));
  const dayStateFor = (date: Date): DayState => {
    if (!isOpen(date)) return "closed";
    if (visibleAvailability?.occupancyByDate && dogsForEngine.length > 0) {
      const dayBookings = visibleAvailability.occupancyByDate[toDateStr(date)] ?? [];
      const dayOverrides = visibleAvailability.blockedByDate[toDateStr(date)] || {};
      if (findGroupedSlots(dogsForEngine, dayBookings, SALON_SLOTS, DAY_CAPACITY, dayOverrides).length === 0) {
        return "full";
      }
    }
    return "open";
  };

  // Computed once per page and reused by the grid below. dayStateFor runs the
  // capacity engine per day, so counting open days with a second pass would
  // double that work across a 28-day page.
  const dayStates = new Map<string, DayState>();
  for (const date of days) dayStates.set(toDateStr(date), dayStateFor(date));
  const openDayCount = [...dayStates.values()].filter((state) => state === "open").length;

  const summaryComplete = !displayLoading && visibleAvailability?.complete === true;
  // Late in a month the first page can be nothing but closed days. That is a
  // dead end to look at, so open on the next month instead, once. A page with
  // any full day stays: its waitlist is a real choice.
  const nothingOnFirstPage = !!monthly && currentPage === 0 && pageCount > 1 &&
    !selectedDate && !skippedFirstPage && summaryComplete &&
    [...dayStates.values()].every((state) => state === "closed");
  const summaryRef = useRef(onAvailabilitySummary);
  summaryRef.current = onAvailabilitySummary;
  useEffect(() => {
    // Report the first page the customer actually saw as page 0.
    summaryRef.current?.({
      pageIndex: skippedFirstPage ? currentPage - 1 : currentPage,
      openDayCount,
      complete: summaryComplete && !nothingOnFirstPage,
    });
  }, [currentPage, openDayCount, summaryComplete, skippedFirstPage, nothingOnFirstPage]);

  const todayAvailable = (() => {
    if (isHolidayDate(holidays, toDateStr(today))) return false;
    if (displayLoading || currentPage !== 0 || !immediate.date || immediate.slots.length === 0) return false;
    if (visibleAvailability?.occupancyByDate && dogsForEngine.length > 0) {
      const dayBookings = visibleAvailability.occupancyByDate[immediate.date] ?? [];
      const dayOverrides = visibleAvailability.blockedByDate[immediate.date] || {};
      const flagged = new Set(immediate.slots);
      return findGroupedSlots(dogsForEngine, dayBookings, buildSlotGrid(immediate.slots), DAY_CAPACITY, dayOverrides)
        .some((allocation) => allocationIsImmediate(allocation, flagged));
    }
    return true;
  })();

  const firstAvailable = days.find(d => dayStates.get(toDateStr(d)) === "open");
  const firstDay = days[0];
  const jsDay = firstDay.getDay();
  const offset = jsDay === 0 ? 6 : jsDay - 1;
  const gridCells: (Date | null)[] = [...Array(offset).fill(null), ...days];
  while (gridCells.length % 7 !== 0) gridCells.push(null);
  const changePage = (nextPage: number) => {
    if (onPageChange) onPageChange(nextPage);
    else setInternalPage(nextPage);
  };

  const skipFirstPage = nothingOnFirstPage && immediateChecked && !todayAvailable;
  useEffect(() => {
    if (!skipFirstPage) return;
    setSkippedFirstPage(true);
    if (onPageChange) onPageChange(1);
    else setInternalPage(1);
  }, [skipFirstPage, onPageChange]);

  const monthHeading = useRef<HTMLHeadingElement>(null);
  const distance = selectedDate && selectedDate !== immediate.date ? daysFromToday(selectedDate, today) : 0;
  const selectedPage = selectedDate && distance >= 0 && distance <= bookingHorizonDays
    ? Math.max(0, pageFor(distance))
    : null;
  const continueDisabled = isContinueDisabled({
    selectedDate, displayLoading, dayStates, holidays, todayAvailable,
    immediateDate: immediate.date, todayStr: toDateStr(today),
  });

  return (
    <>
      <p className="wizard-helper">
        {onWaitlist ? "Choose a date or tap a bell to join the waitlist." : "Pick a date for your visit."}
      </p>

      {holidays.map(holiday => {
        const copy = holidayCopy(holiday);
        const distance = daysFromToday(holiday.reopens_on, today);
        return <section key={holiday.id} className="rounded-xl bg-sky-50 border border-sky-200 p-4 mb-4" aria-label="Holiday notice">
          <h2 className="font-bold">{copy.title}</h2><p>{copy.text}</p>
          {distance > 0 && distance <= bookingHorizonDays ? <button type="button" className="wizard-btn mt-3" onClick={() => { pageCache.clear(); setRefresh(v => v + 1); changePage(pageFor(distance)); }}>Find dates after our holiday</button> : !policyError && !policyPending && <p>Dates after our holiday will appear when they enter the booking window.</p>}
        </section>;
      })}

      {!loading && todayAvailable && immediate.date && (
        <button
          type="button"
          aria-pressed={selectedDate === immediate.date}
          onClick={() => onSelect(immediate.date as string)}
          className="wizard-option"
        >
          <span className="inline-flex flex-col items-start gap-0.5 min-w-0">
            <span className="inline-flex items-center gap-2">
              <Zap size={16} aria-hidden="true" className="text-[var(--color-brand-cyan-dark)]" />
              <span className="font-display text-[15px] font-bold">Today — last minute</span>
            </span>
            <span className="text-xs text-[var(--color-ink-muted)]">A time has come free today — book up to 30 minutes before</span>
          </span>
          <WizardTick selected={selectedDate === immediate.date} />
        </button>
      )}

      {monthly && summaryComplete && !firstAvailable && currentPage < pageCount-1 && (
        <button className="journey-date" onClick={()=>changePage(currentPage+1)}>
          No openings this month · Check next month →
        </button>
      )}
      {monthly && !displayLoading && visibleAvailability?.complete && firstAvailable && (
        <button className="journey-date" onClick={() => {onSelect(toDateStr(firstAvailable)); onNext();}}>
          <span>{currentPage ? "First available" : "Next available"} · {firstAvailable.toLocaleDateString("en-GB",{weekday:"short",day:"numeric",month:"short"})}</span>
          <strong>View times →</strong>
        </button>
      )}
      <div className="wizard-calendar">
        {/* Prev/next live in a fixed-height header row (not below the grid)
            so their position never shifts as the grid grows from 4 to 6
            rows depending which weekday a page happens to start on. */}
        <div className="wizard-calendar-nav" aria-label="Date pages">
          <button
            type="button"
            className="wizard-calendar-nav-btn tap-target"
            onClick={() => changePage(Math.max(0, currentPage - 1))}
            disabled={currentPage === 0}
            aria-label="Previous dates"
          >
            <ChevronLeft size={18} aria-hidden="true" />
          </button>
          <h2 ref={monthHeading} tabIndex={-1} className="wizard-calendar-month">{monthLabelFor(days)}</h2>
          <button
            type="button"
            className="wizard-calendar-nav-btn tap-target"
            onClick={() => changePage(Math.min(pageCount - 1, currentPage + 1))}
            disabled={currentPage === pageCount - 1}
            aria-label="Next dates"
          >
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        </div>
        <p className="wizard-calendar-range" aria-live="polite">
          {skippedFirstPage && currentPage === 1 && !policyPending && !policyError
            ? `No more open days in ${today.toLocaleDateString("en-GB", { month: "long" })}.`
            : policyPending ? "Checking how far ahead you can book…" : policyError ? (
            <>
              Showing the first {lastOffset} days only. Later dates may be available. {policyError}{" "}
              <Button variant="link" className="min-h-11" onClick={retryPolicy}>Retry booking rules</Button>
            </>
          ) : bookingHorizonDays === 180
            ? monthly ? "Book up to six months ahead." : `Days ${firstOffset}–${lastOffset}. Bookings are available up to six months ahead.`
            : `Days ${firstOffset}–${lastOffset} of ${bookingHorizonDays}.`}
        </p>
        {!displayLoading && visibleAvailability.complete ? (
          <div className="wizard-calendar-legend">
            <span className="wizard-calendar-legend-item">
              <span className="wizard-calendar-legend-swatch wizard-calendar-legend-swatch--open" aria-hidden="true" />
              Open
            </span>
            <span className="wizard-calendar-legend-item">
              <span className="wizard-calendar-legend-swatch wizard-calendar-legend-swatch--full" aria-hidden="true" />
              {onWaitlist ? "Waitlist" : "Fully booked"}
            </span>
            <span className="wizard-calendar-legend-item">
              <span className="wizard-calendar-legend-swatch wizard-calendar-legend-swatch--closed" aria-hidden="true" />
              Closed
            </span>
          </div>
        ) : !displayLoading ? (
          <p className="wizard-calendar-hint" role="status">
            We couldn’t check every date completely. This preview is incomplete, and we’ll check your chosen date again at the next step.
          </p>
        ) : null}

        <div className="wizard-calendar-grid">
          {DAY_HEADERS.map((header) => <div key={header} className="wizard-day-header">{header}</div>)}
        </div>

        {displayLoading ? (
          <div className="wizard-calendar-grid mt-1" aria-busy="true" aria-live="polite">
            {Array.from({ length: days.length }).map((_, index) => <div key={index} className="skeleton-row skeleton-row--sm" />)}
            <span className="sr-only">Loading availability…</span>
          </div>
        ) : (
          <div className="wizard-calendar-grid mt-1">
            {gridCells.map((date, index) => {
              if (!date) return <div key={`empty-${index}`} />;
              const dateStr = toDateStr(date);
              const state = dayStates.get(dateStr) ?? dayStateFor(date);
              const selectable = state === "open";
              const selected = selectable && selectedDate === dateStr;
              const waiting = waitingDates?.includes(dateStr);
              const canWait = !!onWaitlist && state === "full" && visibleAvailability?.complete;
              const longLabel = date.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
              const ariaLabel = state === "closed" ? `${longLabel}, ${isHolidayDate(holidays, dateStr) ? "closed for holiday" : "closed"}` : state === "full" ? `${longLabel}, fully booked` : longLabel;
              return (
                <button
                  key={dateStr}
                  type="button"
                  className="wizard-day"
                  data-state={state}
                  aria-pressed={selected}
                  aria-label={canWait ? ariaLabel + (waiting ? ", manage waitlist" : ", join waitlist") : ariaLabel}
                  disabled={!selectable && !canWait}
                  onClick={() => selectable ? onSelect(dateStr) : onWaitlist?.(dateStr)}
                >
                  {date.getDate()}
                  {canWait && (waiting ? <BellRing size={14} aria-hidden="true"/> : <Bell size={14} aria-hidden="true"/>)}
                  {date.getDate() === 1 && date !== firstDay && (
                    <span aria-hidden="true" className="block text-micro font-bold leading-none">
                      {date.toLocaleDateString("en-GB", { month: "short" })}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="wizard-date-footer">
      {selectedDate && selectedPage !== null && (
        <div className="wizard-date-summary">
          <div role="status" aria-label="Selected date">
            <span className="block text-xs font-semibold text-ink-muted">Selected date</span>
            <strong>{new Date(selectedDate + "T12:00:00").toLocaleDateString("en-GB", {
              weekday: "long", day: "numeric", month: "long", year: "numeric",
            })}</strong>
            {!displayLoading && continueDisabled && selectedPage === currentPage && (
              <span className="block">Please choose another date to continue.</span>
            )}
          </div>
          {selectedPage !== currentPage && (
            <Button variant="link" size="sm" className="min-h-11 px-0!" onClick={() => {
              changePage(selectedPage);
              monthHeading.current?.focus();
            }}>
              Show selected date
            </Button>
          )}
        </div>
      )}

      <div className="wizard-actions">
        <button type="button" className="wizard-btn wizard-btn--back" onClick={onBack}>Back</button>
        <button
          type="button"
          className="wizard-btn wizard-btn--primary"
          onClick={onNext}
          disabled={continueDisabled}
        >
          {monthly ? "Choose a time" : "Continue"} <ArrowRight size={16} aria-hidden="true" />
        </button>
      </div>
      </div>
    </>
  );
}
