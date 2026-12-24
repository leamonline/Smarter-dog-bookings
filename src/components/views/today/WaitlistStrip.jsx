import { ChevronDown, Clock3 } from "lucide-react";
import { useId, useMemo, useState } from "react";
import { Button } from "../../ui";
import {
  useWaitlistUpcoming,
  waitlistCountsByDate,
} from "../../../supabase/hooks/useWaitlistUpcoming";
import {
  liveOfferLabel,
  upcomingWaitlistDays,
  waitlistPersonId,
  waitlistPersonName,
} from "../../../engine/waitlistDisplay";

function shortDate(dateStr) {
  return new Date(`${dateStr}T12:00:00`).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

/**
 * Who is waiting for a space on the day on screen, and which days soon have
 * people waiting. One line until it is opened, so the dogs stay near the top of
 * the page. Shows nothing when the waitlist is empty.
 */
export function WaitlistStrip({ dateStr, realTodayStr, isToday, onOpenHuman, onGoToDate, onManage }) {
  const { entries } = useWaitlistUpcoming();
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const forDay = useMemo(() => entries.filter((entry) => entry.target_date === dateStr), [entries, dateStr]);
  const otherDays = useMemo(
    () => upcomingWaitlistDays(waitlistCountsByDate(entries), realTodayStr, dateStr),
    [entries, realTodayStr, dateStr],
  );

  if (forDay.length === 0 && otherDays.length === 0) return null;

  const dayWord = isToday ? "today" : "this day";
  const soon = otherDays.reduce((total, day) => total + day.count, 0);
  // Names stay on the closed line, and so does a held offer: it runs out.
  const glance = forDay.length > 0
    ? forDay.map((entry) => [waitlistPersonName(entry), liveOfferLabel(entry)].filter(Boolean).join(", ")).join(" · ")
    : `${soon} waiting soon`;
  return (
    <section
      aria-label="Waitlist"
      data-testid="today-waitlist-strip"
      className="rounded-tile border border-brand-mustard-tint bg-feedback-warning-tint text-brand-ink"
    >
      <Button
        variant="unstyled"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((was) => !was)}
        className="flex min-h-11 w-full items-center gap-2 rounded-tile px-3 py-1.5 text-left text-body focus-visible:outline-2 focus-visible:outline-offset-2 sm:px-4"
      >
        <Clock3 size={16} aria-hidden="true" className="shrink-0" />
        <span className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2">
          <span className="font-bold">
            {forDay.length > 0
              ? `${forDay.length} waiting for a space ${dayWord}`
              : `Nobody waiting ${dayWord}`}
          </span>{" "}
          {open ? null : <span className="min-w-0 max-w-full truncate text-xs text-slate-600">{glance}</span>}
        </span>
        <ChevronDown size={16} aria-hidden="true" className={`shrink-0 ${open ? "rotate-180" : ""}`} />
      </Button>

      <div id={panelId} hidden={!open} className="px-3 pb-3 sm:px-4">
      {forDay.length > 0 && (
        <ul className="list-none m-0 mt-1 p-0 flex flex-wrap gap-2">
          {forDay.map((entry) => {
            const id = waitlistPersonId(entry);
            const offer = liveOfferLabel(entry);
            const label = waitlistPersonName(entry);
            const detail = [entry.preference, offer].filter(Boolean).join(" · ");
            return (
              <li key={entry.id}>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={!id || !onOpenHuman}
                  onClick={() => id && onOpenHuman?.(id)}
                >
                  {label}
                  {detail && <span className="font-normal text-slate-600"> · {detail}</span>}
                </Button>
              </li>
            );
          })}
        </ul>
      )}

      {otherDays.length > 0 && (
        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-600">{forDay.length > 0 ? "Also waiting:" : "Waiting soon:"}</span>
          {otherDays.map(({ dateStr: day, count }) => (
            <Button
              key={day}
              variant="ghost"
              size="sm"
              onClick={() => onGoToDate?.(day)}
              disabled={!onGoToDate}
              aria-label={`${shortDate(day)}, ${count} waiting`}
            >
              {shortDate(day)} · {count}
            </Button>
          ))}
        </div>
      )}

      {onManage && (
        <Button variant="link" size="sm" className="mt-1 min-h-11 font-bold" onClick={() => onManage(dateStr)}>
          Manage waitlist
        </Button>
      )}
      </div>
    </section>
  );
}
