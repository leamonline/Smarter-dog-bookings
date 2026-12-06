// ============================================================
// src/components/views/inbox/thread/ReactionLine.jsx
//
// Lightweight render for emoji "reactions" to a previous message.
// Reactions aren't real messages, so they don't get a bubble — just a
// small, muted line aligned to the side the reaction came from.
//
// Fallback when the reaction has no verified target in this conversation.

import { formatWhen } from "../helpers.js";

export function ReactionLine({ message, emoji }) {
  const isInbound = message.direction === "inbound";

  return (
    <div className={`flex ${isInbound ? "justify-start" : "justify-end"} mb-2`}>
      <span
        className="inline-flex items-center gap-1 text-caption text-ink-muted"
        title="Original message unavailable"
        aria-label={emoji ? `Reacted with ${emoji}` : "Reacted"}
      >
        <span>Reacted</span>
        {emoji ? (
          <span aria-hidden="true" className="text-body leading-none">
            {emoji}
          </span>
        ) : (
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="10" />
            <path d="M8 14s1.5 2 4 2 4-2 4-2" />
            <line x1="9" y1="9" x2="9.01" y2="9" />
            <line x1="15" y1="9" x2="15.01" y2="9" />
          </svg>
        )}
        <span className="text-ink-muted">· {formatWhen(message.sent_at)}</span>
      </span>
    </div>
  );
}
