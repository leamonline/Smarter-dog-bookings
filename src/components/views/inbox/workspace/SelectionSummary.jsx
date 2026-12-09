// ============================================================
// SelectionSummary — fills the thread pane while chats are being selected,
// so the screen says what is picked and what the footer button will do.
// ============================================================

import { Check } from "lucide-react";
import { selectedChatsLabel, selectedNames, selectionExplainer } from "./selectionModel";

export function SelectionSummary({ names = [], view = "all" }) {
  const count = names.length;
  return (
    <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-2 bg-white px-6 text-center">
      <span aria-hidden="true" className="inline-flex size-14 items-center justify-center rounded-full bg-sd-sky-tint text-brand-cyan">
        <Check size={28} strokeWidth={2.5} />
      </span>
      <h2 className="mt-2 font-display text-xl font-bold text-brand-ink">{selectedChatsLabel(count)}</h2>
      {count > 0 && <p className="text-sm text-brand-ink">{selectedNames(names)}</p>}
      <p className="max-w-sm text-sm text-ink-muted">{selectionExplainer(count, view)}</p>
    </div>
  );
}
