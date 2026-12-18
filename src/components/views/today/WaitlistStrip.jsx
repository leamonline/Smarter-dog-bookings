import { Clock3 } from "lucide-react";
import { useMemo } from "react";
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
 * people waiting. Shows nothing when the waitlist is empty, so a quiet week
 * costs no room.
 */
export function WaitlistStrip({ dateStr, realTodayStr, isToday, onOpenHuman, onGoToDate, onManage }) {
  const { entries } = useWaitlistUpcoming();
  const forDay = useMemo(() => entries.filter((entry) => entry.target_date === dateStr), [entries, dateStr]);
  const otherDays = useMemo(
    () => upcomingWaitlistDays(waitlistCountsByDate(entries), realTodayStr, dateStr),
    [entries, realTodayStr, dateStr],
  );

  if (forDay.length === 0 && otherDays.length === 0) return null;

  const dayWord = isToday ? "today" : "this day";
  return (
    <section
      aria-label="Waitlist"
      data-testid="today-waitlist-strip"
      className="rounded-tile border border-amber-300 bg-amber-50 px-4 py-3 text-brand-ink"
    >
      <div className="flex items-center justify-between gap-3">
        <p className="flex items-center gap-2 text-body font-bold m-0">
          <Clock3 size={16} aria-hidden="true" />
          {forDay.length > 0
            ? `${forDay.length} waiting for a space ${dayWord}`
            : `Nobody waiting ${dayWord}`}
        </p>
        {onManage && (
          <button
            type="button"
            onClick={() => onManage(dateStr)}
            className="min-h-11 shrink-0 text-xs font-bold underline bg-transparent border-none cursor-pointer font-[inherit] text-brand-ink"
          >
            Manage waitlist
          </button>
        )}
      </div>

      {forDay.length > 0 && (
        <ul className="list-none m-0 mt-1 p-0 flex flex-wrap gap-2">
          {forDay.map((entry) => {
            const id = waitlistPersonId(entry);
            const offer = liveOfferLabel(entry);
            const label = waitlistPersonName(entry);
            const detail = [entry.preference, offer].filter(Boolean).join(" · ");
            return (
              <li key={entry.id}>
                <button
                  type="button"
                  disabled={!id || !onOpenHuman}
                  onClick={() => id && onOpenHuman?.(id)}
                  className="min-h-11 rounded-full border border-amber-300 bg-white px-3 py-1.5 text-left text-xs font-semibold cursor-pointer font-[inherit] hover:bg-amber-100 disabled:cursor-default"
                >
                  {label}
                  {detail && <span className="font-normal text-slate-600"> · {detail}</span>}
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {otherDays.length > 0 && (
        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-600">{forDay.length > 0 ? "Also waiting:" : "Waiting soon:"}</span>
          {otherDays.map(({ dateStr: day, count }) => (
            <button
              key={day}
              type="button"
              onClick={() => onGoToDate?.(day)}
              disabled={!onGoToDate}
              aria-label={`${shortDate(day)}, ${count} waiting`}
              className="min-h-11 rounded-full border border-amber-200 bg-white/70 px-3 py-1 font-semibold cursor-pointer font-[inherit] hover:bg-amber-100 disabled:cursor-default"
            >
              {shortDate(day)} · {count}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
