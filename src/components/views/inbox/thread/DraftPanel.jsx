// ============================================================
// src/components/views/inbox/thread/DraftPanel.jsx
//
// The pending AI-draft card. Renders the proposed reply with intent
// + confidence + risk metadata, and a guarded action bar:
//   - idle, no attached action: Approve & send / Edit first / Reject
//   - idle, attached action:    Resolve the booking first / Reject
//   - editing, no attached:     Send edit / Cancel edit
//   - editing, attached:        Hold the edit until the booking is resolved
//   - rejecting:                Confirm reject / Cancel
//
// Rejection reason is optional but persisted (whatsapp_drafts.rejected_reason).
// ============================================================

import { useEffect, useState } from "react";
import { confidenceLabel, formatShortDate, intentLabel } from "../helpers.js";
import { RiskPill } from "../RiskPill.jsx";
import { WhyHeldExplainer } from "./WhyHeldExplainer.jsx";
import { Button } from "../../../ui";

export function DraftPanel({ draft, conversation = null, attachedActions = [], onApprove, onReject, inFlight, sendOnWhatsApp = false }) {
  const [editing, setEditing] = useState(false);
  const [editedText, setEditedText] = useState(draft?.proposed_text ?? "");
  const [error, setError] = useState(null);
  // Two-step reject: first click opens the reason textarea, second
  // click (with or without a reason) actually rejects. Keeps the
  // "quick reject" path fast while letting staff log insight when
  // they have it.
  const [rejecting, setRejecting] = useState(false);
  const [rejectReason, setRejectReason] = useState("");

  useEffect(() => {
    setEditedText(draft?.proposed_text ?? "");
    setEditing(false);
    setError(null);
    setRejecting(false);
    setRejectReason("");
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reset only when a different draft is selected; supersede creates a new id, so same-id text changes are in-progress staff edits we shouldn't overwrite
  }, [draft?.id]);

  if (!draft) {
    return (
      <div className="p-4 bg-sd-cloud-tint border-t border-slate-200 text-body text-slate-500 italic">
        No pending AI draft for this conversation.
      </div>
    );
  }

  async function handleApprove(useEditedText) {
    setError(null);
    const res = await onApprove(useEditedText ? { editedText } : {});
    if (!res.ok) setError(res.reason ?? "Send failed");
  }

  async function handleConfirmReject() {
    setError(null);
    const res = await onReject({ reason: rejectReason });
    if (!res.ok) setError(res.reason ?? "Reject failed");
  }

  // Action bar dispatch — five mutually exclusive button sets driven by
  // the current edit/reject mode and whether the draft has an attached
  // booking action. Flattened from a nested ternary to keep each case
  // readable on its own line.
  let mode = "idle";
  if (editing) mode = "editing";
  else if (rejecting) mode = "rejecting";
  const hasAttached = attachedActions.length > 0;

  return (
    // A pending draft is real "needs a decision" state, so the amber border
    // stays — but a filled amber ground competed with the conversation
    // itself for the eye. A plain surface with just the top rule reads as
    // "one more thing in the thread," not a second focal point.
    <div className="flex min-h-0 flex-col bg-white border-t-2 border-brand-mustard-tint">
      {/* Focusable so a keyboard can scroll a long draft on a short screen
          (WCAG 2.1.1; axe scrollable-region-focusable). */}
      <div
        tabIndex={0}
        role="region"
        aria-label="AI draft"
        className="draft-body min-h-0 overflow-y-auto overscroll-contain px-4 pt-3 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-ink"
      >
      <div className="draft-metadata flex justify-between items-start gap-2 mb-2 flex-wrap">
        <div className="flex items-center gap-2 flex-wrap">
          <span
            className="draft-title text-xs font-bold uppercase tracking-wide text-feedback-warning-ink"
            title={draft.model ? `Drafted by ${draft.model}` : undefined}
          >
            AI Draft
          </span>
          <span className="text-xs text-feedback-warning-ink">
            {intentLabel(draft.intent)} · {confidenceLabel(draft.confidence)} confidence
          </span>
          <RiskPill risk={draft.risk_level} />
          {draft.handoff_required && (
            <span
              className="text-xs font-bold uppercase tracking-wide px-1.5 py-0.5 rounded border bg-red-100 text-red-800 border-red-200"
              title="Conversation must be handled by a human"
            >
              Needs human review
            </span>
          )}
          {draft.auto_send_eligible && (
            <span
              className="text-xs font-bold uppercase tracking-wide px-1.5 py-0.5 rounded border bg-sky-100 text-sky-800 border-sky-200"
              title="Met all auto-send gates. Whether it actually sent automatically depends on AI_AUTO_SEND_LOW_RISK and the conversation's auto_send_enabled flag."
            >
              Auto-send eligible
            </span>
          )}
        </div>
      </div>

      {editing ? (
        <textarea
          value={editedText}
          onChange={(e) => setEditedText(e.target.value)}
          aria-label="Edit the suggested reply"
          className="w-full text-sm p-2 bg-white border border-brand-mustard-tint rounded-lg font-[inherit] resize-y"
          rows={4}
        />
      ) : (
        <div className="text-sm text-slate-800 whitespace-pre-wrap mb-2">
          {draft.proposed_text}
        </div>
      )}

      {/* Trust panel: explain in one sentence WHY this draft is held
          for staff approval rather than auto-sending. Hidden in editing
          and rejecting modes — the reasoning is irrelevant there. */}
      {!editing && !rejecting && (
        <WhyHeldExplainer draft={draft} conversation={conversation} />
      )}

      {attachedActions.length > 0 && !rejecting && (
        <div className="mt-2 p-2 bg-feedback-warning-tint border border-brand-mustard-tint rounded text-xs text-feedback-warning-ink">
          <div className="font-bold mb-1">📋 Booking attached:</div>
          {attachedActions.map((action) => (
            <div key={action.id}>
              {action.payload?.dog_name ?? "<unnamed dog>"}
              {" · "}
              {formatShortDate(action.payload?.booking_date)}
              {" · "}
              {action.payload?.slot ?? "?"}
            </div>
          ))}
          <div
            role="note"
            aria-label="Safe booking and reply order"
            className="mt-2 pt-2 border-t border-brand-mustard-tint font-semibold"
          >
            Apply or reject the booking below first. Check Bookings, then come back here to send this reply.
          </div>
        </div>
      )}

      {rejecting && (
        <div className="mt-2">
          <label className="block text-xs font-bold uppercase tracking-wide text-feedback-warning-ink mb-1">
            Why are you rejecting? (optional — helps us tune the AI)
          </label>
          <textarea
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder="e.g. tone too formal, should have offered a slot, wrong info about the dog…"
            className="w-full text-sm p-2 bg-white border border-brand-mustard-tint rounded-lg font-[inherit] resize-y"
            rows={3}
            maxLength={500}
            autoFocus
          />
        </div>
      )}

      {error && (
        <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded p-2 my-2">
          {error}
        </div>
      )}

      </div>
      <div className="draft-actions flex shrink-0 flex-wrap gap-2 bg-white px-4 py-2" role="group" aria-label="AI draft actions">
        {sendOnWhatsApp && (
          <p className="w-full text-xs font-semibold text-ink-muted">
            This suggestion is sent on WhatsApp. The box below replies in the app.
          </p>
        )}
        {mode === "editing" && hasAttached && (
          <>
            <button
              onClick={() => { setEditing(false); setEditedText(draft.proposed_text); }}
              disabled={inFlight}
              className="min-h-11 px-3 py-1.5 rounded-md bg-white border border-slate-300 text-slate-700 text-body"
            >
              Cancel edit
            </button>
          </>
        )}
        {mode === "editing" && !hasAttached && (
          <>
            <Button
              className="min-h-11"
              variant="strong"
              size="sm"
              onClick={() => handleApprove(true)}
              disabled={inFlight || !editedText.trim()}
            >
              Send edit{sendOnWhatsApp ? " on WhatsApp" : ""}
            </Button>
            <button
              onClick={() => { setEditing(false); setEditedText(draft.proposed_text); }}
              disabled={inFlight}
              className="min-h-11 px-3 py-1.5 rounded-md bg-white border border-slate-300 text-slate-700 text-body"
            >
              Cancel edit
            </button>
          </>
        )}
        {mode === "rejecting" && (
          <>
            <button
              onClick={handleConfirmReject}
              disabled={inFlight}
              className="min-h-11 px-3 py-1.5 rounded-md bg-red-600 text-white text-body font-bold disabled:opacity-50"
            >
              Confirm reject
            </button>
            <button
              onClick={() => { setRejecting(false); setRejectReason(""); }}
              disabled={inFlight}
              className="min-h-11 px-3 py-1.5 rounded-md bg-white border border-slate-300 text-slate-700 text-body"
            >
              Cancel
            </button>
          </>
        )}
        {mode === "idle" && hasAttached && (
          <>
            <button
              onClick={() => setRejecting(true)}
              disabled={inFlight}
              className="min-h-11 px-3 py-1.5 rounded-md bg-white border border-slate-300 text-slate-500 text-body"
            >
              Reject draft
            </button>
          </>
        )}
        {mode === "idle" && !hasAttached && (
          <>
            <Button
              className="min-h-11"
              variant="strong"
              size="sm"
              onClick={() => handleApprove(false)}
              disabled={inFlight}
            >
              Approve &amp; send{sendOnWhatsApp ? " on WhatsApp" : ""}
            </Button>
            <button
              onClick={() => setEditing(true)}
              disabled={inFlight}
              className="min-h-11 px-3 py-1.5 rounded-md bg-white border border-slate-300 text-slate-700 text-body"
            >
              Edit first
            </button>
            <button
              onClick={() => setRejecting(true)}
              disabled={inFlight}
              className="min-h-11 px-3 py-1.5 rounded-md bg-white border border-slate-300 text-slate-500 text-body"
            >
              Reject
            </button>
          </>
        )}
      </div>
    </div>
  );
}
