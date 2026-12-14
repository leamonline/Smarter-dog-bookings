import { X, Plus, Minus, DoorOpen, DoorClosed, Printer, Clock, ShieldAlert } from "lucide-react";
import { DrawerShell } from "../shared/DrawerShell";
import { Button, IconButton } from "../ui";

const TITLE_ID = "day-settings-title";

function formatDisplay(slot) {
  if (!slot) return "";
  const [h, m] = slot.split(":");
  const hour = parseInt(h, 10);
  return `${hour}:${m}`;
}

export function DaySettingsDrawer({
  open,
  onClose,
  currentDateObj,
  isOpen,
  extraSlots = [],
  bookingCount,
  onAddSlot,
  onRemoveSlot,
  onToggleDayOpen,
  onPrintDaySheet,
  onCloseTimes,
  onOpenEmergencyRebooking,
}) {
  if (!open) return null;

  const dayLabel = currentDateObj?.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  const lastSlot = extraSlots[extraSlots.length - 1];

  // DrawerShell (built on AccessibleModal) owns the behaviour — focus trap,
  // Escape, reference-counted scroll-lock, portal, role/aria-modal, backdrop
  // click — so this component only renders the panel's header + body.
  return (
    <DrawerShell
      side="right"
      onClose={() => onClose?.()}
      titleId={TITLE_ID}
      widthClass="max-w-sm"
    >
        <header className="flex items-center justify-between gap-3 px-5 py-4 border-b border-slate-100 bg-[var(--color-brand-paper)] shrink-0">
          <div>
            <div className="text-label text-ink-muted">
              Day settings
            </div>
            <h2
              id={TITLE_ID}
              className="text-base font-bold text-brand-ink font-display leading-tight"
            >
              {dayLabel}
            </h2>
          </div>
          <IconButton label="Close" onClick={() => onClose?.()}>
            <X size={18} strokeWidth={2.2} aria-hidden="true" />
          </IconButton>
        </header>

        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-5 flex flex-col gap-5">
          {/* Open/close */}
          <section>
            <h3 className="text-label text-ink-muted mb-2">
              Status
            </h3>
            <button
              type="button"
              onClick={onToggleDayOpen}
              className="w-full flex items-center gap-3 p-3 rounded-tile border border-slate-200 hover:border-brand-yellow/60 cursor-pointer transition-colors bg-white font-[inherit] text-left"
            >
              <span className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                isOpen ? "bg-emerald-100 text-emerald-700" : "bg-brand-coral-light text-brand-coral"
              }`}>
                {isOpen ? (
                  <DoorClosed size={16} strokeWidth={2.2} />
                ) : (
                  <DoorOpen size={16} strokeWidth={2.2} />
                )}
              </span>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-bold text-brand-ink">
                  {isOpen ? "Close this day" : "Open this day"}
                </div>
                <div className="text-caption text-slate-500">
                  {isOpen
                    ? bookingCount > 0
                      ? `${bookingCount} ${bookingCount === 1 ? "booking" : "bookings"} would need rearranging`
                      : "Mark the salon as closed"
                    : "Mark the salon as open for bookings"}
                </div>
              </div>
            </button>

            {/* Only meaningful on an open day — a closed day has no times to
                close. Whole-day closing stays with the control above. */}
            {isOpen && onCloseTimes && (
              <button
                type="button"
                onClick={onCloseTimes}
                className="w-full mt-2 flex items-center gap-3 p-3 rounded-tile border border-slate-200 hover:border-brand-coral/60 cursor-pointer transition-colors bg-white font-[inherit] text-left"
              >
                <span className="w-9 h-9 rounded-full bg-brand-coral-light text-brand-coral flex items-center justify-center shrink-0">
                  <Clock size={16} strokeWidth={2.2} />
                </span>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-bold text-brand-ink">
                    Close part of the day
                  </div>
                  <div className="text-caption text-slate-500">
                    A late start or early finish, in half-hour steps
                  </div>
                </div>
              </button>
            )}

            {onOpenEmergencyRebooking && (
              <div className="mt-2">
                <Button
                  variant="ghost"
                  fullWidth
                  iconLeft={<ShieldAlert size={15} className="text-brand-coral" aria-hidden="true" />}
                  onClick={onOpenEmergencyRebooking}
                >
                  Emergency rebooking
                </Button>
              </div>
            )}
          </section>

          {/* Timeslots */}
          <section>
            <h3 className="text-label text-ink-muted mb-2">
              Timeslots
            </h3>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={onAddSlot}
                className="w-full flex items-center gap-3 p-3 rounded-tile border border-slate-200 hover:border-brand-yellow/60 cursor-pointer transition-colors bg-white font-[inherit] text-left"
              >
                <span className="w-9 h-9 rounded-full bg-brand-yellow/15 text-brand-ink flex items-center justify-center shrink-0">
                  <Plus size={16} strokeWidth={2.5} />
                </span>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-bold text-brand-ink">Add an extra slot</div>
                  <div className="text-caption text-slate-500">Add 30 minutes to the end of the day</div>
                </div>
              </button>

              {lastSlot && (
                <button
                  type="button"
                  onClick={onRemoveSlot}
                  className="w-full flex items-center gap-3 p-3 rounded-tile border border-slate-200 hover:border-brand-coral/60 cursor-pointer transition-colors bg-white font-[inherit] text-left"
                >
                  <span className="w-9 h-9 rounded-full bg-brand-coral-light text-brand-coral flex items-center justify-center shrink-0">
                    <Minus size={16} strokeWidth={2.5} />
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-bold text-brand-coral">
                      Remove {formatDisplay(lastSlot)} slot
                    </div>
                    <div className="text-caption text-slate-500">Drop the last extra slot</div>
                  </div>
                </button>
              )}
            </div>
          </section>

          {/* Print */}
          <section>
            <h3 className="text-label text-ink-muted mb-2">
              Print
            </h3>
            <button
              type="button"
              onClick={onPrintDaySheet}
              className="w-full flex items-center gap-3 p-3 rounded-tile border border-slate-200 hover:border-brand-yellow/60 cursor-pointer transition-colors bg-white font-[inherit] text-left"
            >
              <span className="w-9 h-9 rounded-full bg-brand-ink/5 text-brand-ink flex items-center justify-center shrink-0">
                <Printer size={16} strokeWidth={2.2} />
              </span>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-bold text-brand-ink">Print day sheet</div>
                <div className="text-caption text-slate-500">Today's schedule for the salon</div>
              </div>
            </button>
          </section>
        </div>
    </DrawerShell>
  );
}
