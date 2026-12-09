// ============================================================
// src/components/views/inbox/MarkCompleteButton.jsx
//
// Header action that gives a conversation a terminal state.
// Two visual modes:
//
//   Active conversation  → "Mark complete" button. On click, resolves
//                          immediately (no confirm dialog — undo toast
//                          handles the "wait I didn't mean that" path
//                          for ~6 seconds, less friction than a modal).
//
//   Closed conversation  → "Reopen" button. Same one-click + undo
//                          model, mirrored.
//
// Keyboard: "E" anywhere in the inbox (when a conversation is selected
// and no input is focused) triggers the same action — Gmail convention.
// ============================================================

import { useEffect, useRef } from "react";
import { Check, RotateCcw } from "lucide-react";
import { MenuItem } from "../../ui/MenuItem.jsx";

const CLOSURE_REASON_LABEL = {
  manual: null, // staff-driven; nothing to show
  booking_confirmed_quiet: "after booking + quiet",
  stale_30d: "after 30 days quiet",
  customer_cancelled: "after cancellation",
};

// whatsapp-send closes a thread itself once the booking confirmation goes out:
// the booking reason with no closed_by, because no member of staff closed it.
function closureNote(conversation) {
  if (conversation.closure_reason === "booking_confirmed_quiet" && !conversation.closed_by) {
    return "automatically when the booking confirmation was sent";
  }
  return CLOSURE_REASON_LABEL[conversation.closure_reason];
}

export function MarkCompleteButton({ conversation, onResolve, onReopen, disabled, compact = false, asMenuItem = false, onAfterAction }) {
  const isClosed = !!conversation?.closed_at;
  const buttonRef = useRef(null);
  const closedNote = isClosed ? closureNote(conversation) : null;

  // Keyboard shortcut "E" — only fires when no input/textarea/select
  // has focus, so it doesn't hijack typing in the compose box, and never
  // from inside a modal dialog: E on a dialog's button must not resolve the
  // conversation behind it.
  useEffect(() => {
    function handler(e) {
      if (e.key !== "e" && e.key !== "E") return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const active = document.activeElement;
      if (active && ["INPUT", "TEXTAREA", "SELECT"].includes(active.tagName)) return;
      if (active && active.isContentEditable) return;
      if (active?.closest?.('[aria-modal="true"]')) return;
      if (disabled || !conversation) return;
      e.preventDefault();
      buttonRef.current?.click();
    }
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [conversation, disabled]);

  if (!conversation) return null;

  const handleClick = () => {
    if (isClosed) onReopen?.();
    else onResolve?.();
    onAfterAction?.();
  };

  const title = isClosed
    ? `Bring this conversation back into the active queue${
        closedNote ? ` (was closed ${closedNote})` : ""
      }. Shortcut: E`
    : "Mark this conversation as done and move it to Done. Shortcut: E";

  // In the thread header's More actions menu (the redesign). The row stays in
  // the DOM while the menu is closed, so the E shortcut still reaches it.
  if (asMenuItem) {
    return (
      <MenuItem
        ref={buttonRef}
        onClick={handleClick}
        disabled={disabled}
        aria-label={isClosed ? "Reopen conversation" : "Mark as done"}
        title={title}
        icon={isClosed ? <RotateCcw size={16} /> : <Check size={16} />}
      >
        {isClosed ? "Reopen" : "Mark as done"}
      </MenuItem>
    );
  }

  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={handleClick}
      disabled={disabled}
      aria-label={isClosed ? "Reopen conversation" : "Mark as done"}
      title={
        compact && "min-w-11 justify-center",
        isClosed
          ? `Bring this conversation back into the active queue${
              closedNote ? ` (was closed ${closedNote})` : ""
            }. Shortcut: E`
          : "Mark this conversation as done and move it to Done. Shortcut: E"
      }
      className={[
        // Always show the icon + text label (including on phones) so the
        // action reads as "Reopen" / "Mark complete" rather than a bare
        // icon whose meaning a sighted user has to guess.
        "inline-flex items-center gap-1 min-h-11 px-2 rounded-full text-xs font-semibold cursor-pointer motion-safe:transition-colors font-[inherit] shrink-0",
        isClosed
          ? "bg-white border border-slate-200 text-brand-ink hover:border-brand-yellow/60"
          : "bg-brand-green-50 border border-brand-green-200 text-brand-green-800 hover:bg-brand-green-100",
        "disabled:opacity-50 disabled:cursor-not-allowed",
      ].join(" ")}
    >
      {isClosed ? (
        <>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
            <path d="M21 3v5h-5" />
          </svg>
          <span className={compact ? "hidden md:inline" : undefined}>Reopen</span>
        </>
      ) : (
        <>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <polyline points="20 6 9 17 4 12" />
          </svg>
          <span className={compact ? "hidden md:inline" : undefined}>Mark as done</span>
        </>
      )}
    </button>
  );
}
