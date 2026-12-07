// ============================================================
// src/components/views/inbox/thread/BookingCreatedCard.jsx
//
// Inline timeline card rendered between WhatsApp messages at the
// point a whatsapp_booking_action transitioned to applied or
// auto_applied. Closes the loop with the matching
// "Created from WhatsApp" link on the booking detail modal.
// ============================================================

import { Link } from "react-router-dom";
import { formatWhen } from "../helpers.js";

function formatBookingDate(dateStr) {
  if (!dateStr) return "";
  const d = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

export function BookingCreatedCard({ action, dogNamesById }) {
  const payload = action?.payload || {};
  const dogId = payload.dog_id || action?.applied_booking_id;
  const dogName = dogNamesById?.[payload.dog_id] || "this dog";
  const dateLabel = formatBookingDate(payload.booking_date);
  const slot = payload.slot || "";
  const autoApplied = action?.state === "auto_applied";
  // useBookingDeepLink opens the booking's detail modal from
  // `/today?booking=<id>&date=<YYYY-MM-DD>`; the date moves the calendar
  // there first so a booking outside the loaded week still opens.
  const href = action?.applied_booking_id
    ? `/today?booking=${encodeURIComponent(action.applied_booking_id)}${
        payload.booking_date ? `&date=${encodeURIComponent(payload.booking_date)}` : ""
      }`
    : dogId
      ? `/dogs/${dogId}`
      : "/";

  return (
    <div className="flex justify-center my-2">
      <Link
        to={href}
        className="inline-flex items-center gap-2 max-w-[80%] px-3 py-2 rounded-full bg-brand-green-50 border border-brand-green-200 text-brand-green-900 text-xs font-semibold no-underline hover:bg-brand-green-100 transition-colors"
      >
        <span aria-hidden="true">✓</span>
        <span>
          Booking created → {dogName} · {dateLabel}
          {slot ? ` ${slot}` : ""}
          {autoApplied ? " (auto-applied)" : ""}
        </span>
        <span className="text-micro text-brand-green-700">
          · {formatWhen(action?.applied_at || action?.created_at)}
        </span>
      </Link>
    </div>
  );
}
