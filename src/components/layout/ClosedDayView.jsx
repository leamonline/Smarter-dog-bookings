import { Button } from "../ui/index.js";
import { BookingCardNew } from "../booking/BookingCardNew.jsx";
import { RearrangeFrame } from "../booking/RearrangeFrame.jsx";
import { STATUS_TONES } from "../../constants/statusPalette";
import { needsRearranging, rearrangeSummary } from "../../engine/closedDay";

const RED = STATUS_TONES.noShow;

function formatLong(dateObj) {
  return dateObj.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
}

// A closed day. When nothing is booked it says so. When bookings were already
// in the diary they are still listed, in red and flagged, because closing a day
// never moves them: the customers are still expecting to come in, and the
// rearrangement to-dos are only a list. Staff open each card to reschedule it.
export function ClosedDayView({ onOpen, bookings = [], dateObj = null }) {
  // Without a date it is today's view, which is what this screen used to be.
  const when = dateObj ? formatLong(dateObj) : "today";
  const sorted = [...(bookings || [])].sort((a, b) =>
    String(a.slot || "").localeCompare(String(b.slot || "")),
  );
  const toRearrange = sorted.filter((booking) => needsRearranging(booking, false));

  return (
    <div
      className="bg-sd-cloud-tint rounded-b-tile border border-slate-200 border-t-0 lg:min-h-0 lg:overflow-y-auto"
      role="region"
      aria-label="Closed day appointments"
      tabIndex={0}
    >
      {sorted.length > 0 ? (
        <div className="flex flex-col gap-3 p-3 md:p-4">
          {toRearrange.length > 0 ? (
            <div
              role="status"
              data-testid="closed-day-rearrange-banner"
              className="rounded-tile border-2 px-4 py-3 text-body font-bold"
              style={{ borderColor: RED.edge, backgroundColor: RED.tint, color: RED.ink }}
            >
              Closed — {rearrangeSummary(toRearrange.length)}
            </div>
          ) : (
            // Only finished or cancelled bookings are left. Still say the day is
            // closed, or one plain card looks like an ordinary open day.
            <div
              role="status"
              data-testid="closed-day-nothing-to-rearrange"
              className="rounded-tile border border-slate-200 bg-white px-4 py-3 text-body font-semibold text-slate-700"
            >
              Closed — nothing left to rearrange
            </div>
          )}
          {sorted.map((booking) =>
            needsRearranging(booking, false) ? (
              <RearrangeFrame key={booking.id}>
                <BookingCardNew booking={booking} />
              </RearrangeFrame>
            ) : (
              <BookingCardNew key={booking.id} booking={booking} />
            ),
          )}
        </div>
      ) : (
        <div className="py-12 px-4 text-center">
          <svg className="w-10 h-10 mx-auto mb-3 text-slate-300" viewBox="0 0 24 24" fill="currentColor"><ellipse cx="8" cy="6" rx="2.5" ry="3" /><ellipse cx="16" cy="6" rx="2.5" ry="3" /><ellipse cx="4.5" cy="12" rx="2" ry="2.5" /><ellipse cx="19.5" cy="12" rx="2" ry="2.5" /><ellipse cx="12" cy="16.5" rx="5" ry="4" /></svg>
          <div className="text-base font-semibold text-slate-800 mb-1">
            {dateObj ? `Closed on ${when}` : "Closed today"}
          </div>
          <div className="text-body text-ink-muted leading-relaxed mb-4">
            Nothing scheduled for {when}.
          </div>
        </div>
      )}
      <div className={`flex justify-center px-4 ${sorted.length > 0 ? "pb-4" : "pb-12"}`}>
        <Button variant="primary" onClick={onOpen}>
          Reopen the day
        </Button>
      </div>
    </div>
  );
}
