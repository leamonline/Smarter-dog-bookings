// A single set of tap targets for both the day totals and live exceptions.
// Keep next arrival and lateness off browsed dates, as on the cards.
export function NeedsAttentionSummary({ overview, isToday, activeReason, onSelectReason }) {
  const { reasons, nextTime, dueLabel } = overview;
  const segments = [
    ["booked", reasons.booked.length, "booked"],
    ["here", reasons.here.length, "here"],
    ["ready", reasons.ready.length, "ready"],
    ["unpaid", dueLabel, dueLabel === "Check" ? "payment" : "due"],
    ...(isToday ? [["next", nextTime, "next arrival"], ["late", reasons.late.length, "late"]] : []),
  ];

  return (
    <div
      role="group"
      aria-label="Needs attention"
      className={`grid gap-1 rounded-tile border border-brand-paper-line bg-white/80 p-1 text-brand-ink ${isToday ? "grid-cols-4 sm:grid-cols-6" : "grid-cols-4"}`}
    >
      {segments.map(([reason, value, label]) => {
        const active = activeReason === reason;
        const urgent = reason === "late" || reason === "unpaid";
        const wide = reason === "next" || reason === "late";
        return (
          <button
            type="button"
            key={reason}
            data-attention-segment={reason}
            aria-pressed={active}
            disabled={!reasons[reason].length}
            onClick={() => onSelectReason(active ? null : reason)}
            className={[
              "flex min-h-11 min-w-0 items-center justify-center rounded-control text-xs font-semibold tabular-nums",
              "focus-visible:outline-2 focus-visible:-outline-offset-2 disabled:text-ink-muted",
              wide ? "col-span-2 gap-1.5 sm:col-span-1 sm:flex-col sm:gap-0" : "flex-col",
              active ? "bg-brand-ink text-white" : "enabled:hover:bg-brand-ink/[0.06]",
              urgent && !active ? "text-brand-coral-text" : "",
            ].join(" ")}
          >
            <span className="sr-only">{active ? "Stop highlighting" : "Highlight"}</span>{" "}
            <strong className="max-w-full text-base leading-tight [overflow-wrap:anywhere]">{value}</strong>{" "}
            <span>{label}</span>
          </button>
        );
      })}
    </div>
  );
}
