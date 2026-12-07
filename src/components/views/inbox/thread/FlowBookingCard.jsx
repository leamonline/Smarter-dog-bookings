// ============================================================
// src/components/views/inbox/thread/FlowBookingCard.jsx
//
// Inline thread card for the WhatsApp booking form. Shows staff what the
// customer chose (dogs, services, day, drop-off) and whether a booking
// was made, with a link to open it. Unfinished or failed attempts render
// as a quieter grey card so staff can follow up.
// Data shaping lives in src/engine/flowSessionSummary.ts.
// ============================================================

import { Link } from "react-router-dom";
import { formatWhen } from "../helpers.js";

const TONES = {
  booked: {
    box: "border-brand-green-200 bg-brand-green-50 text-brand-green-900",
    icon: "✓",
  },
  moved: {
    box: "border-brand-green-200 bg-brand-green-50 text-brand-green-900",
    icon: "↻",
  },
  unfinished: {
    box: "border-slate-200 bg-slate-50 text-slate-700",
    icon: "…",
  },
  failed: {
    box: "border-brand-coral/40 bg-white text-brand-ink",
    icon: "!",
  },
};

export function FlowBookingCard({ summary }) {
  if (!summary) return null;
  const tone = TONES[summary.outcome] ?? TONES.unfinished;

  return (
    <div className="my-2 flex justify-center">
      <div
        data-testid="flow-booking-card"
        data-outcome={summary.outcome}
        className={`w-full max-w-[85%] rounded-card border px-3 py-2 text-xs sm:max-w-[70%] ${tone.box}`}
      >
        <div className="flex items-start gap-2">
          <span aria-hidden="true" className="font-bold leading-5">
            {tone.icon}
          </span>
          <div className="min-w-0 flex-1">
            <div className="font-semibold leading-5">{summary.title}</div>
            {summary.dogLines.length > 0 && (
              <ul className="mt-0.5 list-none p-0">
                {summary.dogLines.map((line) => (
                  <li key={line} className="leading-5">
                    {line}
                  </li>
                ))}
              </ul>
            )}
            {summary.whenLine && <div className="leading-5">{summary.whenLine}</div>}
            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-micro opacity-80">
              {summary.reference && <span>Ref {summary.reference}</span>}
              <span>{formatWhen(summary.at)}</span>
              {summary.href && (
                <Link
                  to={summary.href}
                  className="font-semibold text-brand-ink underline underline-offset-2"
                >
                  Open booking
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
