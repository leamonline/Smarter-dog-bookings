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

export function currentAppointment(dog, history, bookingsByDate) {
  const { dateStr } = londonNowParts();
  // Recurring visits can push today outside the ten most recent rows.
  // Only supplement the result with the same dog's loaded diary records.
  const active = (row) => row.id && [BOOKING_STATUS.ARRIVED, BOOKING_STATUS.READY_FOR_COLLECTION].includes(row.status);
  return history.find((row) => row.date === dateStr && active(row))
    || bookingsByDate?.[dateStr]?.find((row) => dog.id && row._dogId === dog.id && active(row)
      && !history.some((record) => record.id === row.id));
}
