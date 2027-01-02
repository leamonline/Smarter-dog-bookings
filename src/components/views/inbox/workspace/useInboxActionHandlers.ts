/**
 * useInboxActionHandlers — the inbox's user-facing action wrappers (Debt 10).
 * Extracted from InboxWorkspaceController.jsx.
 *
 * Each handler calls the corresponding useWhatsAppInbox action and adds the
 * success / failure toast so screen-reader users hear confirmation (errors
 * that need surrounding context stay inline in the panels). Toasts go
 * through the aria-live region inside ToastProvider, so they are announced
 * without stealing focus. WhatsApp replies keep the composer's window and
 * template rules. SMS is the exception: a typed reply on an SMS thread, and
 * a retry of a failed SMS, both go through sms-send and are never handed to
 * the WhatsApp reply.
 */
import { useCallback, useRef } from "react";
import { describeSendFailure, type FailureConversation } from "../describeSendFailure";
import { textForSmsRetry } from "../thread/messageContent";
import { replySentMessage } from "../../../../engine/staffReplyHold";

/** The result shape the inbox actions share: `{ ok }` plus, per action, a
 *  human-readable `reason`, the generated `replyText`, an update `summary`
 *  or the affected `ids`. Structural so the JSX call site needs no casts. */
export interface InboxActionResult {
  ok?: boolean;
  reason?: string | null;
  code?: string;
  /** It went, but staff should know something about it. */
  notice?: string;
  replyText?: string | null;
  summary?: string | null;
  ids?: string[];
}

type Result = InboxActionResult | null | undefined | void;

/** The useWhatsAppInbox actions this hook wraps (method syntax keeps the
 *  parameters bivariant so the real, more specific signatures fit). */
export interface InboxActions {
  approveDraft(opts?: unknown): Promise<Result>;
  rejectDraft(opts?: unknown): Promise<Result>;
  sendManualReply(opts?: unknown): Promise<Result>;
  applyBookingAction(actionId: string, editedPayload?: unknown): Promise<Result>;
  rejectBookingAction(actionId: string, reason?: string): Promise<Result>;
  resolveConversation(conversationId?: string): Promise<Result>;
  reopenConversation(conversationId?: string): Promise<Result>;
  bulkResolveConversations(ids: string[]): Promise<Result>;
  bulkReopenConversations(ids: string[]): Promise<Result>;
  generateReplyForConversation(conversationId: string): Promise<Result>;
  updateNotesFromConversation(conversationId: string): Promise<Result>;
}

export interface Toast {
  show(message: string, variant?: string, action?: (() => void) | { label: string; onClick: () => void }): void;
}

/** Say a reply went, and say separately anything staff should know about it. */
export function announceSent(
  toast: Toast,
  result: { code?: string; notice?: string } | null | undefined,
  sent: string,
) {
  toast.show(replySentMessage(result, sent), "success");
  // A button keeps it up for longer than a plain confirmation.
  if (result?.notice) toast.show(result.notice, "info", { label: "OK", onClick: () => {} });
}

export interface UseInboxActionHandlersOptions {
  inbox: InboxActions;
  selectedId: string | null;
  selectedConversation?: FailureConversation | null;
  toast: Toast;
  /** Clears the per-conversation reply draft after a successful send. */
  clearDraft: (conversationId: string) => void;
  /** Refreshes the customer-context panel after "Update notes". */
  refetchCustomerContext?: () => void;
  /**
   * Sends an SMS retry. The caller supplies the open conversation's number.
   * Absent, an SMS retry is refused rather than sent on WhatsApp.
   */
  sendSms?: (args: { text: string }) => Promise<Result>;
  /** Optional explicit SMS reply route; never used for retries. */
  sendSmsReply?: (args: { text: string }) => Promise<Result>;
  /** Shared inbox lock. A retry refuses while another action holds it. */
  actionInFlight?: boolean;
  setActionInFlight?: (inFlight: boolean) => void;
}

export function useInboxActionHandlers({
  inbox,
  selectedId,
  selectedConversation,
  toast,
  clearDraft,
  refetchCustomerContext,
  sendSms,
  sendSmsReply,
  actionInFlight = false,
  setActionInFlight,
}: UseInboxActionHandlersOptions) {
  // actionInFlight updates on the next render. This ref blocks a second
  // SMS send — a typed reply or a retry — in the same turn, before that render.
  const smsSendLock = useRef(false);
  const generatingConversations = useRef(new Set<string>());
  const {
    approveDraft,
    rejectDraft,
    sendManualReply,
    applyBookingAction,
    rejectBookingAction,
    resolveConversation,
    reopenConversation,
    bulkResolveConversations,
    bulkReopenConversations,
    generateReplyForConversation,
    updateNotesFromConversation,
  } = inbox;

  const handleApproveDraft = useCallback(async (opts?: unknown) => {
    const res = await approveDraft(opts);
    if (res?.ok) announceSent(toast, res, "Reply sent");
    return res;
  }, [approveDraft, toast]);

  const handleRejectDraft = useCallback(async (opts?: unknown) => {
    const res = await rejectDraft(opts);
    if (res?.ok) toast.show("Draft rejected.", "info");
    return res;
  }, [rejectDraft, toast]);

  const handleSendManualReply = useCallback(async (opts?: unknown) => {
    const res = await sendManualReply(opts);
    if (res?.ok) announceSent(toast, res, "Reply sent");
    return res;
  }, [sendManualReply, toast]);

  // The composer's send: on success the conversation's controlled draft is
  // cleared so the box empties without a remount.
  const handleSendDraft = useCallback(async (opts?: unknown) => {
    const res = await handleSendManualReply(opts);
    if (res?.ok && selectedId) clearDraft(selectedId);
    return res;
  }, [handleSendManualReply, selectedId, clearDraft]);

  // A reply typed into the open SMS thread. The caller has already chosen
  // sms-send; this only keeps a double click or Enter from sending twice.
  // The lock is checked before actionInFlight so the duplicate, which lands
  // after setActionInFlight has re-rendered, stays quiet instead of looking
  // like a failed send.
  const handleSendSmsDraft = useCallback(async (opts?: { text?: string | null }) => {
    const text = typeof opts?.text === "string" ? opts.text.trim() : "";
    if (!text) return { ok: false, reason: "empty message" };
    if (smsSendLock.current) return { ok: true };
    if (actionInFlight) {
      return { ok: false, reason: "no conversation selected or action in flight" };
    }
    const send = sendSmsReply ?? sendSms;
    if (!send) return { ok: false, reason: "SMS reply is unavailable." };
    smsSendLock.current = true;
    setActionInFlight?.(true);
    try {
      const res = await send({ text });
      if (res?.ok) {
        announceSent(toast, res, "SMS sent");
        if (selectedId) clearDraft(selectedId);
      }
      return res;
    } finally {
      smsSendLock.current = false;
      setActionInFlight?.(false);
    }
  }, [actionInFlight, sendSms, sendSmsReply, setActionInFlight, toast, selectedId, clearDraft]);

  const handleRetryMessage = useCallback(
    async (message: { content?: string | null; channel?: string | null; error_message?: string | null }) => {
      if (message.channel !== "sms") {
        if ((message.channel ?? "whatsapp") === "whatsapp" &&
          describeSendFailure(message, selectedConversation, Date.now()).action !== "retry") {
          toast.show("This message cannot be retried as a free WhatsApp reply.", "error");
          return { ok: false };
        }
        return handleSendManualReply({ text: message.content });
      }
      if (smsSendLock.current || actionInFlight) {
        return { ok: false, reason: "no conversation selected or action in flight" };
      }
      const text = textForSmsRetry(message.content);
      if (!text || !sendSms) {
        const reason = text
          ? "SMS retry is unavailable."
          : "This SMS can't be sent again from here. Write a new text.";
        toast.show(reason, "error");
        return { ok: false, reason };
      }
      smsSendLock.current = true;
      setActionInFlight?.(true);
      try {
        const res = await sendSms({ text });
        if (res?.ok) announceSent(toast, res, "SMS sent");
        else if (res?.reason) toast.show(res.reason, "error");
        return res;
      } finally {
        smsSendLock.current = false;
        setActionInFlight?.(false);
      }
    },
    [handleSendManualReply, selectedConversation, sendSms, toast, actionInFlight, setActionInFlight],
  );

  const handleApplyBookingAction = useCallback(async (actionId: string, editedPayload?: unknown) => {
    const res = await applyBookingAction(actionId, editedPayload);
    if (res?.ok) toast.show("Booking added to Bookings", "success");
    return res;
  }, [applyBookingAction, toast]);

  const handleRejectBookingAction = useCallback(async (actionId: string, reason?: string) => {
    const res = await rejectBookingAction(actionId, reason);
    if (res?.ok) toast.show("Booking proposal rejected.", "info");
    return res;
  }, [rejectBookingAction, toast]);

  // Resolve / reopen with an undo toast. The undo button only appears for
  // the resolve path because reopen is already cheap (and on the exact same
  // button) — clicking Mark complete again returns the conversation to the
  // active queue if it was reopened in error.
  const handleResolveConversation = useCallback(async () => {
    const targetId = selectedId ?? undefined;
    const res = await resolveConversation();
    if (res?.ok) {
      toast.show("Conversation closed", "success", () => {
        void reopenConversation(targetId);
      });
    } else if (res?.reason) {
      toast.show(`Could not close: ${res.reason}`, "error");
    }
    return res;
  }, [resolveConversation, reopenConversation, selectedId, toast]);

  const handleReopenConversation = useCallback(async () => {
    const res = await reopenConversation();
    if (res?.ok) toast.show("Conversation reopened", "info");
    else if (res?.reason) toast.show(`Could not reopen: ${res.reason}`, "error");
    return res;
  }, [reopenConversation, toast]);

  // Bulk close: one round-trip closes every ticked conversation, then a
  // single undo toast reopens exactly those ids (mirrors the single-close
  // undo). No confirm modal — the undo toast is the safety net at any count.
  // Realtime echoes the closes into the list with no extra wiring.
  const handleBulkClose = useCallback(async (ids: string[]) => {
    if (ids.length === 0) return undefined;
    const res = await bulkResolveConversations(ids);
    if (res?.ok) {
      const closedIds = res.ids ?? ids;
      const n = closedIds.length;
      toast.show(
        `${n} conversation${n === 1 ? "" : "s"} closed`,
        "success",
        () => {
          void bulkReopenConversations(closedIds);
        },
      );
    } else if (res?.reason) {
      toast.show(`Could not close: ${res.reason}`, "error");
    }
    return res;
  }, [bulkResolveConversations, bulkReopenConversations, toast]);

  // Bulk reopen, for chats picked in Done. The undo closes them again.
  const handleBulkReopen = useCallback(async (ids: string[]) => {
    if (ids.length === 0) return undefined;
    const res = await bulkReopenConversations(ids);
    if (res?.ok) {
      const reopenedIds = res.ids ?? ids;
      const n = reopenedIds.length;
      toast.show(
        `${n} conversation${n === 1 ? "" : "s"} reopened`,
        "success",
        () => {
          void bulkResolveConversations(reopenedIds);
        },
      );
    } else if (res?.reason) {
      toast.show(`Could not reopen: ${res.reason}`, "error");
    }
    return res;
  }, [bulkResolveConversations, bulkReopenConversations, toast]);

  // Generate-reply (AI on demand) lives inside the compose row. It asks the
  // AI for a suggested reply and ComposePanel types the returned text into
  // the box — nothing is sent. The result is returned so ComposePanel can
  // read replyText.
  const handleGenerateReply = useCallback(async () => {
    if (!selectedId || generatingConversations.current.has(selectedId)) return undefined;
    const pending = generatingConversations.current;
    pending.add(selectedId);
    try {
      const res = await generateReplyForConversation(selectedId);
      if (res?.ok && !res.replyText) {
        toast.show("The AI didn't have a suggestion this time — give it another go", "info");
      } else if (!res?.ok && res?.reason) {
        toast.show(`Could not generate: ${res.reason}`, "error");
      }
      return res;
    } finally {
      pending.delete(selectedId);
    }
  }, [generateReplyForConversation, selectedId, toast]);

  // "Update notes" — AI reads the thread and appends durable customer notes
  // + dog grooming requests to their records (nothing is sent). On success,
  // refresh the panel so new dog groom-notes show straight away. Returns the
  // result so the panel button can manage its busy state.
  const handleUpdateNotes = useCallback(async () => {
    if (!selectedId) return undefined;
    const res = await updateNotesFromConversation(selectedId);
    if (res?.ok) {
      toast.show(res.summary ?? "Notes updated", "success");
      refetchCustomerContext?.();
    } else if (res?.reason) {
      toast.show(`Could not update notes: ${res.reason}`, "error");
    }
    return res;
  }, [updateNotesFromConversation, selectedId, toast, refetchCustomerContext]);

  return {
    approveDraft: handleApproveDraft,
    rejectDraft: handleRejectDraft,
    sendManualReply: handleSendManualReply,
    sendDraft: handleSendDraft,
    sendSmsDraft: handleSendSmsDraft,
    retryMessage: handleRetryMessage,
    applyBookingAction: handleApplyBookingAction,
    rejectBookingAction: handleRejectBookingAction,
    resolveConversation: handleResolveConversation,
    reopenConversation: handleReopenConversation,
    bulkClose: handleBulkClose,
    bulkReopen: handleBulkReopen,
    generateReply: handleGenerateReply,
    updateNotes: handleUpdateNotes,
  };
}
