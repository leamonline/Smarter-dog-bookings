// ============================================================
// src/components/views/inbox/thread/GenerateReplyButton.jsx
//
// Phase G — AI on demand. "Draft reply" sits on the left under the reply
// box, with Send on the right (the redesign replaced the unlabelled sparkle).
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
import { LoaderCircle } from "lucide-react";
import { Button } from "../../../ui/Button.jsx";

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
    <Button
      variant="ghost"
      size="sm"
      type="button"
      onClick={handleClick}
      disabled={disabled}
      aria-busy={busy}
      title={hasManualDraft ? "Clear your draft to have a reply drafted" : "Draft an editable reply. Nothing is sent automatically."}
      className="shrink-0"
    >
      {busy && <LoaderCircle size={16} className="motion-safe:animate-spin" aria-hidden="true" />}
      {busy ? "Drafting reply…" : "Draft reply"}
    </Button>
  );
}
