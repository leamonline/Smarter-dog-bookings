// What the customer dashboard says about an appointment: which list it belongs
// in, how soon it is, and where the dogs are on the day. Pure, no React.
import { BOOKING_STATUS } from "../constants/salon";
import { londonWallClockToUtcMs } from "./londonTime";

interface AppointmentRow {
  bookingDate: string;
  slot: string;
  status?: string | null;
}

const HIDDEN: readonly (string | null | undefined)[] = [BOOKING_STATUS.CANCELLED, BOOKING_STATUS.NO_SHOW];

function byTime(a: AppointmentRow, b: AppointmentRow): number {
  return a.bookingDate.localeCompare(b.bookingDate) || a.slot.localeCompare(b.slot);
}

/** A finished groom is history straight away, not from midnight. */
export function splitAppointments<T extends AppointmentRow>(rows: readonly T[], today: string) {
  const isFinished = (row: T) => row.status === BOOKING_STATUS.COMPLETED && row.bookingDate === today;
  return {
    upcoming: rows
      .filter((row) => row.bookingDate >= today && !HIDDEN.includes(row.status) && !isFinished(row))
      .sort(byTime),
    past: rows
      .filter((row) => (row.bookingDate < today && row.status !== BOOKING_STATUS.CANCELLED) || isFinished(row))
      .sort((a, b) => byTime(b, a)),
  };
}

/** Whole calendar days from `from` to `to`, both "YYYY-MM-DD". */
export function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);
}

/** "Today", "Tomorrow", "In 5 days", "In 3 weeks"; null when the date says it better. */
export function appointmentCountdown(date: string, today: string): string | null {
  const days = daysBetween(today, date);
  if (!Number.isFinite(days) || days < 0) return null;
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  if (days < 14) return `In ${days} days`;
  const weeks = Math.round(days / 7);
  return weeks <= 8 ? `In ${weeks} weeks` : null;
}

/** "today", "yesterday", "5 days ago", "3 weeks ago". */
export function timeSince(date: string, today: string): string {
  const days = Math.max(0, daysBetween(date, today));
  if (days === 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 7) return `${days} days ago`;
  const weeks = Math.round(days / 7);
  return `${weeks} ${weeks === 1 ? "week" : "weeks"} ago`;
}

/** Booked, and not brought in yet. */
export function isAwaited(row: { status?: string | null }): boolean {
  return row.status === BOOKING_STATUS.BOOKED || row.status === BOOKING_STATUS.RECONFIRMED;
}

export type VisitStage = "booked" | "arrived" | "ready";

/**
 * Where the visit has got to. "ready" needs every dog: staff hold the
 * collection message until the whole visit is ready, so the page must not get
 * ahead of it.
 */
export function visitStage(rows: readonly { status?: string | null }[]): VisitStage {
  if (rows.length > 0 && rows.every((row) => row.status === BOOKING_STATUS.READY_FOR_COLLECTION)) return "ready";
  return rows.some((row) => row.status === BOOKING_STATUS.ARRIVED || row.status === BOOKING_STATUS.READY_FOR_COLLECTION)
    ? "arrived"
    : "booked";
}

export type OnlineMove =
  | { state: "unknown" }
  | { state: "open"; until: string }
  | { state: "closed"; reason: "tooLate" | "switchedOff" };

const MINUTE = 60_000;

/**
 * How long to wait before asking the server again: until just after its
 * deadline, but never sooner than a minute (this device's clock may be fast)
 * nor later than an hour (or slow).
 */
export function recheckDelay(until: string, now: number): number {
  const [date, time = ""] = until.split("T");
  const wait = londonWallClockToUtcMs(date, time.slice(0, 5)) + 1000 - now;
  return Number.isFinite(wait) ? Math.min(Math.max(wait, MINUTE), 60 * MINUTE) : 60 * MINUTE;
}

/** Reads the server's answer. Never works out a deadline; see changeDeadline.ts. */
export function onlineMove(
  preview: { deadline: string; passed: boolean; allowRescheduling: boolean | null } | null,
): OnlineMove {
  if (!preview || preview.allowRescheduling === null) return { state: "unknown" };
  if (!preview.allowRescheduling) return { state: "closed", reason: "switchedOff" };
  if (preview.passed) return { state: "closed", reason: "tooLate" };
  return { state: "open", until: preview.deadline };
}
