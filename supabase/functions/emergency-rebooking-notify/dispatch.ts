// Emergency Rebooking: send each approved invitation once.
//
// Mirrors whatsapp-send/staffReschedule.ts. The database (emergency_rebooking_
// delivery) owns every state change: `claim` reserves one notification, the
// sender's `start` hook marks it `sending` right before the provider call, and
// its `settle` hook records the provider id the moment the provider accepts.
// Here we only decide the channel and read the result:
//   * sent            -> confirmed with a second, idempotent settle;
//   * definitely not  -> WhatsApp falls back to SMS once, when the customer can
//                        be texted (channelPolicy via recipients.ts); otherwise
//                        the notification is settled `failed` with a reason;
//   * anything else   -> `delivery_unknown`. Never resent automatically: staff
//                        reconcile it from the dashboard.
import type { SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2";
import type { createInternalInvoker } from "../_shared/internalInvoker.ts";
import { formatDateLong, formatDateShort, sanitise } from "../_shared/format.ts";
import { GREETING_FALLBACK, greetingName } from "../_shared/customerName.ts";
import { channelAvailableFor, fetchHumansByIds, type RecipientHuman } from "../_shared/recipients.ts";
import {
  EMERGENCY_ATTEMPT_INACTIVE,
  EMERGENCY_SMS_TEMPLATE_NAME,
  EMERGENCY_TEMPLATE_BODY,
  EMERGENCY_TEMPLATE_BUTTON_URL,
  EMERGENCY_TEMPLATE_LANGUAGE,
  EMERGENCY_TEMPLATE_NAME,
  generateInvitationToken,
  hashInvitationToken,
  rebookLink,
} from "../_shared/emergencyRebookingDelivery.ts";

const UUID = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
export const INVITATION_TTL_HOURS = 168;

export interface EmergencyClaim {
  notificationId: string;
  attemptId: string;
  closureId: string;
  affectedVisitId: string;
  recipientId: string;
  preferredChannel: string;
  channel: "whatsapp" | "sms";
  closureDate: string;
  dogNames: string | null;
}

export type DispatchDependencies = {
  admin: SupabaseClient;
  invokeInternal: ReturnType<typeof createInternalInvoker>;
  templateId: string;
  route: string;
  fetchHumans?: typeof fetchHumansByIds;
  newToken?: () => string;
};

export type DrainOutcome = "complete" | "unavailable" | "delivery_unknown";

function dogLabel(claim: EmergencyClaim): string {
  return sanitise(claim.dogNames ?? "") || "your dog";
}

export function invitationTemplateParams(claim: EmergencyClaim, humanName: string): string[] {
  return [
    sanitise(greetingName(humanName)) || GREETING_FALLBACK,
    dogLabel(claim),
    formatDateLong(claim.closureDate),
  ];
}

export function invitationSmsText(claim: EmergencyClaim, token: string): string {
  return `Smarter Dog: Sorry, we've had to close unexpectedly on ${formatDateShort(claim.closureDate)}, ` +
    `so ${dogLabel(claim)}'s appointment needs rearranging. We've kept alternative times for you. ` +
    `Choose one here: ${rebookLink(token)}`;
}

/** WhatsApp is used only when the approved template says exactly what this code fills in. */
export async function whatsappTemplateReady(admin: SupabaseClient, templateId: string): Promise<boolean> {
  if (!templateId) return false;
  const { data, error } = await admin.from("whatsapp_templates")
    .select("meta_id,status,category,components")
    .eq("name", EMERGENCY_TEMPLATE_NAME).eq("language", EMERGENCY_TEMPLATE_LANGUAGE)
    .order("version", { ascending: false }).limit(1).maybeSingle();
  if (error || !data || data.meta_id !== templateId || data.status !== "approved" || data.category !== "UTILITY") {
    return false;
  }
  const components = Array.isArray(data.components) ? data.components : [];
  const body = components.find((c: { type?: string }) => c?.type === "BODY");
  const buttons = components.find((c: { type?: string }) => c?.type === "BUTTONS");
  const button = Array.isArray(buttons?.buttons) && buttons.buttons.length === 1 ? buttons.buttons[0] : null;
  return components.length === 2 && body?.text === EMERGENCY_TEMPLATE_BODY &&
    button?.type === "URL" && button.url === EMERGENCY_TEMPLATE_BUTTON_URL;
}

async function delivery(admin: SupabaseClient, closureId: string | null, action: string, input: Record<string, unknown>) {
  return await admin.rpc("emergency_rebooking_delivery", { p_closure_id: closureId, p_action: action, p_input: input });
}

export async function drainEmergencyClosure(closureId: string, deps: DispatchDependencies): Promise<DrainOutcome> {
  if (deps.route !== "whatsapp_sms" || !UUID.test(closureId)) return "unavailable";
  const { admin, invokeInternal } = deps;
  const fetchHumans = deps.fetchHumans ?? fetchHumansByIds;
  const newToken = deps.newToken ?? generateInvitationToken;
  const whatsappReady = await whatsappTemplateReady(admin, deps.templateId);

  for (;;) {
    const claimed = await delivery(admin, closureId, "claim", {});
    if (claimed.error) return "unavailable";
    if (!claimed.data) break;
    const claim = claimed.data as EmergencyClaim;

    let human: RecipientHuman | undefined;
    try {
      human = (await fetchHumans(admin, [claim.recipientId])).get(claim.recipientId);
    } catch {
      human = undefined;
    }

    const preference = claim.preferredChannel;
    const prefersAllowed = preference === "auto" || preference === "whatsapp" || preference === "sms";
    const canWhatsApp = !!human && whatsappReady && channelAvailableFor(human, "whatsapp");
    const canSms = !!human && channelAvailableFor(human, "sms");
    const smsFallbackAllowed = preference === "auto" || preference === "whatsapp";

    let state: "sent" | "unsent" | "delivery_unknown" = "unsent";
    let failureCode = !human ? "recipient_unavailable" : !prefersAllowed ? "customer_preference_none" : "no_eligible_channel";
    let providerId: string | null = null;
    let invitationId: string | null = null;
    const willSend = !!human && prefersAllowed &&
      ((claim.channel === "whatsapp" && canWhatsApp) || (claim.channel === "sms" && canSms));

    if (willSend && human) {
      // A fresh link for every attempt: only its hash is stored, so an earlier
      // link cannot be re-sent, and issuing this one revokes that person's last.
      const token = newToken();
      const issued = await admin.rpc("emergency_rebooking_issue_invitation", {
        p_affected_visit_id: claim.affectedVisitId,
        p_token_hash: await hashInvitationToken(token),
        p_ttl_hours: INVITATION_TTL_HOURS,
        p_actor_type: "system",
        p_actor_id: null,
        p_recipient_id: claim.recipientId,
      });
      if (issued.error || typeof issued.data !== "string") {
        failureCode = "invitation_unavailable";
      } else {
        invitationId = issued.data;
        const attempt = { closureId, attemptId: claim.attemptId, invitationId };
        const common = { mode: "template", to: human.phone, human_id: claim.recipientId, emergency_attempt: attempt };
        const result = claim.channel === "whatsapp"
          ? await invokeInternal("whatsapp-send", {
            ...common,
            template_name: EMERGENCY_TEMPLATE_NAME,
            language: EMERGENCY_TEMPLATE_LANGUAGE,
            params: invitationTemplateParams(claim, human.name),
            button_url_param: token,
          })
          : await invokeInternal("sms-send", {
            ...common,
            template_name: EMERGENCY_SMS_TEMPLATE_NAME,
            text: invitationSmsText(claim, token),
          });
        // The claim was taken by another run or reset by staff. Nothing was sent.
        if (result.body.code === EMERGENCY_ATTEMPT_INACTIVE) continue;
        const receipt = result.body[claim.channel === "sms" ? "twilio_sid" : "meta_message_id"];
        if (result.ok && typeof receipt === "string" && receipt) {
          providerId = receipt;
          state = "sent";
        } else if (result.body.outcome !== "not_sent") {
          state = "delivery_unknown";
        } else {
          failureCode = typeof result.body.code === "string" ? result.body.code
            : typeof result.body.reason === "string" ? result.body.reason
            : "not_sent";
        }
      }
    }

    if (state === "unsent" && claim.channel === "whatsapp" && smsFallbackAllowed && canSms) {
      const fallback = await delivery(admin, closureId, "fallback_sms", {
        attemptId: claim.attemptId, failureCode, ...(invitationId ? { invitationId } : {}),
      });
      if (fallback.error) return "delivery_unknown";
      if (fallback.data === true) continue;
    }

    const settled = await delivery(admin, closureId, "settle", {
      attemptId: claim.attemptId,
      state: state === "unsent" ? "failed" : state,
      ...(providerId ? { providerId } : {}),
      ...(state === "unsent" ? { failureCode } : {}),
      ...(invitationId ? { invitationId } : {}),
    });
    if (settled.error || (settled.data !== true && state !== "unsent")) return "delivery_unknown";
  }

  return "complete";
}

/** Called only after the caller has authenticated (staff JWT, or the webhook bearer for recovery). */
export async function recoverEmergencyInvitations(deps: DispatchDependencies): Promise<{ recovered: number }> {
  if (deps.route !== "whatsapp_sms") return { recovered: 0 };
  const { data, error } = await delivery(deps.admin, null, "recover", {});
  if (error || !Array.isArray(data)) throw error ?? new Error("Could not read pending emergency invitations");
  let recovered = 0;
  for (const closureId of data) {
    if (typeof closureId !== "string" || !UUID.test(closureId)) continue;
    if (await drainEmergencyClosure(closureId, deps) === "complete") recovered++;
  }
  return { recovered };
}
