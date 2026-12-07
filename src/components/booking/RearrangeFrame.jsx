import { REARRANGE_LABEL } from "../../engine/closedDay";
import { STATUS_TONES } from "../../constants/statusPalette";

// A booking left on a day staff have since closed. Like NeedsAttentionFrame it
// is not moved or cancelled automatically; unlike it, there is no clock slot
// for it to sit in, so the whole card goes red and carries the words.
//
// Colours come from the no-show tone (the palette's brick red) so this reads as
// "not happening as planned" and not as a new hue. The tag is ink on tint,
// inverted, matching the pill the day stack uses for a state that needs chasing.
const RED = STATUS_TONES.noShow;

export function RearrangeFrame({ children, label = REARRANGE_LABEL }) {
  return (
    <div
      role="group"
      aria-label={label}
      data-needs-rearranging="true"
      className="relative rounded-card border-[3px] p-[6px] pt-4"
      style={{ borderColor: RED.edge, backgroundColor: RED.tint }}
    >
      <span
        className="absolute -top-2.5 left-3 z-10 inline-flex items-center rounded-md px-2 py-0.5 text-micro font-extrabold uppercase tracking-wider shadow-sm pointer-events-none"
        style={{ backgroundColor: RED.ink, color: RED.tint }}
        aria-hidden="true"
      >
        {label}
      </span>
      <div className="relative rounded-tile overflow-hidden bg-white">{children}</div>
    </div>
  );
}
