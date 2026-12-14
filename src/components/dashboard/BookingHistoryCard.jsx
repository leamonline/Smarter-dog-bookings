import { SidebarCard } from "./SidebarCard.jsx";
// ============================================================
// src/components/dashboard/BookingHistoryCard.jsx
//
// Append-only feed of recent booking events for the dashboard
// sidebar. Four event types from booking_events, each naming the
// actor who made/amended the booking. Staff and the WhatsApp AI lead
// the line ("Leam booked in …", "Smarter Dog AI booked in …");
// customers stay owner-led:
//
//   created     — "Leam booked in Alfie (Yorkshire Terrier) with
//                  Catherine Green for a Full Groom at Mon 1 Jun at 9:00am"
//   rescheduled — "Leam moved Alfie's Full Groom (Catherine Green)
//                  from Mon 1 Jun at 9:00am to Wed 3 Jun at 10:30am"
//   cancelled   — "Catherine Green cancelled Alfie's Full Groom
//                  for Mon 1 Jun at 9:00am"
//   reconfirmed — "Catherine Green reconfirmed the Full Groom for
//                  Alfie (Yorkshire Terrier)"
//
// Subscribes to realtime so new bookings, reschedules,
// cancellations, and reconfirmations appear instantly.
// ============================================================

import { useMemo } from "react";
import { useBookingEvents } from "../../supabase/hooks/useBookingEvents";
import { eventSentence, EVENT_TONE, formatRelative } from "../../lib/bookingEventFormat.js";
import { History } from "lucide-react";

export function BookingHistoryCard({ limit = 10 } = {}) {
  const { events, loading, error, refresh } = useBookingEvents({ limit });

  // Track "new" events (e.g., occurred in the last hour)
  const newCount = useMemo(() => {
    const oneHourAgo = Date.now() - 60 * 60 * 1000;
    return events.filter(
      (e) => new Date(e.occurred_at).getTime() > oneHourAgo
    ).length;
  }, [events]);

  return (
    <section aria-label="Recent booking activity">
      <SidebarCard title="Booking activity" icon={History}>
        <div className="px-3 pb-3">
          {error && (
            <div role="alert" className="text-caption text-red-700 bg-red-50 border border-red-200 rounded-lg p-2 mt-2">
              Couldn&apos;t load activity — give it another go.
              <button type="button" onClick={refresh} className="ml-2 underline font-semibold cursor-pointer bg-transparent border-none">
                Retry
              </button>
            </div>
          )}

          <div className="animate-pop-in">
            <p className="mb-2 text-xs text-ink-muted">{newCount} new in the last hour</p>
            {loading && events.length === 0 && (
              <p className="text-xs text-slate-500 italic" role="status">Loading…</p>
            )}

            {!loading && events.length === 0 && !error && (
              <p className="text-xs text-slate-500 italic">
                Nothing booked yet.
              </p>
            )}

            <ul className="flex flex-col gap-2 max-h-64 overflow-y-auto pr-1">
              {events.map((e) => {
                const tone = EVENT_TONE[e.event_type] ?? EVENT_TONE.created;
                return (
                  <li key={e.id} className="flex gap-2 text-xs leading-snug">
                    <span
                      aria-hidden="true"
                      className={`mt-1 shrink-0 w-1.5 h-1.5 rounded-full ${tone.dot}`}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-slate-700">{eventSentence(e)}</p>
                      <p className={`text-micro mt-0.5 ${tone.pill}`}>
                        <span className="font-semibold uppercase tracking-wide">{tone.label}</span>
                        <span className="text-slate-400 font-normal"> · {formatRelative(e.occurred_at)}</span>
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </SidebarCard>
    </section>
  );
}
