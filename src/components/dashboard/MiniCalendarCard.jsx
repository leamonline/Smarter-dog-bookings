import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { toDateStr } from "../../supabase/transforms";
import { getDefaultOpenForDate } from "../../engine/utils";
import { useMonthBookings } from "../../supabase/hooks/useMonthBookings";
import { useMonthDaySettings } from "../../supabase/hooks/useMonthDaySettings";
import { DAY_CAPACITY } from "../../engine/utilisation";
import { dayCircleStyle, startOfDay, WaitlistCountBadge } from "../layout/DayTab.jsx";
import { useWaitlistCountsByDate } from "../../supabase/hooks/useWaitlistUpcoming";
import { IconButton, Select } from "../ui";

export function MiniCalendarCard({ currentDateObj, onSelectDate, bare = false }) {
  const todayStr = toDateStr(new Date());
  const selectedStr = toDateStr(currentDateObj);

  const [viewYear, setViewYear] = useState(currentDateObj.getFullYear());
  const [viewMonth, setViewMonth] = useState(currentDateObj.getMonth());

  useEffect(() => {
    setViewYear(currentDateObj.getFullYear());
    setViewMonth(currentDateObj.getMonth());
  }, [currentDateObj]);

  const { monthBookingsByDate, monthBookingsLoading } = useMonthBookings(viewYear, viewMonth);
  const { monthDayOpenState, monthDaySettingsLoading } = useMonthDaySettings(viewYear, viewMonth);
  // While the month's data is still loading, suppress the colour/dot
  // calculation so the grid doesn't claim "all days empty, all green"
  // before the bookings arrive.
  const monthLoading = monthBookingsLoading || monthDaySettingsLoading;
  const waitlistCounts = useWaitlistCountsByDate();

  // Keep adjacent years within reach even at the December/January boundary.
  const monthOptions = useMemo(() => {
    const formatter = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric" });
    return Array.from({ length: 36 }, (_, index) => {
      const date = new Date(viewYear - 1, index, 1);
      return { value: date.getFullYear() * 12 + date.getMonth(), label: formatter.format(date) };
    });
  }, [viewYear]);

  const displayedMonth = monthOptions[12 + viewMonth];

  const weeks = useMemo(() => {
    const first = new Date(viewYear, viewMonth, 1);
    const last = new Date(viewYear, viewMonth + 1, 0);
    const startDay = first.getDay() === 0 ? 6 : first.getDay() - 1;
    const rows = [];
    let week = new Array(startDay).fill(null);
    for (let d = 1; d <= last.getDate(); d++) {
      week.push(new Date(viewYear, viewMonth, d));
      if (week.length === 7) { rows.push(week); week = []; }
    }
    if (week.length > 0) {
      while (week.length < 7) week.push(null);
      rows.push(week);
    }
    return rows;
  }, [viewYear, viewMonth]);

  const goMonth = (offset) => {
    const d = new Date(viewYear, viewMonth + offset, 1);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
  };

  return (
    <section
      aria-label="Monthly calendar"
      className={
        bare
          ? "overflow-hidden"
          : "bg-white rounded-card border border-slate-200/70 overflow-hidden"
      }
    >
      <header className="flex items-center gap-1 px-2 py-2 border-b border-slate-100">
        <IconButton label="Previous month" onClick={() => goMonth(-1)}>
          <ChevronLeft size={16} strokeWidth={2.5} />
        </IconButton>
        <Select
          aria-label="Jump to month"
          className="min-w-0 flex-1 min-h-11 px-1! text-center"
          value={displayedMonth.value}
          onChange={(event) => goMonth(Number(event.target.value) - displayedMonth.value)}
        >
          {monthOptions.map(({ value, label }) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </Select>
        <span aria-live="polite" className="sr-only">{displayedMonth.label}</span>
        <IconButton label="Next month" onClick={() => goMonth(1)}>
          <ChevronRight size={16} strokeWidth={2.5} />
        </IconButton>
      </header>

      <div className="p-3">
        <div className="grid grid-cols-7 gap-1 mb-1">
          {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d, i) => (
            <div key={i} className="text-center text-micro font-bold text-ink-muted">{d}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {weeks.flat().map((date, i) => {
            if (!date) return <div key={`e-${i}`} />;
            const dateStr = toDateStr(date);
            // While loading we don't know if the day is open/closed or
            // how many dogs are booked, so use neutral defaults to
            // avoid claiming "available" on every date.
            const isOpen = monthLoading
              ? true
              : (monthDayOpenState[dateStr] ?? getDefaultOpenForDate(date));
            const count = monthLoading ? 0 : (monthBookingsByDate[dateStr] || []).length;
            const isToday = dateStr === todayStr;
            const isSelected = dateStr === selectedStr;
            const isFull = isOpen && count >= DAY_CAPACITY;
            const isPast = startOfDay(date) < startOfDay(new Date());
            const waiting = isPast ? 0 : waitlistCounts[dateStr] ?? 0;

            const ariaLabel = `${date.toLocaleDateString("en-GB", {
              weekday: "long",
              day: "numeric",
              month: "long",
            })}${
              monthLoading
                ? ", loading"
                : !isOpen
                  ? ", closed"
                  : isFull
                    ? `, fully booked, ${count} bookings`
                    : count > 0
                      ? `, ${count} ${count === 1 ? "booking" : "bookings"}, availability`
                      : ", availability"
            }${waiting > 0 ? `, ${waiting} on the waitlist` : ""}`;

            // Match the week-strip dots: the date sits in a circle whose
            // colour answers "can I book this day?" — closed → muted grey,
            // open → green, full → charcoal. Selected wins (brand blue with a
            // ring, flyer visual language decision 5); today keeps a yellow ring.
            const circleStyle = isSelected
              ? "bg-brand-cyan text-white ring-2 ring-brand-cyan ring-offset-1"
              : dayCircleStyle({ isPast, dogCount: monthLoading ? null : count, isOpen });

            return (
              <button
                key={dateStr}
                onClick={() => onSelectDate(date)}
                aria-label={ariaLabel}
                aria-pressed={isSelected}
                aria-current={isToday ? "date" : undefined}
                className="w-full aspect-square min-h-[40px] flex items-center justify-center rounded-full border-none cursor-pointer bg-transparent transition-all hover:bg-slate-50"
              >
                <span
                  className={`relative w-8 h-8 rounded-full flex items-center justify-center text-xs font-black font-display leading-none transition-all ${circleStyle} ${
                    isToday && !isSelected ? "ring-2 ring-brand-yellow ring-offset-1" : ""
                  }`}
                >
                  {date.getDate()}
                  <WaitlistCountBadge count={waiting} />
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-micro font-semibold text-ink-muted">
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full ring-2 ring-brand-yellow inline-block" />
            Today
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-brand-cyan inline-block" />
            Selected
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
            Open
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-brand-ink inline-block" />
            Full
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-200 inline-block" />
            Closed
          </span>
          {Object.keys(waitlistCounts).length > 0 && (
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-brand-mustard inline-block" />
              Waitlist
            </span>
          )}
        </div>

      </div>
    </section>
  );
}
