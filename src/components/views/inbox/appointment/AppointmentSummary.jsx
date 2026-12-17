// ============================================================
// AppointmentSummary — the customer's next appointment, written one way
// wherever the inbox shows it (under the thread header and in the panel's
// Appointment tab). Data in, no fetching: the caller passes the visit's
// bookings (every dog booked into the same date and time) and, optionally,
// each dog's size.
//
// Status is a word first (BookingStatusBadge) and colour second (the 3px top
// stripe in the status's edge colour).
// ============================================================

import { ChevronRight } from "lucide-react";
import { BookingStatusBadge, Button, Card, SectionLabel, SizeDot, resolveDayStatus } from "../../../ui/index.js";
import { appointmentHeading, appointmentOneLine, dogServiceLine } from "./appointmentDate";

export function AppointmentSummary({
  visit,
  todayStr,
  dogSizeById = {},
  onView,
  onReschedule,
  headingLevel = "h3",
  className = "",
}) {
  const first = visit?.[0];
  if (!first) return null;
  const tone = resolveDayStatus(first.status || "Booked");
  const Heading = headingLevel;

  return (
    <Card padding="none" accent={tone.edge} className={className} data-testid="appointment-summary">
      <div className="p-4">
        <div className="flex min-w-0 items-start justify-between gap-3">
          <div className="min-w-0">
            <SectionLabel as={Heading}>Next appointment</SectionLabel>
            <p className="mt-1 font-display text-xl font-bold leading-tight text-brand-ink">
              {appointmentHeading(first.date, first.slot, todayStr)}
            </p>
            <ul className="mt-1 space-y-0.5">
              {visit.map((booking) => (
                <li key={booking.id} className="flex min-w-0 items-center gap-1.5 text-sm text-ink-muted">
                  {dogSizeById[booking.dogId] && <SizeDot size={dogSizeById[booking.dogId]} dim={16} />}
                  <span className="truncate">{dogServiceLine(booking)}</span>
                </li>
              ))}
            </ul>
          </div>
          <BookingStatusBadge status={first.status || "Booked"} className="shrink-0" />
          <span className="sr-only">Status: {tone.label}</span>
        </div>
        {(onView || onReschedule) && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {onView && (
              <Button variant="ghost" size="sm" type="button" onClick={() => onView(first)}>
                View appointment
              </Button>
            )}
            {onReschedule && (
              <Button variant="quiet" size="sm" type="button" onClick={() => onReschedule(first)}>
                Reschedule
              </Button>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}

/** The one-line form shown while the keyboard is open:
 *  "Today · 10:00 · Ruby · Full groom" plus the status badge. */
export function AppointmentSummaryLine({ visit, todayStr, onView, className = "" }) {
  const first = visit?.[0];
  if (!first) return null;
  const tone = resolveDayStatus(first.status || "Booked");
  const content = (
    <>
      <span className="min-w-0 truncate font-semibold text-brand-ink">{appointmentOneLine(visit, todayStr)}</span>
      <BookingStatusBadge status={first.status || "Booked"} className="shrink-0" />
      <span className="sr-only">Status: {tone.label}</span>
    </>
  );
  const layout = `flex min-w-0 items-center justify-between gap-2 text-sm ${className}`;
  if (!onView) return <p className={layout}>{content}</p>;
  return (
    <Button variant="quiet" className={`${layout} w-full min-h-11`} type="button"
      onClick={() => onView(first)}>
      <span className="sr-only">View appointment</span>
      {content}
      <ChevronRight size={16} aria-hidden="true" className="shrink-0" />
    </Button>
  );
}
