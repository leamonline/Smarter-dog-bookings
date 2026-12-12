// Inline staff-only line for a booking saved from this chat with Book from
// Inbox. The customer never sees it: it is built from the booking itself, not
// sent or stored as a message. Links to the booking like BookingCreatedCard.
import { Link } from "react-router-dom";
import { formatWhen } from "../helpers.js";
import { staffBookingNoteText } from "./staffBookingNotes";

export function StaffBookedNote({ note }) {
  const href = `/today?booking=${encodeURIComponent(note.bookingId)}&date=${encodeURIComponent(note.dateStr)}`;
  return (
    <div className="my-2 flex justify-center">
      <Link
        to={href}
        className="inline-flex max-w-[85%] flex-wrap items-center justify-center gap-x-2 gap-y-0.5 rounded-card border border-dashed border-slate-300 bg-slate-50 px-3 py-2 text-center text-xs font-semibold text-slate-700 no-underline transition-colors hover:bg-slate-100"
      >
        <span>
          <span aria-hidden="true">📅 </span>
          {staffBookingNoteText(note)}
          {note.allCancelled ? " (since cancelled)" : ""}
        </span>
        <span className="text-micro font-normal text-slate-500">
          Only staff see this · {formatWhen(note.at)}
        </span>
      </Link>
    </div>
  );
}
