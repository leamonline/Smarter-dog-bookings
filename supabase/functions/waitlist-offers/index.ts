import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { isAuthorizedWebhook } from "../_shared/webhook-auth.ts";
import { findGroupedSlots } from "../_shared/capacity.ts";
import {
  isBookableOnline,
  sanitizeDayOverrides,
} from "../_shared/flowBooking.ts";
import {
  SALON_SLOTS,
  occupyingStatusOr,
  isServiceAllowedForSize,
  CUSTOMER_PORTAL_URL,
} from "../_shared/salonConstants.ts";
import { operationalChannelAvailable } from "../_shared/channelPolicy.ts";
import {
  classifyProviderResponse,
  ProviderNotConfiguredError,
} from "../_shared/sendOutcome.ts";
import { normaliseUkPhone, sendSms } from "../_shared/twilio.ts";
import { sendEmailDetailed } from "../_shared/email.ts";

// Business-initiated messages require an approved utility template.
const template = Deno.env.get("WAITLIST_WHATSAPP_TEMPLATE");
const token = Deno.env.get("META_ACCESS_TOKEN");
const sender = Deno.env.get("META_PHONE_NUMBER_ID");
async function sendOfferTemplate(phone: string, parameters: string[]) {
  const response = await fetch(
    `https://graph.facebook.com/v22.0/${sender}/messages`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      signal: AbortSignal.timeout(15000),
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to: normaliseUkPhone(phone).replace(/^\+/, ""),
        type: "template",
        template: {
          name: template,
          language: { code: "en_GB" },
          components: [
            {
              type: "body",
              parameters: parameters.map((text) => ({ type: "text", text })),
            },
          ],
        },
      }),
    },
  );
  const data = await response.json().catch(() => null);
  return {
    outcome: classifyProviderResponse({
      ok: response.ok,
      status: response.status,
      jsonParsed: data !== null,
      hasMessageId: !!data?.messages?.[0]?.id,
    }),
  };
}

Deno.serve(async (req) => {
  const secret = Deno.env.get("WEBHOOK_SECRET");
  if (
    req.method !== "POST" ||
    !secret ||
    !isAuthorizedWebhook(req.headers.get("Authorization"), secret)
  )
    return new Response("Unauthorized", { status: 401 });
  if (Deno.env.get("WAITLIST_OFFERS_ENABLED") !== "true")
    return new Response("Inactive");
  const db = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );
  const today = new Date().toLocaleDateString("sv-SE", {
    timeZone: "Europe/London",
  });
  const queue = await db
    .from("waitlist_entries")
    .select("id,human_id,target_date,preference,requested_services")
    .gt("target_date", today)
    .is("offered_until", null)
    .neq("requested_services", "{}")
    .order("created_at")
    .order("id");
  if (queue.error) return new Response("Queue unavailable", { status: 503 });
  const handled = new Set<string>();
  for (const entry of queue.data) {
    const date = entry.target_date;
    if (handled.has(date)) continue;
    const ids = Object.keys(entry.requested_services);
    const [owner, pets, bookings, settings, config] = await Promise.all([
      db
        .from("humans")
        .select(
          "customer_user_id,phone,email,whatsapp,whatsapp_opted_out,sms_opted_out,email_opted_out,preferred_channel,blocked_slots",
        )
        .eq("id", entry.human_id)
        .single(),
      db
        .from("dogs")
        .select("id,name,breed,human_id,size,is_pregnant,dob")
        .eq("human_id", entry.human_id)
        .in("id", ids)
        .is("archived_at", null),
      db
        .from("bookings")
        .select("id,dog_id,size,slot")
        .eq("booking_date", date)
        .or(occupyingStatusOr())
        .order("id"),
      db
        .from("day_settings")
        .select("overrides")
        .eq("setting_date", date)
        .maybeSingle(),
      db.from("salon_config").select("daily_dog_cap").limit(1).single(),
    ]);
    if (
      owner.error ||
      pets.error ||
      bookings.error ||
      settings.error ||
      config.error
    )
      continue;
    const human = owner.data;
    if (
      !human.customer_user_id ||
      pets.data.length !== ids.length ||
      bookings.data.some((b) => ids.includes(b.dog_id))
    )
      continue;
    if (
      !pets.data.every((d) => {
        const service = entry.requested_services[d.id];
        if (
          !isBookableOnline(d) ||
          !isServiceAllowedForSize(service, d.size, null)
        )
          return false;
        if (service !== "puppy-groom" || !d.dob) return true;
        const limit = new Date(d.dob);
        limit.setUTCMonth(limit.getUTCMonth() + 6);
        return new Date(date) < limit;
      })
    )
      continue;
    const slot = findGroupedSlots(
      pets.data,
      bookings.data,
      [...SALON_SLOTS],
      config.data.daily_dog_cap ?? 14,
      sanitizeDayOverrides(settings.data?.overrides),
    ).find(
      (s) =>
        !human.blocked_slots?.includes(s.dropOffTime) &&
        (entry.preference === "Any time" ||
          (entry.preference === "Morning") === s.dropOffTime < "12:00"),
    );
    if (!slot) continue;
    const sms = operationalChannelAvailable(human, "sms");
    const email = operationalChannelAvailable(human, "email");
    const whatsapp =
      template &&
      token &&
      sender &&
      operationalChannelAvailable(human, "whatsapp");
    if (!sms && !email && !whatsapp) continue;
    const claim = await db.rpc("offer_waitlist_entry", {
      p_id: entry.id,
      p_slots: slot.assignments,
      p_snapshot: bookings.data.map((b) => b.id),
      p_preference: entry.preference,
    });
    if (claim.error || !claim.data) continue;
    handled.add(date);
    const deadline = new Date(claim.data).toLocaleTimeString("en-GB", {
      timeZone: "Europe/London",
      hour: "2-digit",
      minute: "2-digit",
    });
    const text = `Smarter Dog: A space opened on ${date} at ${slot.dropOffTime}. Held until ${deadline} UK time. Sign in to review and confirm: ${Deno.env.get("CUSTOMER_PORTAL_URL") || CUSTOMER_PORTAL_URL}`;
    // One committed claim, one attempt. Never retry an ambiguous send.
    let outcome = "unknown";
    try {
      const result =
        whatsapp &&
        !(email && human.preferred_channel === "email") &&
        !(sms && human.preferred_channel === "sms")
          ? await sendOfferTemplate(human.phone, [
              date,
              slot.dropOffTime,
              deadline,
              Deno.env.get("CUSTOMER_PORTAL_URL") || CUSTOMER_PORTAL_URL,
            ])
          : email && (!sms || human.preferred_channel === "email")
            ? await sendEmailDetailed(
                human.email,
                "A grooming appointment is available",
                text,
              )
            : await sendSms(human.phone, text);
      outcome = result.outcome ?? "unknown";
    } catch (error) {
      outcome =
        error instanceof ProviderNotConfiguredError
          ? "not_configured"
          : "unknown";
    }
    const patch =
      outcome === "rejected" || outcome === "not_configured"
        ? { offer_delivery: outcome, offered_until: new Date().toISOString() }
        : { offer_delivery: outcome };
    await db
      .from("waitlist_entries")
      .update(patch)
      .eq("id", entry.id)
      .eq("offer_delivery", "pending");
  }
  return new Response("Checked");
});
