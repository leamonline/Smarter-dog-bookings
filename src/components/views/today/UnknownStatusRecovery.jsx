// A booking whose status maps to no zone has no place in the day's stack —
// so it must not silently vanish. This names each one and offers a way to fix
// it. A dog that disappears from the day because of a bad status value is a
// welfare problem, not a rendering one.
//
// Deliberately one quiet line per booking rather than a panel: it has to be
// impossible to miss, but it must not out-shout the stack it is warning
// about. Exceptions expand — they do not take the stage.
import { AlertTriangle } from "lucide-react";

function safeDogName(booking, resolve) {
  const display = resolve(booking);
  const candidates = [display?.dogName, booking.dogName, booking.dogNameSnapshot];
  const privateIds = new Set([booking.id, booking._dogId, booking._ownerId].filter(Boolean));
  const uuidPattern = /^[0-9a-f]{8}-[0-9a-f-]{27,}$/i;
  return candidates.find((candidate) => {
    const value = String(candidate || "").trim();
    return value && !privateIds.has(value) && !uuidPattern.test(value);
  }) || "Unknown dog";
}

export function UnknownStatusRecovery({ bookings, resolve, onOpenBooking, highlighted }) {
  if (!bookings || bookings.length === 0) return null;

  return (
    <section
      role="alert"
      data-highlighted={highlighted}
      className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-tile border border-brand-coral/25 bg-brand-coral/[0.05] px-3 py-1.5 data-[highlighted=true]:ring-2 data-[highlighted=true]:ring-brand-ink"
    >
      <h2 className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-coral-text">
        <AlertTriangle size={14} aria-hidden="true" className="shrink-0" />
        {bookings.length === 1
          ? "1 booking needs its status fixed"
          : `${bookings.length} bookings need their status fixed`}
        {/* On a phone the explanation would wrap the banner to three lines;
            it stays for screen readers and comes back from sm up. */}
        <span className="sr-only font-medium text-ink-muted sm:not-sr-only">
          {bookings.length === 1
            ? "— it may be missing from the day below"
            : "— they may be missing from the day below"}
        </span>
      </h2>
      <ul className="flex flex-wrap items-center gap-x-1 gap-y-0.5">
        {bookings.map((booking) => {
          const dogName = safeDogName(booking, resolve);
          const time = booking.slot || "Time missing";
          return (
            <li key={booking.id}>
              <button
                type="button"
                aria-label={`${dogName} ${time} — fix booking status`}
                onClick={() => onOpenBooking?.(booking.id)}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-control px-2 text-xs font-bold text-brand-ink underline decoration-brand-ink/30 underline-offset-2 outline-none transition-colors hover:bg-white/70 hover:decoration-brand-ink focus-visible:ring-2 focus-visible:ring-brand-ink focus-visible:ring-offset-2"
              >
                {dogName}{" "}
                <span aria-hidden="true" className="font-medium text-ink-muted">{time}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
