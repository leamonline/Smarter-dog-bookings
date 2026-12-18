// ============================================================
// src/components/views/inbox/customer-context/GroomTimeline.jsx
//
// The Customer tab's History: what is booked (soonest first, each with its
// status badge), then each dog's last groom with how long ago it was. One
// row per visit, so two dogs groomed together share a date. Each dog line
// opens its booking when the panel is given a handler.
//
// Which bookings appear, and why, lives in ../hooks/groomTimeline.ts. Dates
// are written by ../appointment/appointmentDate, the same as everywhere else
// in the inbox.
// ============================================================

import { useMemo, useState } from "react";
import { ChevronRight } from "lucide-react";
import { Badge, BookingStatusBadge, Button, SectionLabel, resolveDayStatus } from "../../../ui/index.js";
import { titleCase } from "../../../../utils/text";
import { toLocalDateStr } from "../../../../engine/bookingRules";
import { appointmentDayLabel, appointmentHeading, serviceLabel, timeAgo } from "../appointment/appointmentDate";
import { buildGroomTimeline } from "../hooks/groomTimeline";

// Most customers have one or two visits booked; a regular who books a year
// ahead would otherwise push the rest of the panel off screen.
const UPCOMING_SHOWN = 3;

function dogLabel(name) {
  return titleCase(name) || "Unnamed dog";
}

function joinNames(names) {
  if (names.length <= 1) return names[0] || "";
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

export function GroomTimeline({
  dogs,
  pastBookings,
  upcomingBookings,
  upcomingComplete = true,
  onOpenBooking,
  today,
}) {
  const day = today || toLocalDateStr(new Date());
  const { past, upcoming, unbookedDogNames } = useMemo(
    () => buildGroomTimeline({ dogs, pastBookings, upcomingBookings, upcomingComplete, today: day }),
    [dogs, pastBookings, upcomingBookings, upcomingComplete, day],
  );
  const [showAll, setShowAll] = useState(false);

  // Nothing to show and no active dog to say "nothing booked" about: a
  // customer with no dogs yet, or one whose only dogs are archived.
  if (past.length === 0 && upcoming.length === 0 && unbookedDogNames.length === 0) {
    return null;
  }

  // With one dog the dog's name on every line is noise; with several it is
  // the point.
  const nameDogs = (dogs || []).filter((dog) => !dog.archivedAt).length > 1;
  const shownUpcoming = showAll ? upcoming : upcoming.slice(0, UPCOMING_SHOWN);
  const hiddenCount = upcoming.length - shownUpcoming.length;
  const recentFirst = past.slice().reverse();
  const unbookedNote =
    upcoming.length === 0
      ? "Nothing booked"
      : unbookedDogNames.length > 0
        ? `${joinNames(unbookedDogNames.map(dogLabel))}: nothing booked`
        : null;

  return (
    <section aria-labelledby="inbox-history-heading" className="@container">
      <SectionLabel as="h3" id="inbox-history-heading">History</SectionLabel>
      <ol className="m-0 mt-1 list-none p-0">
        {shownUpcoming.map((visit) => (
          <Visit key={`u-${visit.date}`} visit={visit} today={day} upcoming nameDogs={nameDogs} onOpenBooking={onOpenBooking} />
        ))}
        {recentFirst.map((visit) => (
          <Visit key={`p-${visit.date}`} visit={visit} today={day} nameDogs={nameDogs} onOpenBooking={onOpenBooking} />
        ))}
      </ol>
      {hiddenCount > 0 && (
        <Button variant="quiet" size="sm" onClick={() => setShowAll(true)}>
          Show {hiddenCount} more
        </Button>
      )}
      {unbookedNote && (
        <p className="mt-1 text-xs text-ink-muted">{unbookedNote}</p>
      )}
      {past.length === 0 && (
        <p className="mt-1 text-xs text-ink-muted">No grooms yet</p>
      )}
    </section>
  );
}

function Visit({ visit, today, upcoming = false, nameDogs, onOpenBooking }) {
  // Time only on what is still to come: on a past groom it is noise.
  const dateText = upcoming
    ? appointmentHeading(visit.date, visit.slot, today)
    : appointmentDayLabel(visit.date, today);
  return (
    <li className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3 @md:flex border-b border-slate-200 py-2 last:border-b-0">
      <span className="@md:w-28 shrink-0 pt-1 text-sm font-bold text-brand-ink">{dateText}</span>
      <ul className="col-span-full row-start-2 m-0 min-w-0 flex-1 list-none p-0">
        {visit.lines.map((line) => (
          <GroomLineRow
            key={line.bookingId}
            line={line}
            dateText={dateText}
            upcoming={upcoming}
            nameDog={nameDogs}
            // A dog booked at a different time from the rest of its visit
            // carries its own time, so the date's time is never wrong.
            ownTime={upcoming && line.slot && line.slot !== visit.slot ? line.slot : ""}
            onOpenBooking={onOpenBooking}
          />
        ))}
      </ul>
      {!upcoming && (
        <span className="shrink-0 pt-1 text-xs text-ink-muted">{timeAgo(visit.date, today)}</span>
      )}
    </li>
  );
}

function GroomLineRow({ line, dateText, upcoming, nameDog, ownTime, onOpenBooking }) {
  const dog = dogLabel(line.dogName);
  const service = line.service ? serviceLabel(line.service) : "";
  const text = [nameDog ? dog : "", service, ownTime].filter(Boolean).join(" · ") || dog;

  const interactive = Boolean(onOpenBooking && line.bookingId);
  const content = (
    <>
      <span className="min-w-0 flex-1 wrap-anywhere text-sm text-ink-muted">{text}</span>
      {/* A real space, so the row's text reads "Full groom Expected" and
          matches the button's name. */}
      {" "}
      {upcoming && <BookingStatusBadge status={line.status} className="shrink-0" />}
      {/* The badge is hidden from screen readers; a button carries the status
          in its name instead, so only a plain row needs this. */}
      {upcoming && !interactive && <span className="sr-only">Status: {resolveDayStatus(line.status).label}</span>}
      {!upcoming && line.noShow && (
        <Badge tone="warning" size="sm" className="shrink-0">No-show</Badge>
      )}
    </>
  );

  if (!onOpenBooking || !line.bookingId) {
    return <li className="flex min-h-7 items-center gap-2 py-0.5">{content}</li>;
  }

  // Starts with the words on screen, so voice control can say what it sees
  // (WCAG 2.5.3), then adds the date and status the row shows beside it.
  const badgeText = upcoming ? resolveDayStatus(line.status).label : line.noShow ? "No-show" : "";
  const label = [
    badgeText ? `${text} ${badgeText}` : text,
    dateText,
    "open appointment",
  ].join(", ");

  return (
    <li>
      <button
        type="button"
        onClick={() => onOpenBooking({ id: line.bookingId, date: line.date })}
        aria-label={label}
        className="group flex min-h-7 w-full items-center gap-2 rounded border-none bg-transparent py-0.5 text-left font-[inherit] cursor-pointer transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-ink pointer-coarse:min-h-11"
      >
        {content}
        <ChevronRight
          size={14}
          aria-hidden="true"
          className="shrink-0 text-ink-muted"
        />
      </button>
    </li>
  );
}
