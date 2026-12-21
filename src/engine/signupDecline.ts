// ============================================================
// src/engine/signupDecline.ts
//
// Pure rules for declining a "Join the Pack" signup: the text staff are
// offered, whether that number may be texted at all, and what the send
// function's answer means. Nothing here sends anything.
// ============================================================

import { blockReason, blockText } from "../../supabase/functions/_shared/channelPolicy";

/** Audit name written beside the text in the inbox thread. */
export const DECLINE_TEMPLATE_NAME = "signup_declined_sms";
/** sms-send refuses anything longer. */
export const DECLINE_TEXT_MAX = 2000;

export interface DeclineContact {
  name: string;
  phone: string | null;
  smsOptedOut?: boolean;
  activeDogs: readonly { name: string }[];
}

function listNames(names: readonly string[]): string {
  if (names.length < 2) return names[0] ?? "";
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

/** The suggested wording. Staff see it, can rewrite it, and choose to send it. */
export function defaultDeclineText({ name, activeDogs }: Pick<DeclineContact, "name" | "activeDogs">): string {
  const first = name === "Unnamed customer" ? "there" : name.trim().split(/\s+/)[0] || "there";
  const dogs = listNames(activeDogs.map((dog) => dog.name).filter((dog) => dog && dog !== "Unnamed dog"));
  return `Hi ${first}, thanks for signing up with Smarter Dog Grooming. ` +
    `We're sorry, but we can't take ${dogs || "your dog"} on at the moment. ` +
    "Thank you for thinking of us.";
}

/** Why this customer can't be texted, or null when they can. */
export function declineTextBlock(contact: Pick<DeclineContact, "phone" | "smsOptedOut">): string | null {
  const reason = blockReason({ phone: contact.phone, sms_opted_out: contact.smsOptedOut }, "sms");
  return reason ? blockText("sms", reason) : null;
}

export type DeclineTextOutcome =
  | { status: "accepted"; recorded: boolean }
  | { status: "not_sent"; detail: string }
  | { status: "unknown" };

/**
 * What sms-send's answer means. Only a clear refusal counts as "not sent":
 * anything unclear is "unknown", because offering another send could text
 * someone twice (docs/send-outcomes.md).
 */
export function declineTextOutcome(
  status: number | undefined,
  reply: { ok?: unknown; outcome?: unknown; recorded?: unknown; detail?: unknown; error?: unknown } | null | undefined,
): DeclineTextOutcome {
  if (reply?.ok === true) return { status: "accepted", recorded: reply.recorded !== false };
  const refused = status !== undefined && status >= 400 && status < 500;
  if (reply?.outcome === "not_sent" || (refused && reply?.outcome == null)) {
    const detail = [reply?.detail, reply?.error].find((value): value is string => typeof value === "string" && value !== "");
    return { status: "not_sent", detail: detail ?? "The text was refused." };
  }
  return { status: "unknown" };
}
