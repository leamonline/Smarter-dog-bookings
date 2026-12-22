import { ChevronUp } from "lucide-react";

/** One 44px-or-larger target over the tucked cards, which are inert. */
export function StackPile({ top, height, count, zIndex, onClose }) {
  return (
    <div data-stack-pile-frame className="wallet-pile" style={{ zIndex, transform: `translate3d(0, ${top}px, 0)` }}>
      <button
        type="button"
        data-stack-pile
        aria-label={`Return to the day — ${count} other ${count === 1 ? "appointment" : "appointments"}`}
        onClick={onClose}
        className="flex w-full items-end justify-center gap-1.5 rounded-card pb-3 text-[13.5px] font-semibold text-brand-ink/75 outline-none hover:text-brand-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-ink"
        style={{ height }}
      >
        <ChevronUp size={20} aria-hidden="true" />
        Return to the day
      </button>
    </div>
  );
}
