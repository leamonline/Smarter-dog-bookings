// Which bookings on a closed day still need a person to move them.
//
// Closing a whole day (`day_settings.is_open = false`) does not move or cancel
// anything: the database only writes rearrangement to-dos for the visits that
// are still live (closeDayWithRearrangementTasks). The bookings stay where
// they are, so both staff views have to say so — otherwise a closed day looks
// like an empty one while customers are still expecting to come in.
//
// What needs moving is a visit that has not started: Booked or Reconfirmed. A
// completed groom happened, a no-show is over, and a cancelled booking already
// freed its seat. A dog that is Arrived or Ready for collection is physically in
// the salon, so it cannot be rearranged; it keeps its normal status and staff
// finish the visit. (A missing status is a legacy Booked row and is flagged.)
//
// Pure: no React, no Supabase.
import { BOOKING_STATUS } from "../constants/salon";

/** The words staff see. One source so the calendar and Today say the same thing. */
export const REARRANGE_LABEL = "Needs to be rearranged";

/** Visits that have not started. A missing status is a legacy Booked row. */
const REARRANGEABLE_STATUSES: ReadonlySet<string> = new Set([
  BOOKING_STATUS.BOOKED,
  BOOKING_STATUS.RECONFIRMED,
]);

/**
 * True when the day is closed and this booking has not started yet. An
 * allow-list, so a status added to the database later is never flagged by
 * accident; if it ever needs moving it has to be added here on purpose.
 */
export function needsRearranging(
  booking: { status?: string | null } | null | undefined,
  isDayOpen: boolean,
): boolean {
  if (isDayOpen || !booking) return false;
  return REARRANGEABLE_STATUSES.has(booking.status || BOOKING_STATUS.BOOKED);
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
