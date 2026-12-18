import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight, Clock3 } from "lucide-react";
import { DAY_CAPACITY } from "../../../engine/utilisation";
import { Button } from "../../ui/Button.jsx";
import { IconButton } from "../../ui/IconButton.jsx";
import { PageHeader } from "../../ui/PageHeader.jsx";
import { ScribbleUnderline } from "../../ui/ScribbleUnderline.jsx";
export function TodayHeader({
  dateLabel,
  /** Phones only: the same date with a short weekday, e.g. "Wed 18 November". */
  dateLabelShort = dateLabel,
  /** The narrowest phones (below 360px): short weekday and month, e.g. "Wed 18 Nov". */
  dateLabelNarrow = dateLabelShort,
  dogsBooked,
  capacityTotal = DAY_CAPACITY,
  isDayOpen,
  isToday = false,
  nextOnlineSlot = null,
  onOpenDatePicker,
  /** Step one calendar day back. Omitted, the arrows are not drawn. */
  onPreviousDay,
  /** Step one calendar day forward. */
  onNextDay,
  /** Jump to the real today; offered only while browsing another date. */
  onToday,
  onManageAvailability,
}) {
  // A closed day refuses every customer booking at the database
  // (validate_booking_calendar raises calendar_closed before it ever looks at
  // same-day slots), so closed wins over a flagged slot: "Next online 10:00"
  // on a closed day would be a promise the gate does not keep.
  const availabilityLabel = !isDayOpen
    ? "Online booking closed"
    : nextOnlineSlot
      ? `Next online ${nextOnlineSlot}`
      : isToday ? "No online slots today" : "No online slots on this day";
  const hasDayArrows = Boolean(onPreviousDay && onNextDay);
  const overCap = dogsBooked > capacityTotal;

  return (
    <PageHeader title="Today" className="today-heading !mb-2 !min-h-0 !gap-1.5 !py-2 sm:!mb-4 sm:!py-3">
      <div className="grid w-full gap-1.5">
        {/* On phones the date and Availability share one line (audit N-06), so the
            dog stack starts higher. The calendar icon steps aside there (the
            chevron still marks the date as a picker) and the date truncates
            only as a last resort. With the day arrows beside it, phones use the
            short date ("Sat 14 Nov") so all four controls still fit one line,
            a short weekday from 640px ("Sat 14 November") and the full date
            from 768px; below 400px Availability drops its clock icon, and on
            the narrowest phones (under 360px) the date steps down a size and
            drops its chevron, since the arrows already mark it as a control. */}
        <div className="flex min-w-0 flex-nowrap items-center gap-x-2 gap-y-1.5 sm:flex-wrap sm:gap-x-3">
          <div className="mr-auto flex min-w-0 items-center">
            {hasDayArrows ? (
              <IconButton
                label="Previous day"
                onClick={onPreviousDay}
                className="-ml-2 text-brand-ink sm:-ml-1"
              >
                <ChevronLeft size={18} aria-hidden="true" />
              </IconButton>
            ) : null}
            <button
              type="button"
              data-testid="daily-brief-date"
              onClick={onOpenDatePicker}
              aria-label={`${dateLabel} — choose a different date`}
              className={`inline-flex min-h-11 min-w-0 items-center gap-2 rounded-control px-1 text-left outline-none transition-colors hover:bg-brand-ink/[0.04] focus-visible:ring-2 focus-visible:ring-brand-ink focus-visible:ring-offset-2 ${hasDayArrows ? "max-sm:gap-1" : "-ml-1"}`}
            >
              <CalendarDays size={18} aria-hidden="true" className="hidden shrink-0 text-brand-ink/45 sm:block" />
              {/* The yellow swash under the page title (flyer visual language,
                  decision 8). It sits on this wrapper, not the title, because
                  the title truncates and would clip it. */}
              <span className="relative inline-flex min-w-0">
              <strong className={`min-w-0 truncate font-display text-lg font-bold leading-none tracking-[-0.02em] text-brand-ink sm:text-2xl ${hasDayArrows ? "max-[359px]:text-base" : ""}`}>
                {hasDayArrows ? (
                  <>
                    <span className="sm:hidden">{dateLabelNarrow}</span>
                    <span className="hidden sm:inline md:hidden">{dateLabelShort}</span>
                    <span className="hidden md:inline">{dateLabel}</span>
                  </>
                ) : (
                  <>
                    <span className="min-[360px]:hidden">{dateLabelNarrow}</span>
                    <span className="hidden min-[360px]:inline sm:hidden">{dateLabelShort}</span>
                    <span className="hidden sm:inline">{dateLabel}</span>
                  </>
                )}
              </strong>
              <ScribbleUnderline />
              </span>
              <ChevronDown size={15} aria-hidden="true" className={`shrink-0 text-brand-ink/45 ${hasDayArrows ? "max-[359px]:hidden" : ""}`} />
            </button>
            {hasDayArrows ? (
              <IconButton label="Next day" onClick={onNextDay} className="text-brand-ink">
                <ChevronRight size={18} aria-hidden="true" />
              </IconButton>
            ) : null}
          </div>
          <Button variant="quiet" onClick={onManageAvailability}
            aria-label={`Manage availability — ${availabilityLabel}`}
            className="min-h-11 shrink-0 max-sm:!gap-1.5 max-sm:!px-2"
            iconLeft={<Clock3 size={15} aria-hidden="true" className={hasDayArrows ? "max-[399px]:hidden" : undefined} />}>
            <span className="min-[460px]:hidden">Availability</span>
            <span className="hidden min-[460px]:inline">Manage availability</span>
          </Button>
        </div>

        <div role="region" aria-label="Day status"
          className="flex min-w-0 items-center gap-x-2 gap-y-1 text-caption text-ink-muted max-[359px]:flex-wrap sm:gap-x-3">
          <span className={`shrink-0 whitespace-nowrap font-semibold ${isDayOpen ? "text-emerald-700" : "text-ink-muted"}`}>
            {isDayOpen ? "Salon open" : "Salon closed"}
          </span>
          {isDayOpen ? (
            <>
              <span aria-hidden="true">·</span>
              <span className="min-w-0">{availabilityLabel}</span>
            </>
          ) : null}
          {overCap ? (
            <span className="font-bold text-brand-coral-text">
              <span className="tabular-nums">{dogsBooked}/{capacityTotal}</span> over the daily cap
            </span>
          ) : null}
          {!isToday && onToday ? (
            <Button variant="quiet" size="sm" onClick={onToday} className="ml-auto min-h-11 shrink-0 px-1! text-ink sm:px-3!">
              Back to today
            </Button>
          ) : null}
        </div>
      </div>

    </PageHeader>
  );
}
