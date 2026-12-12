/**
 * appointmentDate — one way to write an appointment everywhere in the inbox
 * (the summary under the thread header, the panel's Appointment tab, the
 * Customer tab's history). Before this, the same visit read four ways with
 * different wording, capitalisation and facts.
 *
 * Dates are salon calendar dates ("YYYY-MM-DD") compared with today's London
 * date; times are the booking's 24-hour slot ("10:00").
 */
import { SERVICES } from "../../../../constants/salon";

export interface AppointmentBooking {
  id: string;
  date: string;
  slot: string;
  service?: string | null;
  status?: string | null;
  dogName?: string | null;
  dogId?: string | null;
}

const DAY_MS = 86_400_000;

function utcNoon(dateStr: string): number {
  return Date.parse(`${dateStr}T12:00:00Z`);
}

function daysFrom(todayStr: string, dateStr: string): number {
  return Math.round((utcNoon(dateStr) - utcNoon(todayStr)) / DAY_MS);
}

/** "Today", "Tomorrow", or "Wed 9 Dec" (with the year when it is not this year). */
export function appointmentDayLabel(dateStr: string, todayStr: string): string {
  if (!dateStr) return "";
  const diff = daysFrom(todayStr, dateStr);
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  const sameYear = dateStr.slice(0, 4) === todayStr.slice(0, 4);
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    weekday: "short",
    day: "numeric",
    month: "short",
    ...(sameYear ? {} : { year: "numeric" }),
  }).formatToParts(new Date(utcNoon(dateStr)));
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return [get("weekday"), get("day"), get("month"), get("year")].filter(Boolean).join(" ");
}

/** "Today · 10:00" */
export function appointmentHeading(dateStr: string, slot: string, todayStr: string): string {
  return [appointmentDayLabel(dateStr, todayStr), slot].filter(Boolean).join(" · ");
}

/** Service name in sentence case: "Full groom", "Bath & de-shed". */
export function serviceLabel(serviceId: string | null | undefined): string {
  const name = SERVICES.find(({ id }) => id === serviceId)?.name ?? (serviceId || "");
  if (!name) return "";
  return name.charAt(0).toUpperCase() + name.slice(1).toLowerCase();
}

/** "Ruby · Full groom" for one dog's line. */
export function dogServiceLine(booking: Pick<AppointmentBooking, "dogName" | "service">): string {
  return [booking.dogName, serviceLabel(booking.service)].filter(Boolean).join(" · ");
}

/** The next visit: the earliest booking and every other dog booked into the
 *  same date and time. Expects bookings sorted soonest first. */
export function nextAppointment<T extends AppointmentBooking>(bookings: readonly T[]): T[] {
  const first = bookings[0];
  if (!first) return [];
  return bookings.filter((b) => b.date === first.date && b.slot === first.slot);
}

/** The one line shown while typing: "Today · 10:00 · Ruby · Full groom", or
 *  "Today · 10:00 · Ruby and Max" for several dogs. */
export function appointmentOneLine(visit: readonly AppointmentBooking[], todayStr: string): string {
  const first = visit[0];
  if (!first) return "";
  const heading = appointmentHeading(first.date, first.slot, todayStr);
  if (visit.length === 1) return [heading, dogServiceLine(first)].filter(Boolean).join(" · ");
  const names = visit.map((b) => b.dogName).filter(Boolean) as string[];
  const dogs = names.length <= 1 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
  return [heading, dogs].filter(Boolean).join(" · ");
}

/** "2 months ago" for a past visit; "Today" / "Yesterday" / "3 days ago". */
export function timeAgo(dateStr: string, todayStr: string): string {
  const days = -daysFrom(todayStr, dateStr);
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;
  if (days < 30) {
    const weeks = Math.floor(days / 7);
    return `${weeks} week${weeks === 1 ? "" : "s"} ago`;
  }
  if (days < 365) {
    const months = Math.floor(days / 30);
    return `${months} month${months === 1 ? "" : "s"} ago`;
  }
  const years = Math.floor(days / 365);
  return `${years} year${years === 1 ? "" : "s"} ago`;
}
