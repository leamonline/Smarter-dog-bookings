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
  const { reasons, outstandingLabel } = overview;
  const segments = [
    ["booked", reasons.booked.length, "booked"],
    ["here", reasons.here.length, "here"],
    ["ready", reasons.ready.length, "ready"],
    // The same money the cards show as "£42 due", so the two never disagree.
    ["outstanding", outstandingLabel, outstandingLabel === "Check" ? "payment" : "due"],
    // No "next arrival" tile: the next dog's card already counts down to it.
    ...(isToday ? [["late", reasons.late.length, "late"]] : []),
  ];

  return (
    <div
      role="group"
      aria-label="Needs attention"
      className={`grid gap-2 text-brand-ink ${isToday ? "grid-cols-5" : "grid-cols-4"}`}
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
              "flex min-h-14 min-w-0 flex-col-reverse items-start justify-end rounded-tile border px-2.5 py-2 text-left tabular-nums max-[359px]:px-1.5 sm:px-3",
              "shadow-[0_1px_2px_rgb(30_20_40/6%)] transition-colors",
              "focus-visible:outline-2 focus-visible:outline-offset-2",
              active
                ? "border-brand-ink bg-brand-ink text-white"
                : "border-brand-paper-line bg-white enabled:hover:bg-brand-ink/[0.04]",
            ].join(" ")}
          >
            <span className="sr-only">{active ? "Stop highlighting" : "Highlight"}</span>{" "}
            <strong
              className={`max-w-full whitespace-nowrap text-lg font-bold leading-7 max-[359px]:text-base sm:text-xl ${
                !active && !count ? "text-ink-muted" : ""
              } ${urgent && !active ? "text-brand-coral-text" : ""}`}
            >
              {value}
            </strong>{" "}
            <span
              className={`block truncate text-xs font-semibold first-letter:uppercase ${active ? "" : urgent ? "text-brand-coral-text" : "text-ink-muted"}`}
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
