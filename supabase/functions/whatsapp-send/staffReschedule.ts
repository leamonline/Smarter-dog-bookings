import type { SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2";
import { createInternalInvoker } from "../_shared/internalInvoker.ts";
import { formatDateLong, formatTime, sanitise } from "../_shared/format.ts";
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
  channel: string;
  date: string;
  slot: string;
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

// Only the owner-selected route runs. A reachable SMS or email address never
// implicitly authorises fallback, and template metadata must match the send.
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

  if (route !== "whatsapp_manual" || !templateId) return reply({ ok: false, unavailable: true });

  const { data: latest, error: templateError } = await admin.from("whatsapp_templates")
    .select("meta_id,status,category,components")
    .eq("name", templateName).eq("language", language)
    .order("version", { ascending: false }).limit(1).maybeSingle();
  if (templateError || latest?.meta_id !== templateId || latest.status !== "approved" ||
      latest.category !== "UTILITY" || !Array.isArray(latest.components) ||
      latest.components.length !== 1 || latest.components[0].type !== "BODY" ||
      latest.components[0].text !== bodyText) {
    return reply({ ok: false, unavailable: true });
  }

  for (;;) {
    const { data, error } = await admin.rpc("staff_reschedule_delivery", {
      p_operation_id: operationId, p_action: "claim", p_input: {},
    });
    if (error) return reply({ ok: false, unavailable: true });
    if (!data) break;
    const claim = data as RescheduleClaim;
    const { data: dog } = await admin.from("dogs").select("name").eq("id", claim.dogId).maybeSingle();
    const human = (await fetchHumansByIds(admin, [claim.recipientId])).get(claim.recipientId);
    let state = "unsent";
    let providerId: string | null = null;
    if (dog?.name && human?.phone && ["auto", "whatsapp"].includes(claim.channel) &&
        channelAvailableFor(human, "whatsapp")) {
      const started = await admin.rpc("staff_reschedule_delivery", {
        p_operation_id: operationId, p_action: "start", p_input: { attemptId: claim.attemptId },
      });
      if (started.error) return reply({ ok: false, deliveryUnknown: true });
      if (started.data !== true) continue;
      const result = await invokeInternal("whatsapp-send", {
        mode: "template", to: human.phone, human_id: claim.recipientId,
        template_name: templateName, language, params: rescheduleTemplateParams(claim, human.name, dog.name),
      });
      if (result.ok && typeof result.body.meta_message_id === "string" && result.body.meta_message_id) {
        providerId = result.body.meta_message_id;
        state = "sent";
      } else if (result.body.outcome !== "not_sent") {
        state = "delivery_unknown";
      }
    }

    const settled = await admin.rpc("staff_reschedule_delivery", {
      p_operation_id: operationId, p_action: "settle", p_input: { attemptId: claim.attemptId, state, providerId },
    });
    if (settled.error || (settled.data !== true && state !== "unsent")) {
      return reply({ ok: false, deliveryUnknown: true });
    }
  }

  const result = await status();
  return result.error ? reply({ ok: false, deliveryUnknown: true }) : reply({ ok: true, ...result.data });
}
