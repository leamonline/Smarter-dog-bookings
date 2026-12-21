// ============================================================
// supabase/functions/_shared/awaitingReply.ts
//
// The one rule for "this customer is awaiting a reply". The navigation badge,
// Today, the Bookings inbox panel, the Inbox view and the dashboard summary
// all count with it, so they can never disagree about what they are counting.
//
// Owner decision, 21 December 2026: the last message is from the customer,
// staff have not replied (read or unread), and that message is no more than
// 14 days old. Older chats stay in the Inbox; they are just not counted.
//
// Two chats are never awaiting: one staff marked done, and one whose number
// said STOP, because WhatsApp refuses any reply to it.
//
// Shared by the browser and the Edge Functions (like channelPolicy.ts).
// ============================================================

export const AWAITING_REPLY_MAX_AGE_DAYS = 14;
const MAX_AGE_MS = AWAITING_REPLY_MAX_AGE_DAYS * 24 * 60 * 60 * 1000;

export interface AwaitingReplyInput {
  channel?: string | null;
  closed_at?: string | null;
  last_inbound_at?: string | null;
  last_outbound_at?: string | null;
  last_message_direction?: string | null;
  human_id?: string | null;
  whatsapp_opted_out_at?: string | null;
  humans?: { whatsapp_opted_out?: boolean | null } | null;
}

/** The columns a query must select for isAwaitingReply to be exact. */
export const AWAITING_REPLY_COLUMNS =
  "id, channel, closed_at, last_inbound_at, last_outbound_at, last_message_direction, human_id, whatsapp_opted_out_at";

/** The customer wrote last, however long ago. */
export function customerWroteLast(conv: AwaitingReplyInput | null | undefined): boolean {
  if (!conv?.last_inbound_at || conv.closed_at) return false;
  if (conv.last_message_direction) return conv.last_message_direction === "inbound";
  // Rows older than the last-message columns: compare the two times instead.
  if (!conv.last_outbound_at) return true;
  return Date.parse(conv.last_inbound_at) > Date.parse(conv.last_outbound_at);
}

/** The oldest customer message that still counts, for a query's lower bound. */
export function awaitingReplyCutoff(nowMs: number): string {
  return new Date(nowMs - MAX_AGE_MS).toISOString();
}

function isStopped(conv: AwaitingReplyInput): boolean {
  if ((conv.channel ?? "whatsapp") !== "whatsapp") return false;
  return Boolean(conv.whatsapp_opted_out_at)
    || (Boolean(conv.human_id) && conv.humans?.whatsapp_opted_out === true);
}

export function isAwaitingReply(
  conv: AwaitingReplyInput | null | undefined,
  nowMs: number = Date.now(),
): boolean {
  if (!conv || !customerWroteLast(conv) || isStopped(conv)) return false;
  const age = nowMs - Date.parse(conv.last_inbound_at as string);
  // Exactly 14 days still counts ("no more than 14 days old").
  return Number.isFinite(age) && age <= MAX_AGE_MS;
}
