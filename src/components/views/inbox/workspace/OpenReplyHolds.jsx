// Every reply whose outcome is unclear, in one place (#1694). The inbox list is
// a list of chats, so a hold on someone with no chat in it would otherwise be
// out of reach. Shown only while there is one. Rules: docs/staff-reply-holds.md.
import { useEffect, useId, useRef, useState } from "react";
import { PauseCircle } from "lucide-react";
import { Button } from "../../../ui";
import { ModalShell } from "../../../ui/ModalShell.jsx";
import { useStaffReplyHolds } from "../../../../supabase/hooks/useStaffReplyHolds";
import { StaffReplyHoldCard } from "../thread/StaffReplyHoldCard.jsx";

export function OpenReplyHolds({ conversations, isOwner = false, refreshKey, onOpenChat, onSettled }) {
  const { holds, loadFailed, busy, act, refresh } = useStaffReplyHolds({ all: true, refreshKey });
  const [open, setOpen] = useState(false);
  const [said, setSaid] = useState("");
  const titleId = useId();
  // True while the keyboard is on the opening button. That goes with the last
  // hold, which can be after the list was closed, so a line stands in for it and
  // the keyboard is not dropped at the top of the page.
  const [standIn, setStandIn] = useState(false);
  const openerRef = useRef(null);
  const titleRef = useRef(null);
  // Staff may be in another chat by the time an action is saved.
  const onSettledRef = useRef(onSettled);
  useEffect(() => { onSettledRef.current = onSettled; }, [onSettled]);

  const showStandIn = holds.length === 0 && standIn && !open;
  useEffect(() => { if (showStandIn) openerRef.current?.focus(); }, [showStandIn]);

  if (holds.length === 0 && !open && !standIn && !loadFailed) return null;

  const chatFor = (hold) => conversations.find((row) => row.id === hold.conversationId)
    ?? conversations.find((row) => hold.humanId && row.human_id === hold.humanId);

  function close() {
    setOpen(false);
    setStandIn(true);
  }

  async function handleAction(action, hold, words) {
    const result = await act(action, hold, words);
    setSaid(result.ok || result.closed ? result.message : "");
    if (result.ok || result.closed) onSettledRef.current?.();
    // The button that had focus went with the card.
    if (result.closed) requestAnimationFrame(() => titleRef.current?.focus());
    return result;
  }

  return (
    <>
      {holds.length > 0 && (
        <Button
          ref={openerRef}
          variant="quiet"
          size="sm"
          className="min-h-11 w-full justify-start bg-brand-mustard-tint! text-brand-ink"
          onFocus={() => setStandIn(true)}
          // Switching to another window blurs it too, but leaves it active.
          onBlur={(event) => { if (document.activeElement !== event.currentTarget) setStandIn(false); }}
          onClick={() => { setSaid(""); setStandIn(false); setOpen(true); }}
        >
          <PauseCircle size={16} aria-hidden="true" className="shrink-0" />
          {holds.length === 1 ? "1 reply to check" : `${holds.length} replies to check`}
        </Button>
      )}
      {holds.length === 0 && standIn && (
        <p ref={openerRef} tabIndex={-1} className="text-sm text-ink-muted" onBlur={() => setStandIn(false)}>
          No replies left to check.
        </p>
      )}
      {holds.length === 0 && !open && !standIn && loadFailed && (
        <div className="flex items-center justify-between gap-2 text-sm text-brand-ink">
          <p role="status">We couldn’t check for replies to settle.</p>
          <Button variant="link" size="sm" onClick={() => { void refresh(); }}>Try again</Button>
        </div>
      )}
      {open && (
        <ModalShell
          onClose={close}
          titleId={titleId}
          returnFocusRef={openerRef}
          widthClass="w-[min(560px,95vw)]"
          header={(
            <div className="flex items-start justify-between gap-3 px-4 py-3">
              <div>
                <h2 id={titleId} ref={titleRef} tabIndex={-1} className="font-display text-lg font-bold text-brand-ink">Replies to check</h2>
                <p className="text-sm text-ink-muted">Settle these before you reply to the customer again.</p>
              </div>
              <Button variant="quiet" size="sm" onClick={close}>Close</Button>
            </div>
          )}
        >
          <p role="status" className={said ? "px-4 pb-2 text-sm font-semibold text-brand-ink" : "sr-only"}>{said}</p>
          {holds.length === 0 && <p className="px-4 pb-4 text-sm text-brand-ink">Nothing left to check.</p>}
          <ul className="space-y-3">
            {holds.map((hold) => {
              const chat = chatFor(hold);
              return (
                <li key={hold.attemptId}>
                  <div className="flex items-center justify-between gap-2 px-4 py-1">
                    <p className="min-w-0 break-words font-bold text-brand-ink">{hold.customerName ?? "Customer not known"}</p>
                    {chat && (
                      <Button variant="link" size="sm" onClick={() => { setOpen(false); onOpenChat(chat.id); }}>Open chat</Button>
                    )}
                  </div>
                  <StaffReplyHoldCard hold={hold} isOwner={isOwner} busy={busy} onAction={handleAction} />
                </li>
              );
            })}
          </ul>
        </ModalShell>
      )}
    </>
  );
}
