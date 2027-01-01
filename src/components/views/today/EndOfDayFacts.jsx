// Expected appointment value. The receipt panel includes other appointment dates.
import { money } from "../../../engine/dayStack";

export function EndOfDayFacts({ summary, capacityTotal }) {
  if (!summary) return null;
  const overCap = summary.dogsBooked > capacityTotal;

  return (
    <div
      aria-label="End of day"
      role="group"
      className="grid grid-cols-2 items-baseline gap-x-4 gap-y-3 border-t border-brand-paper-line px-4 py-3 text-caption text-ink-muted sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:gap-x-6"
    >
      {summary.arrived > 0 ? (
        <span>
          <strong className="font-bold text-slate-700 tabular-nums">{summary.arrived}</strong> arrived so far
        </span>
      ) : (
        <span>No dogs have arrived yet</span>
      )}
      <span
        className="order-3 col-span-2 grid min-w-0 gap-2 sm:order-2 sm:col-span-1"
      >
        <span>Expected appointment value{" "}
          <strong className="font-bold text-slate-700 tabular-nums">{money(summary.expectedRevenue)}</strong>
        </span>
      </span>
      <span className={`order-2 text-right sm:order-3 ${overCap ? "font-bold text-brand-coral-text" : ""}`}>
        Capacity{" "}
        <strong className={`font-bold tabular-nums ${overCap ? "text-brand-coral-text" : "text-slate-700"}`}>
          {summary.dogsBooked}/{capacityTotal}
        </strong>
        {overCap ? " — over the daily cap" : ""}
      </span>
    </div>
  );
}
