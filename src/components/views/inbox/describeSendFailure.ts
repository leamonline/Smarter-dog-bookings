import { isWindowOpen } from "./helpers.js";
import { conversationWhatsappStop, type ConversationStopInput } from "../../../engine/whatsappReenable";
import { parseMessageContent } from "./thread/messageContent";

export type FailureConversation = ConversationStopInput & { last_inbound_at?: string | null };

type FailedMessage = { error_message?: string | null; content?: string | null };
type SendFailure = {
  headline: string;
  detail: string | null;
  action: "retry" | "template" | "none";
  rawDetail: string | null;
};

function isReengagementError(raw: string | null): boolean {
  if (!raw) return false;
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.some((item: unknown) =>
      typeof item === "object" && item !== null && "code" in item && item.code === 131047);
  } catch {
    return false;
  }
}

export function describeSendFailure(
  message: FailedMessage,
  conversation: FailureConversation | null | undefined,
  now: number,
): SendFailure {
  const rawDetail = message.error_message || null;
  const reengagement = isReengagementError(rawDetail);
  const closedWindow = Boolean(conversation && !isWindowOpen(conversation.last_inbound_at, now));
  const stopped = conversationWhatsappStop(conversation).kind !== "none";
  const template = parseMessageContent(message.content).kind === "template";
  const needsTemplate = reengagement || closedWindow || template;
  return {
    headline: reengagement ? "WhatsApp didn't deliver this" : "WhatsApp didn't deliver this message.",
    detail: reengagement || closedWindow
      ? "You can only send a free message within 24 hours of the customer's last message."
      : null,
    action: stopped || !conversation ? "none" : needsTemplate ? "template" : "retry",
    rawDetail,
  };
}
