import { intentLabel } from "../helpers.js";
// ============================================================
// src/components/views/inbox/thread/whyHeld.js
//
// Pure helper: given a pending draft + its conversation, returns
// a single { tone, text } object explaining why the draft is held
// for staff approval rather than auto-sent.
//
// Lives in a .js sibling (rather than the .jsx component file) so
// the logic test runner can import it without trying to parse JSX
// at module load. The renderer in WhyHeldExplainer.jsx imports
// from here.
//
// Signals are ordered most-specific to least so the strongest
// reason wins:
//
//   1. draft.handoff_required        → AI explicitly asked for human
//   2. draft.risk_level === 'high'   → high-risk content
//   3. draft.risk_level === 'medium' → medium-risk content
//   4. conversation.state === 'human_takeover', or
//      auto_send_enabled === false   → this chat never auto-sends
//   5. draft.auto_send_eligible
//      === false                     → intent off the allowlist
//   6. (fallback)                    → global auto-send setting off
// ============================================================

export function whyHeld(draft, conversation) {
  if (!draft) return null;

  if (draft.handoff_required) {
    return {
      tone: "high",
      text: "Held for human review — the AI flagged this conversation needs your eyes (complaints, medical, anything sensitive).",
    };
  }

  if (draft.risk_level === "high") {
    return {
      tone: "high",
      text: "Held because the draft is high-risk — staff always approve high-risk replies before they go out.",
    };
  }

  if (draft.risk_level === "medium") {
    return {
      tone: "medium",
      text: "Held because the draft carries some risk — review the wording before sending.",
    };
  }

  // No control in the app changes either of these, so do not point at one.
  if (conversation?.state === "human_takeover" || conversation?.auto_send_enabled === false) {
    return {
      tone: "info",
      text: "Every reply in this chat waits for you. Check the wording, then approve it.",
    };
  }

  if (draft.auto_send_eligible === false) {
    return {
      tone: "info",
      text: `Not sent automatically: this kind of reply (${intentLabel(draft.intent).toLowerCase()}) always waits for you, as do bookings, time confirmations and anything unusual.`,
    };
  }

  // Eligible but still pending: automatic sending is off for the whole salon
  // (AI_AUTO_SEND_LOW_RISK), which the browser cannot read.
  return {
    tone: "info",
    text: "Automatic sending is off, so this reply waits for you.",
  };
}
