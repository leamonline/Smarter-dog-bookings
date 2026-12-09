/**
 * The groom list on the inbox Customer panel: each dog's last groom, any
 * no-show since, then what is booked — one row per visit, oldest first.
 *
 * Pure: bookings in, visits out. Today is passed in, so the same rows always
 * give the same list and the tests need no clock.
 *
 * RULES
 *
 * - A visit is every dog on one date. Two dogs groomed together are one row.
 * - "Last groom" is the most recent booking per dog that actually happened.
 *   Cancelled never counts. A booking left on Booked after its date still
 *   counts: staff do not always close a visit, and the dog was most likely in.
 * - A no-show newer than a dog's last groom is shown, flagged, because it
 *   matters when replying. Older no-shows are history for the profile.
 * - Today is split by what has happened. Completed or No-show today is past;
 *   anything still live today is upcoming.
 * - Archived dogs (passed away, moved on) are left out of the past list and
 *   the "nothing booked" line, so staff are not nudged to rebook them. A real
 *   upcoming booking always shows, archived or not.
 * - "Nothing booked" is only said when the upcoming read is known to be
 *   complete. The read is capped, so a full page may hide a later booking for
 *   a dog that is missing from it; then no dog is named rather than a wrong one.
 */
import { BOOKING_STATUS } from "../../../../constants/salon";
import { selectUpcomingBookings } from "../../booking-workspace/upcomingBookings";

export interface ContextBooking {
  id: string;
  date: string;
  slot?: string | null;
  service?: string | null;
  status?: string | null;
  dogId?: string | null;
  dogName?: string | null;
}

export interface ContextDog {
  id: string;
  name?: string | null;
  archivedAt?: string | null;
}

export interface GroomLine {
  bookingId: string;
  date: string;
  slot: string;
  dogId: string | null;
  /** The dog's current name, else the name on the booking, else "". Never an id. */
  dogName: string;
  service: string | null;
  /** The booking's status; a NULL status reads as Booked. */
  status: string;
  noShow: boolean;
}

export interface GroomVisit {
  date: string;
  /** The earliest slot in the visit. */
  slot: string;
  /** Negative in the past, 0 today, positive ahead. */
  daysFromToday: number;
  lines: GroomLine[];
}

export interface GroomTimeline {
  past: GroomVisit[];
  upcoming: GroomVisit[];
  /**
   * Active dogs with nothing booked, in the order the dogs were given. Empty
   * when the upcoming bookings may be incomplete, because absence then proves
   * nothing.
   */
  unbookedDogNames: string[];
}

function statusOf(booking: ContextBooking): string {
  // A NULL status is Booked, matching the database.
  return booking.status || BOOKING_STATUS.BOOKED;
}

/** True when this booking is behind us: an earlier date, or done today. */
function isHistory(booking: ContextBooking, today: string): boolean {
  if (!booking?.id || !booking.date) return false;
  if (booking.date < today) return true;
  if (booking.date > today) return false;
  const status = statusOf(booking);
  return status === BOOKING_STATUS.COMPLETED || status === BOOKING_STATUS.NO_SHOW;
}

function happened(booking: ContextBooking): boolean {
  const status = statusOf(booking);
  return status !== BOOKING_STATUS.CANCELLED && status !== BOOKING_STATUS.NO_SHOW;
}

/** Has this customer had at least one groom that actually happened? */
export function hasPastGroom(
  pastBookings: ContextBooking[] | null | undefined,
  today: string,
): boolean {
  return (pastBookings || []).some((b) => isHistory(b, today) && happened(b));
}

/** Whole days from `from` to `to`, both "YYYY-MM-DD". Immune to DST and device timezone. */
export function daysBetween(from: string, to: string): number {
  const toUtc = (s: string) => {
    const [y, m, d] = s.split("-").map(Number);
    return Date.UTC(y, m - 1, d);
  };
  return Math.round((toUtc(to) - toUtc(from)) / 86_400_000);
}

/** "Today", "Yesterday", "in 5 days", "3 weeks ago", "4 months ago", "over a year ago". */
export function relativeDayLabel(days: number): string {
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  if (days === -1) return "Yesterday";
  const n = Math.abs(days);
  let span: string;
  if (n < 14) span = `${n} days`;
  else if (n < 60) span = `${Math.round(n / 7)} weeks`;
  else if (n < 365) span = `${Math.round(n / 30.44)} months`;
  else span = "over a year";
  return days > 0 ? `in ${span}` : `${span} ago`;
}

function compareLines(a: GroomLine, b: GroomLine): number {
  if (a.slot !== b.slot) return a.slot.localeCompare(b.slot);
  return a.dogName.localeCompare(b.dogName);
}

function groupIntoVisits(lines: GroomLine[], today: string): GroomVisit[] {
  const byDate = new Map<string, GroomLine[]>();
  for (const line of lines) {
    const list = byDate.get(line.date) ?? [];
    list.push(line);
    byDate.set(line.date, list);
  }
  return [...byDate.entries()]
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([date, list]) => {
      const sorted = list.slice().sort(compareLines);
      return {
        date,
        slot: sorted[0]?.slot ?? "",
        daysFromToday: daysBetween(today, date),
        lines: sorted,
      };
    });
}

export function buildGroomTimeline({
  dogs,
  pastBookings,
  upcomingBookings,
  upcomingComplete = true,
  today,
}: {
  dogs: ContextDog[] | null | undefined;
  pastBookings: ContextBooking[] | null | undefined;
  upcomingBookings: ContextBooking[] | null | undefined;
  /** False when the upcoming read hit its cap and may have left rows out. */
  upcomingComplete?: boolean;
  today: string;
}): GroomTimeline {
  const dogList = dogs || [];
  const dogById = new Map(dogList.map((dog) => [dog.id, dog]));
  const isArchived = (dogId: string | null | undefined) =>
    Boolean(dogId && dogById.get(dogId)?.archivedAt);

  const toLine = (booking: ContextBooking): GroomLine => ({
    bookingId: booking.id,
    date: booking.date,
    slot: booking.slot || "",
    dogId: booking.dogId || null,
    dogName: (booking.dogId && dogById.get(booking.dogId)?.name) || booking.dogName || "",
    service: booking.service || null,
    status: statusOf(booking),
    noShow: statusOf(booking) === BOOKING_STATUS.NO_SHOW,
  });

  // Newest first, so each dog's walk stops at its last real groom and every
  // no-show met before it is newer than that groom.
  const history = (pastBookings || [])
    .filter((b) => isHistory(b, today))
    .filter((b) => statusOf(b) !== BOOKING_STATUS.CANCELLED)
    .filter((b) => !isArchived(b.dogId))
    .slice()
    .sort((a, b) => {
      if (a.date !== b.date) return a.date < b.date ? 1 : -1;
      return String(b.slot || "").localeCompare(String(a.slot || ""));
    });

  const settled = new Set<string>();
  const pastLines: GroomLine[] = [];
  for (const booking of history) {
    const key = booking.dogId || `name:${booking.dogName || ""}`;
    if (settled.has(key)) continue;
    pastLines.push(toLine(booking));
    if (happened(booking)) settled.add(key);
  }

  const pastIds = new Set(pastLines.map((line) => line.bookingId));
  const upcomingLines = selectUpcomingBookings(
    (upcomingBookings || []).map((b) => ({ ...b, slot: b.slot || "" })),
    today,
  )
    .filter((b) => !pastIds.has(b.id))
    .map(toLine);

  const bookedDogIds = new Set(upcomingLines.map((line) => line.dogId).filter(Boolean));
  const unbookedDogNames = upcomingComplete
    ? dogList
        .filter((dog) => !dog.archivedAt && !bookedDogIds.has(dog.id))
        .map((dog) => dog.name || "")
    : [];

  return {
    past: groupIntoVisits(pastLines, today),
    upcoming: groupIntoVisits(upcomingLines, today),
    unbookedDogNames,
  };
}
