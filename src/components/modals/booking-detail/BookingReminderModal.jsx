import { lazy, Suspense } from "react";
import { bookingToReminderRow } from "../send-reminder/bookingToReminderRow.js";

// Lazy so the channel composers don't load until staff first send from here.
const SendReminderModal = lazy(() =>
  import("../send-reminder/SendReminderModal.jsx").then((m) => ({
    default: m.SendReminderModal,
  })),
);

export function BookingReminderModal({ booking, onClose, onSent }) {
  return (
    <Suspense fallback={null}>
      <SendReminderModal
        row={bookingToReminderRow(booking)}
        targetDate={booking._bookingDate}
        onClose={onClose}
        onSent={onSent}
      />
    </Suspense>
  );
}
