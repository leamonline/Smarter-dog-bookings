import type { SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2";
import { createInternalInvoker } from "../_shared/internalInvoker.ts";
import { formatDateLong, formatDateShort, formatTime, joinNames, sanitise } from "../_shared/format.ts";
import { greetingName, GREETING_FALLBACK } from "../_shared/customerName.ts";
import { channelAvailableFor, fetchHumansByIds } from "../_shared/recipients.ts";

const templateName = "booking_changed_v1";
const language = "en";
const bodyText = "Hi {{1}}, a quick update on {{2}}'s booking: {{3}}. If this isn't right or you have any questions, just reply here.";
const uuid = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;

export interface StaffRescheduleSend {
  mode: "staff_reschedule";
  operation_id: string;
}

interface RescheduleClaim {
  attemptId: string;
  kind: "move" | "correction";
  dogId: string;
  recipientId: string;
  preference?: string;
  channel: string;
  date: string;
  slot: string;
  lines?: Array<{ dogId: string; date: string; slot: string }> | null;
}

export function rescheduleTemplateParams(claim: RescheduleClaim, humanName: string, dogName: string): string[] {
  const when = `${formatDateLong(claim.date)} at ${formatTime(claim.slot)}`;
  return [
    sanitise(greetingName(humanName)) || GREETING_FALLBACK,
    sanitise(dogName),
    claim.kind === "correction"
      ? `the previous change has been reversed. The appointment is back to ${when}`
      : `the appointment has moved to ${when}`,
  ];
}

export function rescheduleSmsText(claim: RescheduleClaim, dogName: string): string {
  const when = `${formatDateShort(claim.date)} at ${formatTime(claim.slot)}`;
  const change = claim.kind === "correction" ? "is back to" : "has moved to";
  return `Smarter Dog: ${sanitise(dogName)}'s appointment ${change} ${when}.`;
}

// The route runs only when configured. An uncertain provider result must be
// reconciled before any fallback, even when another channel is reachable.
export async function dispatchStaffReschedule({
  input,
  staff,
  admin,
  reply,
  invokeInternal,
  templateId,
  route,
}: {
  input: StaffRescheduleSend;
  staff: SupabaseClient;
  admin: SupabaseClient;
  reply: (body: unknown, status?: number) => Response;
  invokeInternal: ReturnType<typeof createInternalInvoker>;
  templateId: string;
  route: string;
}): Promise<Response> {
  if (!uuid.test(input.operation_id)) return reply({ ok: false }, 400);
  const operationId = input.operation_id;
  const status = async () => await staff.rpc("staff_reschedule_notification", {
    p_operation_id: operationId, p_action: "status", p_input: {},
  });
  const initial = await status();
  if (initial.error) return reply({ ok: false }, initial.error.code === "P0002" ? 404 : 503);

  const outcome = await drainStaffReschedule(operationId, { admin, invokeInternal, templateId, route });
  if (outcome === "unavailable") return reply({ ok: false, unavailable: true });
  if (outcome === "delivery_unknown") return reply({ ok: false, deliveryUnknown: true });

  const result = await status();
  return result.error ? reply({ ok: false, deliveryUnknown: true }) : reply({ ok: true, ...result.data });
}

type DispatchDependencies = {
  admin: SupabaseClient;
  invokeInternal: ReturnType<typeof createInternalInvoker>;
  templateId: string;
  route: string;
};

async function drainStaffReschedule(operationId: string, {
  admin, invokeInternal, templateId, route,
}: DispatchDependencies): Promise<"complete" | "unavailable" | "delivery_unknown"> {
  if (route !== "whatsapp_sms") return "unavailable";

  let whatsappReady = false;
  if (templateId) {
    const { data: latest, error: templateError } = await admin.from("whatsapp_templates")
      .select("meta_id,status,category,components")
      .eq("name", templateName).eq("language", language)
      .order("version", { ascending: false }).limit(1).maybeSingle();
    whatsappReady = !templateError && latest?.meta_id === templateId && latest.status === "approved" &&
      latest.category === "UTILITY" && Array.isArray(latest.components) &&
      latest.components.length === 1 && latest.components[0].type === "BODY" &&
      latest.components[0].text === bodyText;
  }

  for (;;) {
    const { data, error } = await admin.rpc("staff_reschedule_delivery", {
      p_operation_id: operationId, p_action: "claim", p_input: {},
    });
    if (error) return "unavailable";
    if (!data) break;
    const claim = data as RescheduleClaim;
    let dogName: string | undefined;
    let groupedTimes: string | undefined;
    if (claim.lines && claim.lines.length > 1) {
      const ids = claim.lines.map(({ dogId }) => dogId);
      const { data: dogs } = await admin.from("dogs").select("id,name").in("id", ids);
      const names = new Map(dogs?.map((dog) => [dog.id, sanitise(dog.name)]));
      if (ids.every((id) => names.get(id))) {
        dogName = joinNames(ids.map((id) => names.get(id)!));
        groupedTimes = claim.lines.map((line) =>
          `${names.get(line.dogId)}: ${formatDateShort(line.date)} at ${formatTime(line.slot)}`
        ).join("; ");
      }
    } else {
      const line = claim.lines?.[0];
      if (line) Object.assign(claim, line);
      const { data: dog } = await admin.from("dogs").select("name").eq("id", claim.dogId).maybeSingle();
      dogName = dog?.name;
    }
    const human = (await fetchHumansByIds(admin, [claim.recipientId])).get(claim.recipientId);
    let state = "unsent";
    let failureCode: string | undefined;
    let providerId: string | null = null;
    if (dogName && human?.phone && (claim.preference === "auto" || claim.preference === "whatsapp" ||
        claim.preference === "sms")) {
      const common = {
        mode: "template", to: human.phone, human_id: claim.recipientId,
        reschedule_attempt: { operationId, attemptId: claim.attemptId },
      };
      const params = rescheduleTemplateParams(claim, human.name, dogName);
      if (groupedTimes) params[2] = `new appointment times are ${groupedTimes}`;
      const result = claim.channel === "whatsapp" && whatsappReady && channelAvailableFor(human, "whatsapp")
        ? await invokeInternal("whatsapp-send", {
          ...common, template_name: templateName, language,
          params,
        })
        : claim.channel === "sms" && channelAvailableFor(human, "sms")
        ? await invokeInternal("sms-send", {
          ...common, template_name: "booking_changed_sms",
          text: groupedTimes ? `Smarter Dog: New appointment times: ${groupedTimes}.` : rescheduleSmsText(claim, dogName),
        })
        : null;
      // The reservation may have been cancelled by Undo or consumed by a
      // prior request. Neither case proves that a provider call was unsent.
      if (result?.body.code === "reschedule_reservation_inactive") continue;
      const receipt = result?.body[claim.channel === "sms" ? "twilio_sid" : "meta_message_id"];
      if (result?.ok && typeof receipt === "string" && receipt) {
        providerId = receipt;
        state = "sent";
      } else if (result && result.body.outcome !== "not_sent") {
        state = "delivery_unknown";
      } else if (claim.channel === "sms" && (result?.body.code === "provider_rejected" ||
          result?.body.code === "provider_not_configured")) {
        failureCode = result.body.code;
      }
    }

    if (state === "unsent" && claim.channel === "whatsapp" && dogName && human &&
        ["auto", "whatsapp"].includes(claim.preference ?? "") && channelAvailableFor(human, "sms")) {
      const fallback = await admin.rpc("staff_reschedule_delivery", {
        p_operation_id: operationId, p_action: "fallback_sms", p_input: { attemptId: claim.attemptId },
      });
      if (fallback.error) return "delivery_unknown";
      if (fallback.data === true) continue;
    }

    const settled = await admin.rpc("staff_reschedule_delivery", {
      p_operation_id: operationId, p_action: "settle", p_input: { attemptId: claim.attemptId, state, providerId, failureCode },
    });
    if (settled.error || (settled.data !== true && state !== "unsent")) {
      return "delivery_unknown";
    }
  }

  return "complete";
}

// Called only after authenticating the existing notification webhook.
export async function recoverStaffReschedules(deps: DispatchDependencies) {
  if (deps.route !== "whatsapp_sms") return { recovered: 0 };
  const { data, error } = await deps.admin.rpc("staff_reschedule_delivery", {
    p_operation_id: null, p_action: "recover", p_input: {},
  });
  if (error || !Array.isArray(data)) throw error ?? new Error("Could not read pending reschedule operations");

  let recovered = 0;
  for (const operationId of data) {
    if (typeof operationId !== "string" || !uuid.test(operationId)) continue;
    if (await drainStaffReschedule(operationId, deps) === "complete") recovered++;
  }
  return { recovered };
}
