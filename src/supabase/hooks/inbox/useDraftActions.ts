// useDraftActions — the three reply-side callbacks on the inbox
// thread:
//
//   approveDraft({ editedText })
//     POSTs the (optionally edited) draft via the whatsapp-send edge
//     function. On success: clears the local draft + flips the
//     conversation's has_pending_draft amber dot off.
//
//   rejectDraft({ reason })
//     UPDATEs whatsapp_drafts: state='rejected'. Reason is optional,
//     trimmed, capped at 500 chars.
//
//   sendManualReply({ text })
//     The compose-box path — no AI draft involved.
//     whatsapp-send (mode:'manual') handles the 24h window check
//     and persists the outbound message.
//
// Pulled out of useWhatsAppInbox so each path is testable in
// isolation. Takes setters + refs from the monolith — same plumbing
// pattern as useAIModeControls / useBookingActionDecisions.
import { useCallback } from "react";
import type { Dispatch, MutableRefObject, SetStateAction } from "react";
import { supabase } from "../../client";
import { logger } from "../../../lib/logger";
import { NO_ANSWER, sendReplyThroughFunction } from "../../staffReplies";
import { SEND_FUNCTION_PATH } from "./helpers";

/** The draft fields this hook reads; the thread holds the full whatsapp_drafts row. */
export interface PendingDraft {
  id: string;
}

/** The conversation fields this hook writes; the list holds richer objects. */
export interface DraftConversation {
  id: string;
  has_pending_draft?: boolean | null;
}

/** whatsapp-send's JSON body: `error` on a handled failure, otherwise the send result. */
interface SendFunctionResponse {
  error?: string;
  code?: string;
  warnings?: string[];
  [key: string]: unknown;
}

export type DraftActionResult =
  | { ok: true; code?: string; notice?: string; result?: SendFunctionResponse | null }
  | { ok: false; reason?: string; outcome?: string; code?: string; detail?: unknown };

export interface UseDraftActionsArgs<D extends PendingDraft, C extends DraftConversation> {
  draft: D | null | undefined;
  actionInFlight: boolean;
  selectedId: string | null | undefined;
  setActionInFlight: (inFlight: boolean) => void;
  setDraft: Dispatch<SetStateAction<D | null>>;
  setConversations: Dispatch<SetStateAction<C[]>>;
  selectedIdRef: MutableRefObject<string | null | undefined>;
  /** For the messages on screen; a caller showing a different set passes its own. */
  replyToken?: string | null;
  /** Runs before the buttons unlock, so the next reply starts from a fresh thread. */
  afterReply?: (result: DraftActionResult) => Promise<void> | void;
}

export interface UseDraftActionsResult {
  approveDraft: (args?: { editedText?: string | null; freshnessToken?: string | null }) => Promise<DraftActionResult>;
  rejectDraft: (args?: { reason?: string | null }) => Promise<DraftActionResult>;
  sendManualReply: (args?: { text?: string | null; freshnessToken?: string | null }) => Promise<DraftActionResult>;
}

/** A send that threw after it started may have gone. */
function sendFailure(err: unknown, started: boolean): DraftActionResult {
  return started ? { ok: false, outcome: "unknown", reason: NO_ANSWER } : failure(err);
}

function failure(err: unknown): DraftActionResult {
  return { ok: false, reason: err instanceof Error ? err.message : String(err) };
}

export function useDraftActions<D extends PendingDraft, C extends DraftConversation>({
  draft,
  actionInFlight,
  selectedId,
  setActionInFlight,
  setDraft,
  setConversations,
  selectedIdRef,
  replyToken,
  afterReply,
}: UseDraftActionsArgs<D, C>): UseDraftActionsResult {
  const sendReply = useCallback(async (
    body: Record<string, unknown>,
    freshnessToken: string | null | undefined,
    op: string,
    onSent?: () => void,
  ): Promise<DraftActionResult> => {
    setActionInFlight(true);
    let started = false;
    try {
      let result: DraftActionResult;
      try {
        if (!supabase) throw new Error("Not connected");
        started = true;
        const { data, ...answer } = await sendReplyThroughFunction<SendFunctionResponse>(
          supabase, SEND_FUNCTION_PATH, body, { freshnessToken, fallback: "Send failed" },
        );
        result = answer.ok ? { ...answer, result: data } : { ...answer, detail: data };
      } catch (err) {
        logger.error(`${op} failed`, err, { tags: { hook: "useDraftActions", op } });
        result = sendFailure(err, started);
      }
      if (result.ok) onSent?.();
      await afterReply?.(result);
      return result;
    } finally {
      setActionInFlight(false);
    }
  }, [setActionInFlight, afterReply]);

  const approveDraft = useCallback(async (
    { editedText, freshnessToken = replyToken }: { editedText?: string | null; freshnessToken?: string | null } = {},
  ): Promise<DraftActionResult> => {
    if (!draft || actionInFlight) {
      return { ok: false, reason: "no draft or action in flight" };
    }
    return sendReply(
      { mode: "draft", draft_id: draft.id, ...(editedText ? { edited_text: editedText } : {}) },
      freshnessToken,
      "approveDraft",
      () => {
        // Staff may be looking at the next customer's draft by now.
        setDraft((shown) => (shown?.id === draft.id ? null : shown));
        setConversations((prev) =>
          prev.map((c) => (c.id === selectedId ? { ...c, has_pending_draft: false } : c)),
        );
      },
    );
  }, [draft, actionInFlight, selectedId, replyToken, sendReply, setDraft, setConversations]);

  const rejectDraft = useCallback(async ({ reason }: { reason?: string | null } = {}): Promise<DraftActionResult> => {
    if (!draft || actionInFlight) return { ok: false };
    setActionInFlight(true);
    try {
      if (!supabase) throw new Error("Not connected");
      const trimmed = typeof reason === "string" ? reason.trim() : "";
      const { error } = await supabase
        .from("whatsapp_drafts")
        .update({
          state: "rejected",
          decided_at: new Date().toISOString(),
          rejected_reason: trimmed ? trimmed.slice(0, 500) : null,
        })
        .eq("id", draft.id)
        .eq("state", "pending");
      if (error) throw error;
      setDraft(null);
      setConversations((prev) =>
        prev.map((c) =>
          c.id === selectedIdRef.current ? { ...c, has_pending_draft: false } : c,
        ),
      );
      return { ok: true };
    } catch (err) {
      logger.error("rejectDraft failed", err, {
        tags: { hook: "useDraftActions", op: "rejectDraft" },
      });
      return failure(err);
    } finally {
      setActionInFlight(false);
    }
  }, [draft, actionInFlight, setActionInFlight, setDraft, setConversations, selectedIdRef]);

  const sendManualReply = useCallback(async (
    { text, freshnessToken = replyToken }: { text?: string | null; freshnessToken?: string | null } = {},
  ): Promise<DraftActionResult> => {
    if (!selectedId || actionInFlight) {
      return { ok: false, reason: "no conversation selected or action in flight" };
    }
    const trimmed = typeof text === "string" ? text.trim() : "";
    if (!trimmed) return { ok: false, reason: "empty message" };
    return sendReply(
      { mode: "manual", conversation_id: selectedId, text: trimmed },
      freshnessToken,
      "sendManualReply",
    );
  }, [selectedId, actionInFlight, replyToken, sendReply]);

  return { approveDraft, rejectDraft, sendManualReply };
}
