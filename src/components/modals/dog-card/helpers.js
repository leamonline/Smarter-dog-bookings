import { londonNowParts } from "../../../engine/londonTime";
import { BOOKING_STATUS, SERVICES } from "../../../constants/index";
export { titleCase } from "../../../utils/text";
// Phone-link helpers used to live here. They moved to `src/utils/phone.js`
// so the same `normalisePhoneDigits` is shared with the inbox-summary
// path. Re-exported so existing dog-card consumers keep their import.
export { normalisePhoneDigits, telLink, waLink, validateContactPhone } from "../../../utils/phone.js";

export function calcAge(dob) {
  if (!dob) return null;
  const [y, m] = dob.split("-").map(Number);
  if (!y || !m) return null;
  const now = new Date();
  let years = now.getFullYear() - y;
  let months = now.getMonth() + 1 - m;
  if (months < 0) { years--; months += 12; }
  if (years >= 1) return `${years} ${years === 1 ? "yr" : "yrs"}`;
  return `${months} ${months === 1 ? "month" : "months"}`;
}

export function isGroomed(booking) {
  return booking.status === BOOKING_STATUS.COMPLETED || booking.status === BOOKING_STATUS.READY_FOR_COLLECTION;
}

export function serviceName(id) {
  return SERVICES.find((service) => service.id === id)?.name || id || "Not recorded";
}

export function formatBookingDate(iso) {
  if (!iso) return "Not recorded";
  const date = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }).replace("Sept", "Sep");
}

// The history fetch is a snapshot. Reconcile by booking ID before choosing
// the active visit so a live check-in, collection or move replaces stale data.
export function profileVisits(dogId, history, bookingsByDate) {
  const { dateStr } = londonNowParts();
  const live = new Map();
  for (const [date, rows] of Object.entries(bookingsByDate || {})) {
    for (const row of rows) {
      if (row.id) live.set(row.id, { ...row, date });
    }
  }
  const visits = history.filter(row => !live.has(row.id));
  for (const row of live.values()) {
    if (dogId && row._dogId === dogId) visits.push(row);
  }
  visits.sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  // Recurring bookings can push today outside the latest ten rows.
  const current = visits.find(row => row.id && row.date === dateStr &&
    [BOOKING_STATUS.ARRIVED, BOOKING_STATUS.READY_FOR_COLLECTION].includes(row.status));
  return { current, history: visits.slice(0, 10) };
}
