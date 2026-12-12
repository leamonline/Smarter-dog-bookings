import { useState, useRef } from "react";
import { BOOKING_STATUS, BOOKING_STATUSES, getStatusDisplay } from "../../../constants/index";
import { Button } from "../../ui/Button.jsx";
import { useToast } from "../../../contexts/ToastContext.jsx";

export function BookingStatusBar({ booking, currentDateStr, onUpdate, onRebook }) {
  const toast = useToast();
  const currentStatus = booking.status || BOOKING_STATUS.BOOKED;
  // A visually-hidden live region so screen-reader users hear the status
  // change land — the radiogroup's aria-checked moving isn't announced on
  // its own when the change is triggered programmatically (#299).
  const [announcement, setAnnouncement] = useState("");
  const [savingStatus, setSavingStatus] = useState(null);
  const currentIndex = BOOKING_STATUSES.findIndex((status) => status.id === currentStatus);
  const nextStatusId = currentIndex >= 0 && currentIndex < BOOKING_STATUSES.length - 1
    ? BOOKING_STATUSES[currentIndex + 1].id
    : null;

  // Roving-tabindex keyboard nav. Arrows move FOCUS between steps but don't
  // commit — committing fires a server update + toast, so we never want that
  // on a stray arrow press. Enter/Space on the focused step commits via the
  // button's native onClick.
  const radioRefs = useRef([]);
  const handleKeyNav = (e) => {
    const navKeys = ["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp", "Home", "End"];
    if (!navKeys.includes(e.key)) return;
    e.preventDefault();
    const count = BOOKING_STATUSES.length;
    let idx = radioRefs.current.findIndex((el) => el === document.activeElement);
    if (idx < 0) idx = BOOKING_STATUSES.findIndex((s) => s.id === currentStatus);
    if (idx < 0) idx = 0;
    let next = idx;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (idx + 1) % count;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (idx - 1 + count) % count;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = count - 1;
    radioRefs.current[next]?.focus();
  };

  return (
    <div className="mb-4">
      <div className="sr-only" role="status" aria-live="polite">
        {announcement}
      </div>
      <div
        role="radiogroup"
        aria-label="Booking status"
        className="grid grid-cols-5 gap-1"
        onKeyDown={handleKeyNav}
      >
        {BOOKING_STATUSES.map((status, idx) => {
          const isActive = currentStatus === status.id;
          const isNext = status.id === nextStatusId;
          // Active step takes this status's ink as its fill and its tint as
          // the text: the same pair as the card pill, inverted, so it reads as
          // selected and always clears WCAG AA. (White on the mid-tone it used
          // before did not, for blue Reconfirmed among others.)
          const accent = getStatusDisplay(status.id);

          return (
            <button
              key={status.id}
              ref={(el) => (radioRefs.current[idx] = el)}
              type="button"
              role="radio"
              aria-checked={isActive}
              aria-busy={savingStatus === status.id}
              data-next={isNext ? "true" : undefined}
              disabled={savingStatus !== null}
              tabIndex={isActive ? 0 : -1}
              aria-label={`Set status to ${status.label}`}
              onClick={async () => {
                if (isActive || savingStatus !== null) return;
                // Capture the pre-change status so the undo callback
                // reverts to the right value even if `currentStatus`
                // changes between toast trigger and undo click.
                const previousStatus = currentStatus;
                setSavingStatus(status.id);
                try {
                  const result = await onUpdate(
                    { ...booking, status: status.id },
                    currentDateStr,
                    currentDateStr,
                  );
                  // updateBooking returns null on failure (server check or
                  // RLS error); the global error banner already surfaces the
                  // message, so suppress the success toast in that case.
                  if (result === null) return;
                  setAnnouncement(`All set — status updated to ${status.label}`);
                  const variant = status.id === BOOKING_STATUS.ARRIVED || status.id === BOOKING_STATUS.READY_FOR_COLLECTION ? "success" : "info";
                  toast.show(
                    `${status.label} — saved`,
                    variant,
                    () => onUpdate(
                      { ...booking, status: previousStatus },
                      currentDateStr,
                      currentDateStr,
                    ),
                  );
                } catch {
                  toast.show("Couldn't update status — try again", "error");
                } finally {
                  setSavingStatus(null);
                }
              }}
              className={`min-h-[44px] inline-flex items-center justify-center py-2 px-0.5 md:px-1 rounded-full text-[10px] md:text-caption font-bold text-center leading-tight whitespace-nowrap border-none cursor-pointer font-inherit transition-colors duration-150 ${
                isActive ? "" : "bg-slate-100 text-slate-600 hover:text-slate-700 hover:bg-slate-200"
              } ${isNext && !isActive ? "ring-1 ring-inset ring-slate-400" : ""}`}
              style={
                isActive
                  ? { background: accent.solid, color: accent.onSolid }
                  : undefined
              }
            >
              {status.label}
            </button>
          );
        })}
      </div>
      {onRebook && booking._dogId && (
        <Button variant="ghost" fullWidth className="mt-3" disabled={!!savingStatus} onClick={onRebook}>
          Book again for {booking.dogName}
        </Button>
      )}
    </div>
  );
}
