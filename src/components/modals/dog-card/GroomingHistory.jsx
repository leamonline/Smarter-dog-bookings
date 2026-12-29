import { useState } from "react";
import { ChevronRight } from "lucide-react";
import { formatGBP, poundsToPence } from "../../../utils/money";
import { resolveDayStatus } from "../../ui";
import { formatBookingDate, serviceName } from "./helpers.js";

const COLLAPSED_ROWS = 3;

export function GroomingHistory({ history, loading, error, handleRetry, onOpenBooking }) {
  const hasMore = history.length > 4;
  const [expanded, setExpanded] = useState(false);
  return (
    <section className="bg-white rounded-card border border-brand-paper-line px-3 sm:px-4 py-2 mb-2 sm:mb-3" aria-label="Recent appointments">
      <div className="flex flex-wrap items-center justify-between gap-x-2">
        <h3 className="font-bold text-base">Recent appointments</h3>
        {hasMore && !loading && !error && (
          <button type="button" aria-expanded={expanded} onClick={() => setExpanded((v) => !v)}
            className="min-h-11 -my-2 text-sm font-semibold text-brand-cyan cursor-pointer hover:underline">
            {expanded ? "Show fewer" : `Show ${history.length}`}
          </button>
        )}
      </div>
      {loading && (
        <div className="text-sm text-slate-600 py-1" role="status">
          Loading...
        </div>
      )}

      {!loading && error && (
        <button type="button"
          onClick={handleRetry}
          className="text-sm text-brand-coral cursor-pointer py-1"
        >
          Couldn't load history. Tap to retry.
        </button>
      )}

      {!loading && !error && (
        <>
          {history.length === 0 ? (
            <div className="text-sm text-slate-600 py-1">
              No previous visits recorded.
            </div>
          ) : (
            (!hasMore || expanded ? history : history.slice(0, COLLAPSED_ROWS)).map((b, i, rows) => {
              const tone = resolveDayStatus(b.status, b.cancelReason);
              const formattedDate = formatBookingDate(b.date || b._bookingDate);
              const paid = b.paidAmount > 0 ? formatGBP(poundsToPence(b.paidAmount)) : "";
              const deposit = (b.payment === "Deposit Paid" || b.payment === "Paid in Full") && b.depositAmount > 0
                ? formatGBP(poundsToPence(b.depositAmount)) : "";
              const canOpen = Boolean(onOpenBooking && b.id);
              const content = (
                <>
                  <div className="min-w-0 flex-1 flex flex-wrap gap-x-1.5 sm:grid sm:grid-cols-[8rem_1fr_auto] sm:gap-2">
                    <span className="font-semibold text-slate-800 basis-full tabular-nums">
                      {formattedDate}
                    </span>
                    <span className="text-ink-muted block">
                      {serviceName(b.service)}
                    </span>
                    {deposit ? (
                      <span className="font-medium tabular-nums sm:mr-2">
                        Deposit {deposit}{paid ? ` · Balance recorded ${paid}` : ""}
                      </span>
                    ) : paid && <span className="font-medium tabular-nums sm:mr-2"><span aria-hidden="true" className="sm:hidden">· </span>Paid {paid}</span>}
                  </div>
                  <span
                    className="font-semibold text-body shrink-0 text-center sm:min-w-24 rounded-full px-2 py-1"
                    style={{ color: tone.ink, background: tone.key === "cancelled" ? `color-mix(in srgb, ${tone.tint} 55%, white)` : tone.tint }}
                  >
                    {tone.label}
                  </span>
                  {canOpen && (
                    <ChevronRight
                      size={13}
                      strokeWidth={2.4}
                      aria-hidden="true"
                      className="shrink-0 text-slate-500 group-hover/history-row:text-brand-cyan transition-colors"
                    />
                  )}
                </>
              );

              return (
                <div
                  key={`${b.date}-${b.id || b.slot}-${i}`}
                  className={`group/history-row ${
                    i === rows.length - 1 ? "" : "border-b border-slate-100"
                  }`}
                >
                  {canOpen ? (
                    <button
                      type="button"
                      onClick={() => onOpenBooking(b.id, b)}
                      aria-label={`Open appointment on ${formattedDate}, ${serviceName(b.service)}, ${tone.label}${paid ? `, paid ${paid}` : ""}`}
                      className="w-full flex items-center gap-2 min-h-11 py-2 px-1 -mx-1 text-sm text-left font-inherit bg-transparent border-none cursor-pointer rounded transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-cyan/60"
                    >
                      {content}
                    </button>
                  ) : (
                    <div className="flex items-center gap-2 min-h-11 py-2 text-sm">
                      {content}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </>
      )}
    </section>
  );
}
