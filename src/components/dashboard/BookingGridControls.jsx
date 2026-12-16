import { Button } from "../ui";
import { CalendarDays, Settings as SettingsIcon, BellRing, Clock3, ListChecks, MessageSquare, ShieldAlert } from "lucide-react";
import { capacityRatio, utilisationColor } from "../../engine/utilisation";

export function BookingGridControls({
  bookingCount = 0,
  isOpen = true,
  onOpenDaySettings,
  onOpenOverview,
  onJumpToNow,
  reminderCount = 0,
  waitlistCount = 0,
  todoCount = 0,
  onOpenReminders,
  onOpenWaitlist,
  onOpenTodos,
  onMessageDay,
  onOpenEmergencyRebooking,
}) {
  // Wordless capacity signal: a slim colour-coded bar + count/cap number.
  // Over-capacity reads as a full rose bar and a number past the cap (e.g.
  // 15/14) — never the word "OVER".
  const cap = capacityRatio(bookingCount, isOpen);
  const barPct = Math.min(100, Math.round(cap.ratio * 100));
  const barColor = utilisationColor(barPct, cap.over);
  const hasCap = isOpen && cap.cap > 0;

  // Open / fully-booked / closed status, shown as a coloured pill.
  const dayStatus = !isOpen
    ? "closed"
    : cap.over || (cap.cap > 0 && cap.count >= cap.cap)
      ? "full"
      : "open";
  const STATUS = {
    closed: { label: "Closed", cls: "bg-brand-coral-light text-brand-coral" },
    full: { label: "Full", cls: "bg-sky-50 text-sky-700" },
    open: { label: "Open", cls: "bg-emerald-50 text-emerald-700" },
  };

  // Workflow notifications — only the categories with something pending get a
  // colourful badge. Desktop (lg+) has the full RightWorkflowSidebar, so these
  // are mobile/tablet only (lg:hidden) to avoid doubling up.
  const notifications = [
    { id: "reminders", count: reminderCount, onOpen: onOpenReminders, Icon: BellRing, cls: "bg-feedback-warning-tint text-feedback-warning-ink hover:bg-feedback-warning-tint", one: "reminder to send", many: "reminders to send" },
    { id: "waitlist", count: waitlistCount, onOpen: onOpenWaitlist, Icon: Clock3, cls: "bg-sky-50 text-sky-700 hover:bg-sky-100", one: "on the waitlist", many: "on the waitlist" },
    { id: "tasks", count: todoCount, onOpen: onOpenTodos, Icon: ListChecks, cls: "bg-rose-50 text-rose-700 hover:bg-rose-100", one: "open task", many: "open tasks" },
  ].filter((n) => n.count > 0 && n.onOpen);

  return (
    <div role="region" aria-label="Capacity summary" className="diary-controls flex flex-wrap items-center gap-1.5 max-[360px]:gap-0 sm:gap-2 bg-white rounded-card border border-gray-100 shadow-card-resting p-2 sm:p-2.5">
      <span
        className={`inline-flex items-center justify-center min-w-14 max-[360px]:min-w-12 max-[360px]:px-1 sm:min-w-16 md:min-w-20 h-8 px-2 sm:px-3 rounded-full text-body font-bold ${STATUS[dayStatus].cls}`}
      >
        {STATUS[dayStatus].label}
      </span>

      {isOpen && hasCap && (
        <span
          role="img"
          aria-label={cap.over ? `Over capacity (${cap.count}/${cap.cap})` : `${cap.count} of ${cap.cap} places booked`}
          title={cap.over ? `Over capacity (${cap.count}/${cap.cap})` : `${cap.count} of ${cap.cap} places booked`}
          className="inline-flex items-center gap-1.5"
        >
          <span className="hidden min-[480px]:block relative w-16 sm:w-24 h-2 rounded-full bg-slate-100 overflow-hidden">
            <span
              className={`absolute inset-y-0 left-0 rounded-full ${barColor}`}
              style={{ width: `${barPct}%` }}
            />
          </span>
          <span className={`font-display text-[15px] font-bold tabular-nums ${cap.over ? "text-rose-600" : "text-slate-600"}`}>
            {cap.count}/{cap.cap}
          </span>
        </span>
      )}

      {onOpenOverview && (
        <Button
          variant="quiet"
          size="sm"
          aria-label="Week overview"
          aria-haspopup="dialog"
          onClick={onOpenOverview}
          className="min-h-11 px-1! gap-1! text-brand-teal-text!"
        >
          <CalendarDays className="min-[360px]:hidden" size={16} aria-hidden="true" />
          <span className={onJumpToNow ? "max-[360px]:hidden max-[480px]:w-14 max-[480px]:whitespace-normal" : "max-[360px]:hidden max-[375px]:w-14 max-[375px]:whitespace-normal"}>
            Week overview
          </span>
        </Button>
      )}

      <div className="hidden sm:block sm:flex-1" />
      {onJumpToNow && (
        <Button
          variant="quiet"
          size="sm"
          aria-label="Jump to now"
          onClick={onJumpToNow}
          className="min-h-11 px-1!"
        >
          <span className="min-[480px]:hidden">Now</span>
          <span className="hidden min-[480px]:inline">Jump to now</span>
        </Button>
      )}

      {/* Button cluster: one flex item on phones (ml-auto, wraps as a
          unit instead of buttons dropping off one by one); dissolves
          into the single row from sm up. */}
      <div className="ml-auto flex flex-wrap items-center gap-1.5 max-[360px]:gap-0 sm:contents">
        {notifications.map(({ id, count, onOpen, Icon, cls, one, many }) => (
          <button
            key={id}
            type="button"
            onClick={onOpen}
            aria-label={`${count} ${count === 1 ? one : many}`}
            title={`${count} ${count === 1 ? one : many}`}
            className={`diary-alert xl:hidden inline-flex items-center justify-center gap-1 min-h-[40px] px-2.5 rounded-full text-xs font-bold border-none cursor-pointer font-[inherit] transition-colors ${cls}`}
          >
            <Icon size={14} strokeWidth={2.4} aria-hidden="true" />
            {count > 99 ? "99+" : count}
          </button>
        ))}

        {onOpenEmergencyRebooking && (
          <Button
            variant="quiet"
            size="sm"
            aria-label="Emergency rebooking"
            iconLeft={<ShieldAlert size={14} aria-hidden="true" />}
            onClick={onOpenEmergencyRebooking}
            className="min-h-10 text-brand-coral!"
          >
            <span className="hidden md:inline">Emergency rebooking</span>
          </Button>
        )}

        {onMessageDay && bookingCount > 0 && (
          <button
            type="button"
            onClick={onMessageDay}
            aria-label="Message day — message this day's customers"
            title="Send every booked customer a message about this day"
            className="inline-flex items-center justify-center gap-1.5 min-h-[40px] pointer-coarse:min-h-11 max-sm:min-w-[40px] pointer-coarse:max-sm:min-w-11 py-1.5 px-2.5 sm:px-3 rounded-full text-xs font-semibold text-slate-600 bg-white border border-slate-200 cursor-pointer font-[inherit] transition-colors hover:border-brand-yellow/60 hover:text-brand-ink"
          >
            <MessageSquare size={13} strokeWidth={2.2} aria-hidden="true" />
            <span className="hidden sm:inline">Message day</span>
          </button>
        )}

        <button
          type="button"
          onClick={onOpenDaySettings}
          aria-label="Day settings"
          className="inline-flex items-center justify-center gap-1.5 min-h-[40px] pointer-coarse:min-h-11 max-sm:min-w-[40px] pointer-coarse:max-sm:min-w-11 py-1.5 px-2.5 sm:px-3 rounded-full text-xs font-semibold text-slate-600 bg-white border border-slate-200 cursor-pointer font-[inherit] transition-colors hover:border-brand-yellow/60 hover:text-brand-ink"
        >
          <SettingsIcon size={13} strokeWidth={2.2} aria-hidden="true" />
          <span className="hidden sm:inline">Day settings</span>
        </button>
      </div>
    </div>
  );
}
