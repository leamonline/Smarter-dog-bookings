import { readRepeatEntries, type RepeatEntry } from "./repeatBooking";

/**
 * How the customer booking wizard is entered: the URL and route state that
 * other screens set before sending the customer to /new. Moved out of
 * BookingWizard.tsx; each function takes the raw `location.search`
 * string and `location.state` so it stays free of React and the router.
 */

/**
 * Optional display state passed by BookingCard when the customer chooses
 * Reschedule. The original booking UUID in the URL is authoritative; these
 * labels may disappear across refresh/auth navigation without changing the
 * operation back into an ordinary booking.
 */
export interface RescheduleFromState {
  id: string;
  // Pre-formatted display labels so the wizard's banner doesn't have
  // to re-fetch the original booking just to show what's being moved.
  dateLabel?: string;
  timeLabel?: string;
  dogName?: string;
  invalid?: boolean;
}

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/**
 * Keep the original booking ID in the URL so a refresh or auth redirect
 * cannot silently turn a reschedule into an ordinary second booking. Route
 * state still carries the friendly labels, but is no longer authoritative.
 */
export function parseRescheduleSource(
  search: string,
  routeState: unknown,
  humanId?: string,
): RescheduleFromState | null {
  const state = routeState as { humanId?: string; rescheduleFrom?: RescheduleFromState } | null;
  const queryId = new URLSearchParams(search).get("reschedule");
  if (queryId !== null) {
    if (!UUID_RE.test(queryId)) return { id: queryId, invalid: true };
    // A history entry may survive sign-out and be reopened by another customer.
    return state?.humanId === humanId && state?.rescheduleFrom?.id === queryId
      ? state.rescheduleFrom
      : { id: queryId };
  }
  // Route state is intentionally display-only. If it says this was a
  // reschedule but the durable query parameter has disappeared, stop here
  // instead of silently treating the flow as a brand-new booking.
  return state?.rescheduleFrom
    ? { id: state.rescheduleFrom.id, invalid: true }
    : null;
}

/** `?approval=request` only counts on top of a valid reschedule. */
export function isApprovalRequired(
  search: string,
  rescheduleFrom: RescheduleFromState | null,
): boolean {
  return (
    new URLSearchParams(search).get("approval") === "request" &&
    rescheduleFrom !== null &&
    !rescheduleFrom.invalid
  );
}

/**
 * A slot pre-picked on the dashboard (`?date=…&time=…`). The date is returned
 * only when it is a real ISO date; the time is passed through as given.
 */
export function readSuggestedSlot(search: string): { date: string | null; time: string | null } {
  const params = new URLSearchParams(search);
  const rawDate = params.get("date");
  const date =
    rawDate && /^\d{4}-\d{2}-\d{2}$/.test(rawDate) && Number.isFinite(Date.parse(rawDate))
      ? rawDate
      : null;
  return { date, time: params.get("time") };
}

/**
 * "Book the same groom again" (#1073). The dashboard names dogs and services
 * from the last visit in route state; nothing is trusted until the fresh dog
 * list arrives. Never during a reschedule.
 */
export function readRepeatRequest(
  search: string,
  routeState: unknown,
  isReschedule: boolean,
): RepeatEntry[] {
  if (isReschedule) return [];
  if (new URLSearchParams(search).get("again") !== "1") return [];
  return readRepeatEntries((routeState as { repeatFrom?: unknown } | null)?.repeatFrom);
}
