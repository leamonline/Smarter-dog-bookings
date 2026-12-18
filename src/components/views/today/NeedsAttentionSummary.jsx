import { STATUS_TONES } from "../../../constants/statusPalette";

// The day's numbers as small summary tiles, Health-app style: a coloured label
// on top, the figure large underneath. Each tile is still a highlight toggle
// for its dogs. Keep next arrival and lateness off browsed dates, as on the cards.
//
// The DOM order stays sr-only prefix, figure, label, so the spoken name reads
// "Highlight 3 booked"; flex-col-reverse puts the label above the figure.
const LABEL_COLOUR = {
  here: STATUS_TONES.arrived.meta,
  ready: STATUS_TONES.ready.meta,
};

export function NeedsAttentionSummary({ overview, isToday, activeReason, onSelectReason }) {
  const { reasons, nextTime, outstandingLabel } = overview;
  const segments = [
    ["booked", reasons.booked.length, "booked"],
    ["here", reasons.here.length, "here"],
    ["ready", reasons.ready.length, "ready"],
    // The same money the cards show as "£42 due", so the two never disagree.
    ["outstanding", outstandingLabel, outstandingLabel === "Check" ? "payment" : "due"],
    ...(isToday ? [["next", nextTime, "next arrival"], ["late", reasons.late.length, "late"]] : []),
  ];

  return (
    <div
      role="group"
      aria-label="Needs attention"
      className={`grid gap-2 text-brand-ink ${isToday ? "grid-cols-3 sm:grid-cols-6" : "grid-cols-2 sm:grid-cols-4"}`}
    >
      {segments.map(([reason, value, label]) => {
        const active = activeReason === reason;
        const count = reasons[reason].length;
        // Red only while there is something to chase, so a quiet day stays calm.
        const urgent = (reason === "late" || reason === "outstanding") && count > 0;
        return (
          <button
            type="button"
            key={reason}
            data-attention-segment={reason}
            aria-pressed={active}
            disabled={!count}
            onClick={() => onSelectReason(active ? null : reason)}
            className={[
              "flex min-h-16 min-w-0 flex-col-reverse items-start justify-end gap-0.5 rounded-tile border px-3 py-2.5 text-left tabular-nums",
              "shadow-[0_1px_2px_rgb(30_20_40/6%)] transition-colors",
              "focus-visible:outline-2 focus-visible:outline-offset-2",
              active
                ? "border-brand-ink bg-brand-ink text-white"
                : "border-brand-paper-line bg-white enabled:hover:bg-brand-ink/[0.04]",
            ].join(" ")}
          >
            <span className="sr-only">{active ? "Stop highlighting" : "Highlight"}</span>{" "}
            <strong
              className={`max-w-full text-[22px] font-bold leading-7 [overflow-wrap:anywhere] ${
                !active && !count ? "text-ink-muted" : ""
              } ${urgent && !active ? "text-brand-coral-text" : ""}`}
            >
              {value}
            </strong>{" "}
            <span
              className={`block text-xs font-semibold first-letter:uppercase ${active ? "" : urgent ? "text-brand-coral-text" : "text-ink-muted"}`}
              style={!active && count && LABEL_COLOUR[reason] ? { color: LABEL_COLOUR[reason] } : undefined}
            >
              {label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
