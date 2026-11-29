// Which bookings on a closed day still need a person to move them.
//
// Closing a whole day (`day_settings.is_open = false`) does not move or cancel
// anything: the database only writes rearrangement to-dos for the visits that
// are still live (closeDayWithRearrangementTasks). The bookings stay where
// they are, so both staff views have to say so — otherwise a closed day looks
// like an empty one while customers are still expecting to come in.
//
// "Still live" means the visit has not reached a terminal state. A completed
// groom happened, a no-show is over, and a cancelled booking already freed its
// seat; none of those need rearranging. This is the same line the Day settings
// confirmation draws (WeekCalendarView), kept here so the two views and the
// confirmation cannot drift apart.
//
// Pure: no React, no Supabase.
import { BOOKING_STATUS } from "../constants/salon";

/** The words staff see. One source so the calendar and Today say the same thing. */
export const REARRANGE_LABEL = "Needs to be rearranged";

const TERMINAL_STATUSES: ReadonlySet<string> = new Set([
  BOOKING_STATUS.COMPLETED,
  BOOKING_STATUS.CANCELLED,
  BOOKING_STATUS.NO_SHOW,
]);

/** True when the day is closed and this booking is still waiting to happen. */
export function needsRearranging(
  booking: { status?: string | null } | null | undefined,
  isDayOpen: boolean,
): boolean {
  if (isDayOpen || !booking) return false;
  return !TERMINAL_STATUSES.has(String(booking.status ?? ""));
}

/** The bookings on a closed day that still need rearranging, in input order. */
export function bookingsNeedingRearranging<T extends { status?: string | null }>(
  bookings: readonly T[] | null | undefined,
  isDayOpen: boolean,
): T[] {
  return (bookings || []).filter((booking) => needsRearranging(booking, isDayOpen));
}

/** "1 booking needs to be rearranged" / "3 bookings need to be rearranged". */
export function rearrangeSummary(count: number): string {
  return count === 1
    ? "1 booking needs to be rearranged"
    : `${count} bookings need to be rearranged`;
}
