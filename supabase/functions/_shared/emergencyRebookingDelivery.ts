// Emergency Rebooking: what an invitation message is, and the two hooks the
// senders (whatsapp-send, sms-send) run around the provider call.
//
// The invitation link carries a private token. It goes to the provider and to
// the customer only: the recorded copy of a sent text has it replaced, and no
// log line here ever names it.
import type { SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2";

export const EMERGENCY_TEMPLATE_NAME = "emergency_rebooking_invite_v1";
export const EMERGENCY_TEMPLATE_LANGUAGE = "en_GB";
export const EMERGENCY_SMS_TEMPLATE_NAME = "emergency_rebooking_invite_sms";
export const EMERGENCY_ATTEMPT_INACTIVE = "emergency_attempt_inactive";

// Must match the seeded whatsapp_templates row exactly: the notifier will not
// use WhatsApp unless the approved template says precisely this.
export const EMERGENCY_TEMPLATE_BODY =
  "Hi {{1}},\n\nUnfortunately, due to an unexpected closure, we need to rearrange {{2}}'s grooming appointment on {{3}}.\n\nWe're sorry for the inconvenience.\n\nWe've reserved alternative appointments especially for affected customers.\n\nPlease use your secure link to choose a suitable replacement.\n\nSmarter Dog Grooming Salon";
export const EMERGENCY_TEMPLATE_BUTTON_URL = "https://smarterdog.co.uk/book/rebook/{{1}}";

export const REBOOK_LINK_BASE = "https://smarterdog.co.uk/book/rebook/";
const TOKEN = /^[A-Za-z0-9_-]{24,128}$/;
const UUID = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
const LINK = /https:\/\/smarterdog\.co\.uk\/book\/rebook\/[A-Za-z0-9_-]+/g;

export interface EmergencyAttempt {
  closureId: string;
  attemptId: string;
  invitationId: string;
}

export function isInvitationToken(value: unknown): value is string {
  return typeof value === "string" && TOKEN.test(value);
}

export function isEmergencyAttempt(value: unknown): value is EmergencyAttempt {
  if (!value || typeof value !== "object") return false;
  const a = value as Record<string, unknown>;
  return [a.closureId, a.attemptId, a.invitationId].every((v) => typeof v === "string" && UUID.test(v));
}

/** 32 random bytes as base64url: 43 characters, inside the verifier's 24–128. */
export function generateInvitationToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export async function hashInvitationToken(token: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function rebookLink(token: string): string {
  return `${REBOOK_LINK_BASE}${token}`;
}

/** The copy of a sent text that may be stored or returned: the link's token is gone. */
export function redactInvitationLinks(text: string): string {
  return text.replace(LINK, `${REBOOK_LINK_BASE}[link]`);
}

/**
 * whatsapp-send's gate. An emergency attempt is internal-only, uses exactly the
 * invitation template, and carries a well-formed token for the button. A button
 * parameter is never accepted on any other send.
 */
export function isValidEmergencyAttempt(
  parsed: { mode?: string; template_name?: string; language?: string; emergency_attempt?: unknown; button_url_param?: unknown },
  internal: boolean,
): boolean {
  const claimsEmergency = "emergency_attempt" in parsed || "button_url_param" in parsed ||
    parsed.template_name === EMERGENCY_TEMPLATE_NAME;
  if (!claimsEmergency) return true;
  return internal && parsed.mode === "template" &&
    parsed.template_name === EMERGENCY_TEMPLATE_NAME &&
    parsed.language === EMERGENCY_TEMPLATE_LANGUAGE &&
    isEmergencyAttempt(parsed.emergency_attempt) &&
    isInvitationToken(parsed.button_url_param);
}

/** sms-send's gate: internal-only, the invitation SMS name, and exactly one link in the text. */
export function isValidEmergencySmsAttempt(
  parsed: { mode?: string; template_name?: string; emergency_attempt?: unknown; text?: unknown },
  internal: boolean,
): boolean {
  const claimsEmergency = "emergency_attempt" in parsed || parsed.template_name === EMERGENCY_SMS_TEMPLATE_NAME;
  if (!claimsEmergency) return true;
  return internal && parsed.mode === "template" &&
    parsed.template_name === EMERGENCY_SMS_TEMPLATE_NAME &&
    isEmergencyAttempt(parsed.emergency_attempt) &&
    typeof parsed.text === "string" && (parsed.text.match(LINK)?.length ?? 0) === 1;
}

/**
 * `beforeProvider` moves the claimed attempt to `sending` (false means the
 * claim is no longer live, so nothing is sent); `markAccepted` records the
 * provider's id the moment it is known. A failure in either throws, which the
 * sender reports as an uncertain outcome, never as "not sent".
 */
export function emergencyAttemptHooks(
  supabase: SupabaseClient,
  attempt: EmergencyAttempt,
  channel: "whatsapp" | "sms",
) {
  return {
    beforeProvider: async (): Promise<boolean> => {
      const { data, error } = await supabase.rpc("emergency_rebooking_delivery", {
        p_closure_id: attempt.closureId,
        p_action: "start",
        p_input: { attemptId: attempt.attemptId, channel, invitationId: attempt.invitationId },
      });
      if (error) throw error;
      return data === true;
    },
    markAccepted: async (providerId: string | null): Promise<void> => {
      if (!providerId) return;
      const { data, error } = await supabase.rpc("emergency_rebooking_delivery", {
        p_closure_id: attempt.closureId,
        p_action: "settle",
        p_input: { attemptId: attempt.attemptId, state: "sent", providerId, invitationId: attempt.invitationId },
      });
      if (error || data !== true) throw error ?? new Error("Could not persist the emergency invitation receipt");
    },
  };
}

/**
 * What a Meta delivery status means for an emergency invitation sent on
 * WhatsApp, or null when it means nothing.
 *
 * Any 'failed' status counts, whatever Meta's error code, as long as the
 * message had not already been delivered or read. This matches the
 * ready-for-collection and reminder fallbacks, which text on any failure:
 * the customer needs this link, and a failed message did not reach them.
 * 131026 (not on WhatsApp) is the common case, but a paused template, a rate
 * limit or a policy block leaves the customer just as uninformed.
 *
 * The database only acts on a notification still recorded as 'sent' on
 * WhatsApp with this provider id, and only moves it to SMS when the closure is
 * active, the visit unresolved, the customer's preference allows it and they
 * can be texted. So a late or repeated status is harmless.
 */
export function emergencyStatusAction(
  status: string | null | undefined,
  current: {
    status?: string | null;
    delivered_at?: string | null;
    read_at?: string | null;
  } | null | undefined,
): "whatsapp_undelivered" | "whatsapp_delivered" | null {
  if (status === "delivered" || status === "read") return "whatsapp_delivered";
  if (status !== "failed") return null;
  const alreadyReached = current?.status === "delivered" || current?.status === "read" ||
    Boolean(current?.delivered_at) || Boolean(current?.read_at);
  return alreadyReached ? null : "whatsapp_undelivered";
}
