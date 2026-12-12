import { useLocation } from "react-router-dom";
import { ChevronLeft, ChevronRight, ChevronDown, Calendar } from "lucide-react";
import { sectionTitleFor } from "./navConfig.jsx";
import { Button, ScribbleUnderline } from "../ui";

// ── Simplified Date-Navigation Header ─────────────────────────────────────────────
// Sits directly under the header and has one clear purpose: date navigation on Bookings.
// Retains visual styling of a quiet, elegant banner without duplicate badges or extra text.

export function AppContextRow({ dateLabel, onNavigateDay, onGoToday, onOpenCalendar }) {
  const location = useLocation();
  const sectionTitle = sectionTitleFor(location.pathname);
  const isBookings = sectionTitle === "Bookings";

  if (!isBookings) return null;

  return (
    <div
      data-testid="page-header"
      className="relative -mx-[var(--app-gutter)] mb-2 sm:mb-4 short:mb-2 flex min-h-[56px] short:min-h-0 items-center justify-center border-b border-slate-200 bg-white/90 px-[var(--app-gutter)] py-1.5 sm:py-3 short:py-1.5 shadow-sm"
    >
      <div className="flex sm:flex-wrap items-center justify-center gap-x-1 sm:gap-x-6 gap-y-2 w-full max-w-xl">
        <div className="flex min-w-0 items-center sm:gap-2">
          <button
            type="button"
            onClick={() => onNavigateDay?.(-1)}
            aria-label="Previous day"
            className="inline-flex size-10 pointer-coarse:size-11 shrink-0 items-center justify-center rounded-full text-brand-ink transition-colors hover:bg-brand-ink/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-ink focus-visible:ring-offset-1"
          >
            <ChevronLeft aria-hidden="true" size={20} strokeWidth={2.5} />
          </button>

          <Button
            variant="quiet"
            onClick={onOpenCalendar}
            aria-haspopup="dialog"
            aria-label={`${dateLabel} — Choose date`}
            className="min-h-11 min-w-0 gap-1! px-0! py-0! sm:px-4! sm:min-w-[240px]"
            iconRight={<ChevronDown aria-hidden="true" size={16} className="shrink-0" />}
          >
            <span className="relative whitespace-normal text-center font-display text-sm sm:text-lg font-extrabold leading-tight text-brand-ink">
              {dateLabel}
              <ScribbleUnderline />
            </span>
          </Button>

          <button
            type="button"
            onClick={() => onNavigateDay?.(1)}
            aria-label="Next day"
            className="inline-flex size-10 pointer-coarse:size-11 shrink-0 items-center justify-center rounded-full text-brand-ink transition-colors hover:bg-brand-ink/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-ink focus-visible:ring-offset-1"
          >
            <ChevronRight aria-hidden="true" size={20} strokeWidth={2.5} />
          </button>
        </div>

        {onGoToday && (
          <button
            type="button"
            onClick={onGoToday}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2 sm:px-3.5 shrink-0 py-1.5 text-xs font-extrabold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-ink focus-visible:ring-offset-1 shadow-sm cursor-pointer min-h-[36px] pointer-coarse:min-h-11 touch-manipulation"
          >
            <Calendar size={13} className="hidden sm:block text-slate-500" aria-hidden="true" />
            Today
          </button>
        )}
      </div>
    </div>
  );
}
