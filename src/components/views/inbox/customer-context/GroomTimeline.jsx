// ============================================================
// src/components/views/inbox/customer-context/GroomTimeline.jsx
//
// The customer's grooms in date order, under their dog cards: each dog's
// last groom (and any no-show since), then what is booked. One row per
// visit, so two dogs groomed together share a date. Each dog line opens
// its booking when the panel is given a handler.
//
// Which bookings appear, and why, lives in ../hooks/groomTimeline.ts.
// ============================================================

import { useMemo, useState } from "react";
import { ChevronRight } from "lucide-react";
import { Badge } from "../../../ui/Badge.jsx";
import { Button } from "../../../ui/Button.jsx";
import { SectionLabel } from "../../../ui/SectionLabel.jsx";
import { titleCase } from "../../../../utils/text";
import { toLocalDateStr } from "../../../../engine/bookingRules";
import { serviceLabel } from "../helpers.js";
import { formatBookingDate } from "../hooks/customerContextSummary.js";
import { buildGroomTimeline, relativeDayLabel } from "../hooks/groomTimeline";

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

  const shownUpcoming = showAll ? upcoming : upcoming.slice(0, UPCOMING_SHOWN);
  const hiddenCount = upcoming.length - shownUpcoming.length;
  const unbookedNote =
    upcoming.length === 0
      ? "Nothing booked"
      : unbookedDogNames.length > 0
        ? `${joinNames(unbookedDogNames.map(dogLabel))}: nothing booked`
        : null;

  return (
    <section
      aria-label="Grooms"
      className="rounded-card border border-slate-200 bg-white px-3 py-2.5"
    >
      <SectionLabel as="h4" className="px-1">Last groom</SectionLabel>
      {past.length === 0 ? (
        <p className="mt-1 px-1 text-xs italic text-ink-muted">No grooms yet</p>
      ) : (
        <ol className="m-0 list-none p-0">
          {past.map((visit) => (
            <Visit key={visit.date} visit={visit} onOpenBooking={onOpenBooking} />
          ))}
        </ol>
      )}

      <div className="mt-2 border-t border-slate-100 pt-2">
        <SectionLabel as="h4" className="px-1">Upcoming</SectionLabel>
        {shownUpcoming.length > 0 && (
          <ol className="m-0 list-none p-0">
            {shownUpcoming.map((visit) => (
              <Visit key={visit.date} visit={visit} upcoming onOpenBooking={onOpenBooking} />
            ))}
          </ol>
        )}
        {hiddenCount > 0 && (
          <Button variant="quiet" size="sm" onClick={() => setShowAll(true)}>
            Show {hiddenCount} more
          </Button>
        )}
        {unbookedNote && (
          <p className="mt-1 px-1 text-xs text-ink-muted">{unbookedNote}</p>
        )}
      </div>
    </section>
  );
}

function Visit({ visit, upcoming = false, onOpenBooking }) {
  const dateText = formatBookingDate(visit.date);
  // Time only on what is still to come: on a past groom it is noise.
  const time = upcoming ? visit.slot : "";
  return (
    <li className="border-b border-slate-100 py-1.5 last:border-b-0">
      <div className="flex items-baseline justify-between gap-2 px-1">
        <span className="text-xs font-bold text-brand-ink">
          {dateText}
          {time ? ` · ${time}` : ""}
        </span>
        <span className="shrink-0 text-micro font-semibold text-ink-muted">
          {relativeDayLabel(visit.daysFromToday)}
        </span>
      </div>
      <ul className="m-0 list-none p-0">
        {visit.lines.map((line) => (
          <GroomLineRow
            key={line.bookingId}
            line={line}
            dateText={dateText}
            // A dog booked at a different time from the rest of its visit
            // carries its own time, so the header's time is never wrong.
            ownTime={upcoming && line.slot && line.slot !== visit.slot ? line.slot : ""}
            onOpenBooking={onOpenBooking}
          />
        ))}
      </ul>
    </li>
  );
}

function GroomLineRow({ line, dateText, ownTime, onOpenBooking }) {
  const dog = dogLabel(line.dogName);
  const service = line.service ? serviceLabel(line.service).toLowerCase() : "";

  const content = (
    <>
      <span className="min-w-0 flex-1 truncate">
        <span className="font-semibold text-brand-ink">{dog}</span>
        {service ? <span className="text-slate-600"> — {service}</span> : null}
      </span>
      {line.noShow && (
        <Badge tone="warning" size="sm" className="shrink-0">No-show</Badge>
      )}
      {ownTime && (
        <span className="shrink-0 text-micro font-semibold text-ink-muted">{ownTime}</span>
      )}
    </>
  );

  if (!onOpenBooking || !line.bookingId) {
    return <li className="flex items-center gap-1.5 px-1 py-1 text-xs">{content}</li>;
  }

  const label = [
    `Open ${dog}'s booking on ${dateText}`,
    ownTime,
    service,
    line.noShow ? "no-show" : "",
  ].filter(Boolean).join(", ");

  return (
    <li>
      <button
        type="button"
        onClick={() => onOpenBooking({ id: line.bookingId, date: line.date })}
        aria-label={label}
        className="group flex w-full items-center gap-1.5 rounded border-none bg-transparent px-1 py-1 text-left text-xs font-[inherit] cursor-pointer transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-teal/60 pointer-coarse:min-h-11"
      >
        {content}
        <ChevronRight
          size={13}
          strokeWidth={2.4}
          aria-hidden="true"
          className="shrink-0 text-slate-300 transition-colors group-hover:text-brand-teal"
        />
      </button>
    </li>
  );
}
