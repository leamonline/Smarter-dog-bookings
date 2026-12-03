/**
 * What an inbox SMS retry may hand to sms-send.
 *
 * A phone is required: without one there is nothing to text. The conversation
 * id is included only when the open thread is the SMS thread, so the new row
 * is never written onto the WhatsApp conversation.
 */

export interface SmsRetryConversation {
  phone_e164?: string | null;
  human_id?: string | null;
  channel?: string | null;
}

export interface SmsRetryArgs {
  phoneE164: string;
  humanId: string | null;
  text: string;
  conversationId: string | null;
}

export function smsRetryArgs(
  conversation: SmsRetryConversation | null | undefined,
  selectedId: string | null | undefined,
  text: string,
): SmsRetryArgs | null {
  const phoneE164 = typeof conversation?.phone_e164 === "string" ? conversation.phone_e164.trim() : "";
  if (!phoneE164) return null;
  return {
    phoneE164,
    humanId: conversation?.human_id ?? null,
    text,
    conversationId: conversation?.channel === "sms" && selectedId ? selectedId : null,
  };
}

export function dispatchSmsRetry(
  conversation: SmsRetryConversation | null | undefined,
  selectedId: string | null | undefined,
  text: string,
  send: (args: SmsRetryArgs) => Promise<{ ok?: boolean; reason?: string }>,
): Promise<{ ok?: boolean; reason?: string }> {
  const args = smsRetryArgs(conversation, selectedId, text);
  if (!args) return Promise.resolve({ ok: false, reason: "missing recipient or text" });
  return send(args);
}
