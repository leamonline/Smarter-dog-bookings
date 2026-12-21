import { useMemo } from "react";
import { computeRevenue } from "../../../engine/pricing";
import { BOOKING_STATUS } from "../../../constants/index";
import { toDateStr } from "../../../supabase/transforms";
import { getDogsForHuman } from "../../../utils/directorySearch";

// At-a-glance stat strip — lifetime bookings · last visit · next
// appointment · total spend. Flat 4-col tile row (no outer slate
// wrapper) where each tile is a button when wired to a handler.
//
// Bookings scrolls to the in-modal history via `onShowHistory`. Last visit
// and Next appt invoke `onOpenBooking` with the relevant booking's id
// (most-recent / upcoming). Total stays inert.

const COMPLETED_STATUSES = new Set([
  BOOKING_STATUS.READY_FOR_COLLECTION,
  BOOKING_STATUS.COMPLETED,
]);

function formatShortDate(iso) {
  if (!iso) return "—";
  const d = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

function Tile({ caption, value, sub, tone = "navy", onClick, disabled, ariaLabel, highlight }) {
  const valueClass =
    tone === "amber"
      ? "text-feedback-warning-ink"
      : tone === "teal"
        ? "text-brand-teal-text"
        : tone === "muted"
          ? "text-slate-400"
          : "text-brand-ink";

  const isInteractive = !!onClick && !disabled;
  // `highlight` gives the upcoming-appointment tile a soft mustard tint
  // so the one date that drives today's conversation reads first.
  const base = `${
    highlight ? "bg-[#FFFDF4] border-[#FBE9A9]" : "bg-white border-gray-100"
  } rounded-tile border px-3 py-2.5 max-sm:py-3 min-w-0 text-left font-inherit`;
  const interactive = isInteractive
    ? "cursor-pointer transition-colors hover:bg-slate-50 hover:border-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-teal/60"
    : disabled
      ? "cursor-default opacity-80"
      : "cursor-default";

  if (isInteractive) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={ariaLabel || caption}
        className={`${base} ${interactive}`}
      >
        <div className="text-micro font-bold text-slate-500 uppercase tracking-wide truncate">
          {caption}
        </div>
        <div className={`text-lg font-semibold font-display leading-tight mt-0.5 truncate ${valueClass}`}>
          {value}
        </div>
        {sub && (
          <div className="text-micro font-semibold text-slate-400 mt-0.5 truncate">
            {sub}
          </div>
        )}
      </button>
    );
  }

  return (
    <div className={`${base} ${interactive}`}>
      <div className="text-micro font-bold text-slate-500 uppercase tracking-wide truncate">
        {caption}
      </div>
      <div className={`text-lg font-semibold font-display leading-tight mt-0.5 truncate ${valueClass}`}>
        {value}
      </div>
      {sub && (
        <div className="text-micro font-semibold text-slate-400 mt-0.5 truncate">
          {sub}
        </div>
      )}
    </div>
  );
}

export function AtAGlanceStrip({
  human,
  dogs,
  dogsByHumanId,
  bookingsByDate,
  // "loading" | "error" | "ready". Only "ready" may show a figure.
  state = "ready",
  onShowHistory,
  onOpenBooking,
  onNewBookingForHuman,
}) {
  const stats = useMemo(() => {
    // Use the merged dogs lookup so customers whose dogs sit past the
    // paginated dogs window still match their bookings here.
    // Match by dog id / owner id only — a dog-name or owner-name match would
    // pull in other customers' same-named dogs (see HumanBookingHistory).
    const ownedDogs = getDogsForHuman(human, dogs || {}, dogsByHumanId || {});
    const ownedDogIds = new Set(ownedDogs.map((d) => d.id));

    const todayStr = toDateStr(new Date());
    const matchedBookings = [];
    for (const [dateStr, bookings] of Object.entries(bookingsByDate || {})) {
      for (const b of bookings || []) {
        const isOwned =
          ownedDogIds.has(b._dogId) || b._ownerId === human.id;
        if (isOwned) {
          matchedBookings.push({ ...b, date: dateStr });
        }
      }
    }

    const lifetime = matchedBookings.length;

    const completed = matchedBookings.filter((b) => COMPLETED_STATUSES.has(b.status));
    const totalSpend = completed.reduce(
      (sum, b) => sum + computeRevenue([b], dogs),
      0,
    );

    let lastVisit = null;
    let lastVisitBooking = null;
    for (const b of completed) {
      if (b.date <= todayStr && (!lastVisit || b.date > lastVisit)) {
        lastVisit = b.date;
        lastVisitBooking = b;
      }
    }
    if (!lastVisit) {
      for (const b of matchedBookings) {
        if (b.date <= todayStr && (!lastVisit || b.date > lastVisit)) {
          lastVisit = b.date;
          lastVisitBooking = b;
        }
      }
    }

    let nextApptDate = null;
    let nextApptBooking = null;
    for (const b of matchedBookings) {
      if (b.status === BOOKING_STATUS.CANCELLED) continue;
      if (b.date >= todayStr && (!nextApptDate || b.date < nextApptDate)) {
        nextApptDate = b.date;
        nextApptBooking = b;
      }
    }

    return {
      lifetime,
      lastVisit,
      lastVisitBooking,
      nextAppt: nextApptDate,
      nextApptBooking,
      isNextToday: nextApptDate === todayStr,
      totalSpend,
    };
  }, [human, dogs, dogsByHumanId, bookingsByDate]);

  if (state !== "ready") {
    return (
      <div
        role="group"
        aria-label={state === "loading" ? "At a glance, loading" : "At a glance, didn’t load"}
        aria-busy={state === "loading"}
        className="grid grid-cols-2 sm:grid-cols-4 gap-2"
      >
        {["Bookings", "Last visit", "Next appt", "Total"].map((caption) => (
          <Tile key={caption} caption={caption} value={state === "loading" ? "…" : "–"} tone="muted" />
        ))}
      </div>
    );
  }

  return (
    <div role="group" aria-label="At a glance" className="grid grid-cols-2 sm:grid-cols-4 gap-2">
      <Tile
        caption="Bookings"
        value={stats.lifetime}
        sub="lifetime"
        tone={stats.lifetime > 0 ? "navy" : "muted"}
        onClick={stats.lifetime > 0 ? () => onShowHistory?.() : undefined}
        disabled={stats.lifetime === 0}
        ariaLabel={`See all bookings (${stats.lifetime} lifetime)`}
      />
      <Tile
        caption="Last visit"
        value={formatShortDate(stats.lastVisit)}
        tone={stats.lastVisit ? "navy" : "muted"}
        onClick={
          stats.lastVisitBooking?.id
            ? () => onOpenBooking?.(stats.lastVisitBooking.id)
            : undefined
        }
        disabled={!stats.lastVisitBooking?.id}
        ariaLabel={stats.lastVisit ? `Open most recent visit` : undefined}
      />
      {stats.nextAppt ? (
        <Tile
          caption="Next appt"
          value={formatShortDate(stats.nextAppt)}
          sub={stats.isNextToday ? "today" : undefined}
          tone={stats.isNextToday ? "amber" : "navy"}
          highlight
          onClick={
            stats.nextApptBooking?.id
              ? () => onOpenBooking?.(stats.nextApptBooking.id)
              : undefined
          }
          disabled={!stats.nextApptBooking?.id}
          ariaLabel={`Open upcoming appointment on ${stats.nextAppt}`}
        />
      ) : (
        <Tile
          caption="Next appt"
          value="Book now"
          tone="teal"
          onClick={
            onNewBookingForHuman ? () => onNewBookingForHuman(human.id) : undefined
          }
          disabled={!onNewBookingForHuman}
          ariaLabel="Book a new appointment for this customer"
        />
      )}
      <Tile
        caption="Total"
        value={stats.totalSpend > 0 ? `£${stats.totalSpend}` : "£0"}
        tone={stats.totalSpend > 0 ? "navy" : "muted"}
      />
    </div>
  );
}
