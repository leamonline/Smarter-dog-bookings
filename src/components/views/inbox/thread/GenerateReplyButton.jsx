// ============================================================
// src/components/views/inbox/thread/GenerateReplyButton.jsx
//
// Phase G — AI on demand. A compact button that sits INSIDE the
// compose row, between the reply textarea and the Send button.
// Visible whenever a conversation has an inbound message and no
// pending draft. Clicking it asks the AI to draft a suggested reply
// (in Smarter Dog's voice) from the recent messages and types it into
// the compose box for staff to edit and send. It never sends, and no
// draft record is created — the human owns the send.
//
// Renders nothing when:
//   - There's already a pending draft (DraftPanel renders that)
//   - The conversation has no inbound messages yet
//   - A send is in flight (avoids stacked Claude calls)
// ============================================================

import { useRef, useState } from "react";
import { LoaderCircle, Sparkles } from "lucide-react";

export function GenerateReplyButton({
  hasPendingDraft,
  hasInbound,
  inFlight,
  hasManualDraft = false,
  onGenerate,
}) {
  const lock = useRef(false);
  const [busy, setBusy] = useState(false);

  if (hasPendingDraft) return null;
  if (!hasInbound) return null;

  const disabled = busy || inFlight || hasManualDraft;

  const handleClick = async () => {
    if (lock.current || disabled) return;
    lock.current = true;
    setBusy(true);
    try {
      await onGenerate?.();
    } finally {
      lock.current = false;
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={disabled}
      aria-label={busy ? "Generating reply" : "Generate reply"}
      aria-busy={busy}
      title={hasManualDraft ? "Clear your draft to generate a new suggestion" : "Generate an editable reply. Nothing is sent automatically."}
      className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-brand-paper-line bg-white text-brand-ink hover:bg-sd-sky-tint focus-visible:ring-2 focus-visible:ring-brand-ink disabled:opacity-50"
    >
      {busy
        ? <LoaderCircle size={18} className="motion-safe:animate-spin" aria-hidden="true" />
        : <Sparkles size={18} aria-hidden="true" />}
    </button>
  );
}
