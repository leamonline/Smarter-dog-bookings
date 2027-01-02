/**
 * What the hold card says (#1694). Pure: no React, no Supabase.
 *
 * A hold keeps three facts apart: what our sender did, what the provider
 * answered, and whether the message arrived. They are never merged into one
 * "sent" label, because acceptance is not delivery.
 * Rules: docs/staff-reply-holds.md.
 */

export type HoldChannel = "whatsapp" | "sms" | "app";

export interface StaffReplyHoldEvent {
  at: string;
  kind: string;
  by: string | null;
  note: string | null;
  facts: Record<string, unknown>;
}

export interface StaffReplyHold {
  attemptId: string;
  requestId: string;
  channel: HoldChannel;
  kind: "typed" | "draft";
  humanId: string | null;
  conversationId: string | null;
  /** The customer's name, or the number when nobody is linked to it. */
  customerName: string | null;
  body: string | null;
  staffName: string | null;
  createdAt: string;
  sender: string;
  provider: string;
  delivery: string;
  canStop: boolean;
  canConfirm: boolean;
  /** When the owner may accept the risk. Null when that route does not apply. */
  ownerExitFrom: string | null;
  history: StaffReplyHoldEvent[];
}

export const HOLD_NOTE_MAX = 500;

/** The same reply was asked about twice. It was sent once, the first time. */
export const ALREADY_HANDLED = "reply_already_handled";

/** What to tell staff when a send comes back as done. */
export function replySentMessage(result: { code?: string } | null | undefined, sent: string): string {
  return result?.code === ALREADY_HANDLED
    ? "That reply had already been sent, so it wasn’t sent again. To send the same words as a new message, write them again"
    : sent;
}

/**
 * A reply that went, but left something for staff to know. Never a reason to
 * send again. Null for warnings staff can do nothing about.
 * Codes: docs/send-outcomes.md.
 */
export function sentNotice(warnings: readonly string[] | null | undefined): string | null {
  const notShown = warnings?.some((code) => code === "message_not_recorded" || code === "conversation_unavailable");
  const stillHeld = warnings?.includes("hold_not_released");
  // A shared number is normal here, so a chat "linked to another customer" is only a
  // fault when this customer's own number could not be compared with it.
  const wrongPerson = warnings?.includes("conversation_human_conflict")
    && warnings.some((code) => code === "human_phone_invalid" || code === "human_not_found");
  const wrongNumber = warnings?.some((code) => code === "human_phone_mismatch" || code === "conversation_phone_mismatch");
  const oldDrafts = warnings?.includes("draft_supersede_failed");
  const undelivered = warnings?.includes("delivery_not_recorded");
  if (!notShown && !stillHeld && !wrongNumber && !oldDrafts && !undelivered && !wrongPerson) return null;
  const what = [
    wrongNumber ? "went to a different number from the one on this customer or chat" : "",
    wrongPerson ? "went to a chat linked to someone else" : "",
    undelivered ? "may not have arrived, and they may have opted out of texts" : "",
    notShown ? "may not show in the chat" : "",
    stillHeld ? "is still held, so other replies to this customer will be refused until you settle it" : "",
    oldDrafts ? "may have left older suggested replies waiting, so read those before you approve one" : "",
  ].filter(Boolean).join(", and it ");
  return `That reply was sent, but it ${what}. Don’t send it again.`;
}

const CHANNEL_NAMES: Record<HoldChannel, string> = { whatsapp: "WhatsApp", sms: "Text message", app: "App message" };
const PROVIDER_NAMES: Record<HoldChannel, string> = { whatsapp: "WhatsApp", sms: "Text provider", app: "App" };

export function holdChannelName(channel: HoldChannel): string {
  return CHANNEL_NAMES[channel];
}

export function holdHeadline(hold: StaffReplyHold): string {
  if (hold.canStop) return "This reply has not gone yet";
  if (!hold.canConfirm) return "We can’t tell if this reply was sent";
  const provider = PROVIDER_NAMES[hold.channel];
  if (hold.delivery === "delivered") return "This reply arrived";
  if (hold.delivery === "failed") return `${provider} accepted this reply but couldn’t deliver it`;
  return `${provider} accepted this reply`;
}

export function holdAdvice(hold: StaffReplyHold): string {
  const next = hold.canStop
    ? "Stop it to send something else."
    : hold.canConfirm
      ? "Confirm this to carry on."
      : "Don’t send it again yet: they could get it twice.";
  return `${next} Other replies to this customer are held until this is settled. You can still phone them.`;
}

export function holdAuthor(hold: StaffReplyHold): string {
  if (hold.kind === "typed") return `Typed by ${hold.staffName ?? "staff"}`;
  return hold.staffName ? `AI draft approved by ${hold.staffName}` : "Automatic AI draft";
}

const SENDER: Record<string, string> = {
  claimed: "Waiting to send",
  permitted: "May still be sending",
  finished: "Finished",
  stopped: "Stopped before it went",
};
const PROVIDER: Record<string, string> = {
  not_called: "Not contacted yet",
  unknown: "No clear answer",
  refused: "Refused it",
  accepted: "Accepted it",
  stored: "Saved it",
};
const DELIVERY: Record<string, string> = {
  unknown: "Not known",
  delivered: "Delivered",
  failed: "Not delivered",
};

/** The three facts, each with its own name and answer in words. */
export function holdFacts(hold: StaffReplyHold): { label: string; value: string }[] {
  return [
    { label: "Our system", value: SENDER[hold.sender] ?? "Not known" },
    { label: PROVIDER_NAMES[hold.channel], value: PROVIDER[hold.provider] ?? "Not known" },
    { label: "Delivery", value: DELIVERY[hold.delivery] ?? "Not known" },
  ];
}

const SAYS: Record<string, string> = {
  accepted: "accepted it",
  refused: "refused it",
  unknown: "gave no clear answer",
  stored: "saved it",
  delivered: "delivered it",
  failed: "couldn’t deliver it",
};

/** One line of history in words. A kind this version does not know is left generic. */
export function holdEventText(event: StaffReplyHoldEvent, channel: HoldChannel): string {
  const who = event.by ?? "Staff";
  const provider = PROVIDER_NAMES[channel];
  const says = SAYS[String(event.facts.says ?? "")];
  switch (event.kind) {
    case "claimed": return event.by ? `${who} pressed Send` : "The reply was started";
    case "permitted": return `The reply was handed to ${provider}`;
    case "provider_answer": return says ? `${provider} ${says}` : `${provider} answered`;
    case "receipt": return says ? `Receipt: ${provider} ${says}` : `${provider} sent a receipt`;
    case "conflict": return "Two answers about this reply disagree";
    case "note": return `${who} added a note`;
    case "owner_review": return `${who} asked the owner to look`;
    default: return "Something else was recorded";
  }
}

export function ownerAsked(hold: StaffReplyHold): boolean {
  return hold.history.some((event) => event.kind === "owner_review");
}

export type OwnerExit = "not_offered" | "too_soon" | "open";

/** The owner route is for an outcome nobody can establish, so never beside Stop or Confirm. */
export function ownerExit(hold: StaffReplyHold, nowMs: number): OwnerExit {
  if (hold.canStop || hold.canConfirm || !hold.ownerExitFrom) return "not_offered";
  return nowMs >= Date.parse(hold.ownerExitFrom) ? "open" : "too_soon";
}

/** What the owner is accepting, in full, before they do it. */
export function ownerExitWarning(hold: StaffReplyHold): string {
  const stillGoing = hold.sender === "finished"
    ? ""
    : " Our system never said it had finished, so it may not have gone yet and could still go out.";
  return `The first reply may still arrive, so this customer could get two messages.${stillGoing} `
    + "It will stay recorded as unknown, with your name, the time and your reason.";
}

export interface HoldThreadMessage {
  id?: string | null;
  direction?: string | null;
  content?: string | null;
  sent_at?: string | null;
}

/**
 * Messages that went out after the held reply began. Everything typed is held,
 * so these are reminders, notices and the like. A message with the held words is
 * left out: it could be the reply itself.
 */
export function otherMessagesSince<M extends HoldThreadMessage>(
  messages: readonly M[],
  hold: StaffReplyHold,
  limit = 3,
): M[] {
  const from = Date.parse(hold.createdAt);
  const words = hold.body?.trim();
  return messages
    .filter((message) => message.direction === "outbound"
      && message.sent_at && Date.parse(message.sent_at) >= from
      && message.content?.trim() !== words)
    .slice(-limit);
}
