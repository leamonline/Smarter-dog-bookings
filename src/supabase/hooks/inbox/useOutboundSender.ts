// useOutboundSender — staff-initiated message sends from the inbox
// header's "New message" composer. Decoupled from the rest of the
// inbox hook because the conversation context is supplied by the
// picker (humanId + phoneE164) rather than read from the currently
// selected thread.
//
// Returns:
//   sendOutboundSMS({ humanId, phoneE164, text })
//     → { ok: true, conversations } | { ok: false, reason: string }
//   sendOutboundTemplate({ humanId, phoneE164, template, paramValues })
//     → { ok: true, conversations } | { ok: false, reason: string }
//
// Both refetch the conversation list on success so the newly-upserted
// conversation shows up immediately (the realtime channel also fires,
// but the explicit refetch keeps the post-send navigation
// synchronous).
import { useCallback } from "react";
import { supabase } from "../../client";
import { buildTemplateParams } from "../../../constants/whatsappTemplates.js";
import { SEND_FUNCTION_PATH, invokeWithSessionRetry, parseSupabaseFunctionError } from "./helpers";
import { fetchReplyToken, sendReplyThroughFunction } from "../../staffReplies";
import type { InboxActionResult } from "./helpers";

/** The subset of a WHATSAPP_TEMPLATES entry a send needs (the picker passes the whole entry). */
export interface OutboundTemplate {
  name: string;
  language: string;
  params: ReadonlyArray<{ key: string }>;
}

export interface OutboundSmsArgs {
  humanId?: string | null;
  phoneE164: string | null | undefined;
  text: string | null | undefined;
  /** Existing SMS conversation. Omitted, sms-send finds or creates one by number. */
  conversationId?: string | null;
  /** For the messages on screen. Leave out when none are shown (a new message). */
  freshnessToken?: string | null;
}

export interface OutboundTemplateArgs {
  humanId?: string | null;
  phoneE164: string | null | undefined;
  template: OutboundTemplate | null | undefined;
  paramValues: Record<string, string | undefined>;
}

/** `conversations` is whatever the inbox's refreshList resolves to. */
export type OutboundSendResult<C> = InboxActionResult<{ conversations: C }>;

export interface UseOutboundSenderResult<C> {
  sendOutboundSMS: (args: OutboundSmsArgs) => Promise<OutboundSendResult<C>>;
  sendOutboundTemplate: (args: OutboundTemplateArgs) => Promise<OutboundSendResult<C>>;
}

export function useOutboundSender<C>({
  refreshList,
  findSmsThread,
  afterReply,
}: {
  refreshList: () => C | Promise<C>;
  /** The text thread already open for a number, which sms-send will use. */
  findSmsThread?: (phoneE164: string) => { id: string; human_id?: string | null } | undefined;
  /** Runs before the send resolves, so the next reply starts from a fresh thread. */
  afterReply?: (result: { ok: boolean; outcome?: string; code?: string }) => Promise<void> | void;
}): UseOutboundSenderResult<C> {
  const sendOutboundSMS = useCallback(
    async ({ humanId, phoneE164, text, conversationId, freshnessToken }: OutboundSmsArgs): Promise<OutboundSendResult<C>> => {
      if (!phoneE164 || !text) {
        return { ok: false, reason: "missing recipient or text" };
      }
      if (!supabase) return { ok: false, reason: "Not connected" };
      // A new message shows no thread to be out of date with, so its token is
      // taken now. It must name the thread sms-send will pick: a shared number's
      // thread can belong to someone else in the household.
      let token = freshnessToken;
      if (token === undefined) {
        const thread = findSmsThread?.(phoneE164);
        token = await fetchReplyToken(supabase, thread?.human_id ? { conversationId: thread.id } : { humanId });
      }
      const result = await sendReplyThroughFunction(supabase, "sms-send", {
        mode: "manual",
        to: phoneE164,
        text,
        human_id: humanId ?? null,
        ...(conversationId ? { conversation_id: conversationId } : {}),
      }, { freshnessToken: token, fallback: "SMS send failed" });
      await afterReply?.(result);
      if (!result.ok) {
        const { data: _data, ...failure } = result;
        return failure;
      }
      const conversations = await refreshList();
      return { ok: true, ...(result.code ? { code: result.code } : {}), conversations };
    },
    [refreshList, findSmsThread, afterReply],
  );

  const sendOutboundTemplate = useCallback(
    async ({ humanId, phoneE164, template, paramValues }: OutboundTemplateArgs): Promise<OutboundSendResult<C>> => {
      if (!phoneE164 || !template) {
        return { ok: false, reason: "missing recipient or template" };
      }
      if (!supabase) return { ok: false, reason: "Not connected" };
      const params = buildTemplateParams(template, paramValues);
      const { error } = await invokeWithSessionRetry(supabase, SEND_FUNCTION_PATH, {
        body: {
          mode: "template",
          to: phoneE164,
          template_name: template.name,
          language: template.language,
          params,
          human_id: humanId ?? null,
        },
      });
      if (error) {
        const detail = await parseSupabaseFunctionError(error, "Template send failed");
        return { ok: false, reason: detail };
      }
      const conversations = await refreshList();
      return { ok: true, conversations };
    },
    [refreshList],
  );

  return { sendOutboundSMS, sendOutboundTemplate };
}
