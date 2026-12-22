import { AlertTriangle, ArrowRight, Info } from "lucide-react";
import { Badge } from "../../ui/Badge.jsx";
import { SizeDot } from "../../ui/SizeDot.jsx";

const SIZES = [
  ["small", "Small"],
  ["medium", "Medium"],
  ["large", "Large"],
  [null, "Unknown"],
];

/** `cards="dogs"` explains the dog cards' two alert triangles and INCOMPLETE pill. */
export function DirectoryHeaderKey({ cards = "customers" }) {
  const dogs = cards === "dogs";
  return (
    <details className="group static shrink-0 sm:relative">
      <summary
        aria-label="Open directory key"
        className="flex size-11 cursor-pointer list-none items-center justify-center rounded-full border border-slate-300 bg-white text-brand-ink shadow-sm transition-colors hover:border-brand-ink/40 hover:bg-brand-ink/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-ink focus-visible:ring-offset-2 [&::-webkit-details-marker]:hidden"
      >
        <Info aria-hidden="true" size={19} strokeWidth={2.4} />
      </summary>

      <div className="absolute left-4 right-4 top-[calc(100%+0.5rem)] z-40 w-auto rounded-tile border border-slate-200 bg-white p-4 text-left shadow-xl sm:left-auto sm:right-0 sm:w-[min(22rem,calc(100vw-2rem))]">
        <h2 className="text-sm font-extrabold text-brand-ink">Directory key</h2>
        <p className="mt-1 text-xs font-medium leading-relaxed text-slate-500">
          Colours and symbols help you scan profiles quickly.
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs font-semibold text-slate-700">
          {SIZES.map(([size, label]) => (
            <span key={label} className="inline-flex items-center gap-1.5">
              <SizeDot size={size} dim={12} />
              {label}
            </span>
          ))}
        </div>

        <ul className="mt-3 space-y-2 border-t border-slate-100 pt-3 text-xs font-semibold text-slate-600">
          {dogs ? (
            <>
              <li className="flex items-center gap-2">
                <span aria-hidden="true" className="grid size-6 shrink-0 place-items-center rounded-full border border-brand-coral-dark bg-brand-coral-dark text-white">
                  <AlertTriangle size={13} />
                </span>
                High-risk alert. Press it to read the list
              </li>
              <li className="flex items-center gap-2">
                <span aria-hidden="true" className="grid size-6 shrink-0 place-items-center rounded-full border border-brand-mustard bg-feedback-warning-tint text-feedback-warning-ink">
                  <AlertTriangle size={13} />
                </span>
                Take care. Press it to read the list
              </li>
              <li className="flex items-center gap-2">
                <Badge aria-hidden="true" tone="warning" size="xs" uppercase className="h-5 shrink-0">Incomplete</Badge>
                Size or breed needs completing
              </li>
            </>
          ) : (
            <>
              <li className="flex items-center gap-2">
                <AlertTriangle aria-hidden="true" size={15} className="shrink-0 text-brand-coral" />
                Safety or care information needs attention
              </li>
              <li className="flex items-center gap-2">
                <span aria-hidden="true" className="inline-flex h-5 items-center rounded-full bg-brand-yellow/40 px-2 text-[9px] font-extrabold uppercase text-brand-ink">Missing</span>
                Core profile information needs completing
              </li>
              <li className="flex items-center gap-2">
                <ArrowRight aria-hidden="true" size={15} className="shrink-0 text-brand-ink" />
                Open the full profile
              </li>
            </>
          )}
        </ul>
      </div>
    </details>
  );
}
