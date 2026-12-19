// src/components/layout/DayTab.jsx

import { DAY_CAPACITY } from "../../engine/utilisation";

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// Status-first colour scheme for the date circle. The colour answers
// one question — "can I book this day?" — rather than encoding busyness
// on a gradient:
//   - closed       → muted grey (not bookable; calm, not alarming)
//   - open + space → green   (lighter when wide open, solid as it fills)
//   - open + full  → blue    (at/over DAY_CAPACITY)
//   - past         → muted grey (history; not a planning surface)
//   - loading      → neutral until the bookings arrive
// "Today" keeps whichever status colour applies and is marked with a
// yellow ring (see below) so it still stands out.
export function dayCircleStyle({ isPast, dogCount, isOpen }) {
  if (isPast) return "bg-slate-200 text-ink-muted";
  if (dogCount == null) return "bg-slate-100 text-ink-muted";
  if (!isOpen) return "bg-slate-100 text-ink-muted";
  // Full is charcoal ("no room"), so blue is free to mean "selected" (flyer
  // visual language, decision 5; owner's choice, 23 November 2026).
  if (dogCount >= DAY_CAPACITY) return "bg-brand-ink text-white";
  if (dogCount === 0) return "bg-emerald-100 text-emerald-800";
  return "bg-emerald-500 text-white";
}

/** The small count of people waiting, pinned to a day's date circle. */
// The number is drawn by CSS from data-count, not as a text node. The day
// buttons carry an aria-label that starts with the date, and axe's
// label-content-name-mismatch rule reads every visible text node — a "2" here
// would turn the visible "26" into "262" and fail it. The waitlist count is
// already in each button's aria-label, so nothing is lost for screen readers.
export function WaitlistCountBadge({ count }) {
  if (!(count > 0)) return null;
  return (
    <span
      data-testid="day-tab-waitlist"
      data-count={count > 9 ? "9+" : String(count)}
      aria-hidden="true"
      title={`${count} on the waitlist`}
      className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-brand-mustard text-brand-ink text-micro font-black leading-[18px] text-center ring-2 ring-white after:content-[attr(data-count)]"
    />
  );
}

export function startOfDay(d) {
  const out = new Date(d);
  out.setHours(0, 0, 0, 0);
  return out;
}

export function DayTab({ dateObj, dogCount, isOpen, isActive, onClick, id, compact = false, waitlistCount = 0 }) {
  const dayName = DAY_NAMES[dateObj.getDay()];
  const dateNum = dateObj.getDate();

  const today = startOfDay(new Date());
  const thisDay = startOfDay(dateObj);
  const isToday = thisDay.getTime() === today.getTime();
  const isPast = thisDay.getTime() < today.getTime();
  const isLoading = dogCount == null;
  // People waiting for a space. Past days drop it: nobody can be fitted in.
  const waiting = !isPast && waitlistCount > 0 ? waitlistCount : 0;

  // DayTab always renders on a white card — CalendarTabs (the week pills at
  // the top of the page on tablet/mobile) and WeekOverviewCard (the desktop
  // left sidebar). So it uses one light colour scheme at every breakpoint; the
  // bookability status lives on the date circle below.
  return (
    <button
      role="tab"
      aria-selected={isActive}
      aria-busy={isLoading || undefined}
      aria-label={`${dayName} ${dateNum}, ${
        !isOpen
          ? "closed"
          : isLoading
            ? "loading"
            : isPast
              ? `completed, ${dogCount} dogs`
              : `${isToday ? "today, " : ""}${dogCount >= DAY_CAPACITY ? "full" : "open"}, ${dogCount} dogs`
      }${waiting ? `, ${waiting} on the waitlist` : ""}`}
      tabIndex={isActive ? 0 : -1}
      id={id}
      onClick={onClick}
      className={[
        "flex flex-col items-center gap-1 rounded-card cursor-pointer transition-all border-none font-[inherit]",
        compact ? "w-full min-w-0 py-1.5 px-0" : "py-2 px-2 sm:px-2.5 min-w-[44px] sm:min-w-[52px]",
        isActive
          ? "bg-sd-sky-tint"
          : !isOpen
            ? "bg-transparent opacity-60 hover:bg-slate-50 hover:opacity-100"
            : "bg-transparent hover:bg-slate-50",
      ].join(" ")}
    >
      {/* Day name — neutral label; the circle carries the status colour. */}
      <span
        className={`text-micro font-bold uppercase tracking-wide leading-none ${
          isActive
            ? "text-brand-cyan"
            : "text-slate-500"
        }`}
      >
        {dayName}
      </span>

      {/* Date circle — colour = bookability status (closed/open/full). */}
      <span
        className={[
          "relative rounded-full flex items-center justify-center text-sm sm:text-base font-black font-display leading-none transition-all",
          compact ? "size-8 max-[359px]:size-7 sm:size-10" : "size-9 sm:size-10",
          isActive
            ? "bg-brand-cyan text-white ring-2 ring-brand-cyan ring-offset-2"
            : dayCircleStyle({ isPast, dogCount, isOpen }),
          isToday && !isActive ? "ring-2 ring-brand-yellow ring-offset-1" : "",
        ].join(" ")}
      >
        {dateNum}
        <WaitlistCountBadge count={waiting} />
      </span>

      {/* Dog count or closed — neutral label. */}
      <span
        className={`${compact ? "text-micro" : "text-[9px]"} font-bold leading-none ${
          isActive
            ? "text-brand-ink"
            : "text-slate-600"
        }`}
        aria-hidden={isLoading || undefined}
      >
        {isLoading ? "·" : dogCount === 0 ? "—" : `${dogCount}`}
      </span>
    </button>
  );
}
