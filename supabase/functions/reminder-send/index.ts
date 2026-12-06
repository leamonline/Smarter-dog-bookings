// ============================================================
// supabase/functions/reminder-send/index.ts
//
// Staff-driven, per-channel booking-reminder send. This is the single
// endpoint the dashboard's "Send Reminder" modal calls. It is the
// reminder "brain" for the MANUAL path — the nightly cron path stays in
// notify-booking-reminder, untouched.
//
// Responsibilities (mirrors the proven notify-booking-reminder flow):
//   1. Authorise staff (own JWT verify + is_staff), or a service-role
//      caller via SEND_INTERNAL_SECRET.
//   2. Resolve the anchor booking -> customer, then gather ALL of that
//      customer's active bookings on the same day (a multi-dog customer
//      is one reminder, like the dashboard row).
//   3. Validate the staff-chosen channel against the customer's contact
//      details + opt-out flags (server-side, authoritative).
//   4. Claim idempotently: insert one 'pending' notification_log row per
//      booking. The partial unique index (booking_id, trigger_type)
//      WHERE status IN ('pending','sent') makes a re-send 23505 -> skip.
//   5. Dispatch by reusing the existing senders so there is ONE provider
//      integration + inbox logging path each:
//        whatsapp -> whatsapp-send (mode:"template", Meta Cloud API)
//        sms      -> sms-send      (mode:"template", Twilio)
//        email    -> _shared/email.ts sendEmail (SendGrid) + inbox row
//   6. Finalise the notification_log rows (sent / failed). The dashboard
//      derives Sent/Unsent from notification_log and updates live via its
//      realtime subscription.
//
// Env vars required (all already provisioned for the existing senders):
//   SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY / SUPABASE_ANON_KEY  (auto)
//   SEND_INTERNAL_SECRET   shared secret to call whatsapp-send / sms-send
//   REMINDER_SEND_ALLOWED_ORIGINS  optional CORS allowlist
//   (Twilio / Meta / SendGrid secrets are read inside the reused modules.)
//
// Deploy with --no-verify-jwt (we verify the staff JWT ourselves; the
// Supabase gateway rejects ES256 user session JWTs), same as
// whatsapp-send / sms-send.
// ============================================================

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient, SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2";
import { occupyingStatusOr } from "../_shared/salonConstants.ts";
import { isDayClosed } from "../_shared/closedDay.ts";
import { timingSafeEqualHeader } from "../_shared/webhook-auth.ts";
import { normaliseUkPhone } from "../_shared/twilio.ts";
import { sendEmail } from "../_shared/email.ts";
import { buildAllowedOrigins, buildCorsHeaders } from "../_shared/cors.ts";
import { blockReason, blockText } from "../_shared/channelPolicy.ts";
import { failedSendMayHaveGone, UNKNOWN_OUTCOME_TEXT, unknownOutcomeLogMessage } from "../_shared/sendOutcome.ts";
import { iosPushEnabled } from "../_shared/apnsChannel.ts";
import { loadDeviceTokensForHuman, sendableDeviceTokens } from "../_shared/deviceTokens.ts";
import {
  postApnsSend,
  reminderPushBody,
  reminderPushConfirmTarget,
  type ApnsSendToken,
} from "../_shared/reminderPush.ts";
import { createLogger, isRequestId, resolveRequestId } from "../_shared/log.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
const SEND_INTERNAL_SECRET = Deno.env.get("SEND_INTERNAL_SECRET") ?? "";

const ALLOWED_ORIGINS = buildAllowedOrigins("REMINDER_SEND_ALLOWED_ORIGINS");
const corsFor = (req: Request) =>
  buildCorsHeaders(req, ALLOWED_ORIGINS, { allowInternalSecret: true });

type Channel = "whatsapp" | "sms" | "email";
type RequestedChannel = Channel | "apns";

interface ReminderSendBody {
  booking_id: string;
  channel: RequestedChannel;
  whatsapp?: { template_name: string; language?: string; params?: string[] };
  sms?: { text: string };
  email?: { subject: string; body: string };
  apns?: { body?: string };
}

interface HumanRow {
  id: string;
  name: string;
  phone: string | null;
  whatsapp: boolean;
  sms: boolean;
  email: string | null;
  whatsapp_opted_out: boolean;
  sms_opted_out: boolean;
  email_opted_out: boolean;
}

function json(req: Request, body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsFor(req), "Content-Type": "application/json" },
  });
}

async function authorise(req: Request): Promise<
  | { ok: true; userId?: string; internal?: boolean }
  | { ok: false; reason: string; status: number }
> {
  if (timingSafeEqualHeader(req.headers.get("x-internal-secret"), SEND_INTERNAL_SECRET)) {
    return { ok: true, internal: true };
  }
  const authHeader = req.headers.get("authorization");
  if (!authHeader) return { ok: false, reason: "missing authorization", status: 401 };

  const userClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    global: { headers: { Authorization: authHeader } },
  });
  const { data: userRes, error: userErr } = await userClient.auth.getUser();
  if (userErr || !userRes?.user) {
    console.error("reminder-send: getUser failed:", userErr);
    return { ok: false, reason: "invalid token", status: 401 };
  }
  const { data: staffCheck, error: staffErr } = await userClient.rpc("is_staff");
  if (staffErr) {
    console.error("reminder-send: is_staff rpc failed:", staffErr);
    return { ok: false, reason: "staff check failed", status: 500 };
  }
  if (!staffCheck) return { ok: false, reason: "not staff", status: 403 };
  return { ok: true, userId: userRes.user.id };
}

/** Validate E.164 (UK-normalised). Returns the +E.164 string or null. */
function toValidE164(phone: string | null): string | null {
  if (!phone) return null;
  const e164 = normaliseUkPhone(phone);
  return e164.startsWith("+") ? e164 : null;
}

// The rules are shared with every other sender and the staff UI
// (_shared/channelPolicy.ts). SMS is a required operational channel, so the
// optional `humans.sms` tickbox is no longer needed; an opt-out, or a STOP that
// staff haven't yet clarified, still blocks it. A phone only counts if it
// normalises to a real number.
function channelAvailability(human: HumanRow): Record<Channel, { ok: boolean; reason: string }> {
  const contact = { ...human, phone: toValidE164(human.phone) };
  const check = (channel: Channel) => {
    const reason = blockReason(contact, channel);
    return reason ? { ok: false, reason: blockText(channel, reason) } : { ok: true, reason: "" };
  };
  return { whatsapp: check("whatsapp"), sms: check("sms"), email: check("email") };
}

/** Call another edge function service-to-service via the shared internal secret. */
async function invokeInternal(
  fn: string,
  payload: unknown,
  requestId?: string,
): Promise<{ ok: boolean; status: number; body: Record<string, unknown> }> {
  try {
    const res = await fetch(`${SUPABASE_URL}/functions/v1/${fn}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-internal-secret": SEND_INTERNAL_SECRET,
        Authorization: `Bearer ${SERVICE_ROLE_KEY}`,
        // Carry the correlation id so whatsapp-send / sms-send lines join ours.
        ...(isRequestId(requestId) ? { "x-request-id": requestId } : {}),
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(15_000),
    });
    let body: Record<string, unknown> = {};
    try {
      body = await res.json();
    } catch {
      /* non-JSON */
    }
    return { ok: res.ok, status: res.status, body };
  } catch (err) {
    console.error(`reminder-send: invokeInternal(${fn}) failed:`, err);
    return { ok: false, status: 599, body: { error: "network_error", outcome: "unknown" } };
  }
}

/**
 * Log a sent email into the customer's inbox thread. Attaches to the
 * customer's existing conversation (any channel) so the email shows in
 * their unified thread; otherwise opens an email conversation keyed by
 * the customer's phone. Email-only customers with no phone and no prior
 * conversation are skipped (still recorded in notification_log).
 */
async function recordEmailInbox(
  supabase: SupabaseClient,
  humanId: string,
  phoneE164: string | null,
  subject: string,
  emailBody: string,
): Promise<void> {
  const sentAt = new Date().toISOString();
  const content = `[email] ${subject}\n\n${emailBody}`;

  const { data: existing } = await supabase
    .from("whatsapp_conversations")
    .select("id")
    .eq("human_id", humanId)
    .order("last_outbound_at", { ascending: false, nullsFirst: false })
    .limit(1)
    .maybeSingle();

  let conversationId = existing?.id ?? null;

  if (!conversationId) {
    if (!phoneE164) {
      console.warn(`reminder-send: no conversation/phone for human ${humanId}; email not threaded`);
      return;
    }
    // Open a dedicated 'email' conversation for this customer. Race-safe:
    // a concurrent reminder (or the inbound webhook) could insert the same
    // (phone_e164, channel) row between the select above and here, and that
    // pair is UNIQUE (whatsapp_conversations_phone_channel_key). ON CONFLICT
    // DO NOTHING (ignoreDuplicates) dodges the 23505; DO NOTHING returns no
    // row when one already exists, so we re-fetch by (phone_e164, 'email')
    // to get the id whether we or the racing writer won. Mirrors the inbound
    // bootstrap upsert in whatsapp-agent/handler.ts (onConflict composite).
    const { data: created, error: createErr } = await supabase
      .from("whatsapp_conversations")
      .upsert(
        { phone_e164: phoneE164, channel: "email", human_id: humanId, state: "ai_handling" },
        { onConflict: "phone_e164,channel", ignoreDuplicates: true },
      )
      .select("id")
      .maybeSingle();
    if (createErr) {
      console.error("reminder-send: email conversation create failed:", createErr);
      return;
    }
    conversationId = created?.id ?? null;
    if (!conversationId) {
      const { data: existingEmail } = await supabase
        .from("whatsapp_conversations")
        .select("id")
        .eq("phone_e164", phoneE164)
        .eq("channel", "email")
        .maybeSingle();
      conversationId = existingEmail?.id ?? null;
    }
  }
  if (!conversationId) return;

  const { error: msgErr } = await supabase.from("whatsapp_messages").insert({
    conversation_id: conversationId,
    direction: "outbound",
    role: "assistant",
    content,
    status: "sent",
    sent_at: sentAt,
    channel: "email",
  });
  if (msgErr) console.error("reminder-send: email inbox insert failed:", msgErr);

  await supabase
    .from("whatsapp_conversations")
    .update({ last_outbound_at: sentAt })
    .eq("id", conversationId);
}

serve(async (req) => {
  // Pilot (AE-06): structured, allowlisted logging inside the request handler.
  const log = createLogger("reminder-send", resolveRequestId(req.headers.get("x-request-id")));
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsFor(req) });
  }
  if (req.method !== "POST") {
    return json(req, { error: "method not allowed" }, 405);
  }

  const auth = await authorise(req);
  if (!auth.ok) return json(req, { error: auth.reason }, auth.status);

  let body: ReminderSendBody;
  try {
    body = await req.json();
  } catch {
    return json(req, { error: "bad json" }, 400);
  }

  const { booking_id, channel } = body ?? {};
  if (!booking_id) return json(req, { error: "booking_id is required" }, 400);
  if (channel !== "whatsapp" && channel !== "sms" && channel !== "email" && channel !== "apns") {
    return json(req, { error: "channel must be 'whatsapp' | 'sms' | 'email' | 'apns'" }, 400);
  }

  const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

  try {
    // 1. Resolve the anchor booking -> customer.
    const { data: anchor, error: anchorErr } = await supabase
      .from("bookings")
      .select("id, booking_date, status, dog_id, visit_id, dogs(human_id, name)")
      .eq("id", booking_id)
      .maybeSingle();
    if (anchorErr || !anchor) return json(req, { error: "booking not found" }, 404);
    // Both terminal statuses, not just Cancelled. A dog that did not turn up
    // must not be chased with a reminder for the appointment it missed.
    // NULL is Booked (booking_occupies_seat) and is still reminded.
    if (anchor.status === "Cancelled" || anchor.status === "No-show") {
      return json(req, { error: "booking is cancelled or a no-show — won't remind" }, 422);
    }
    // Closing a day moves nothing, so the booking is still on it. A reminder
    // would tell the customer to come in on a day the salon is closed.
    if (await isDayClosed(supabase, anchor.booking_date as string)) {
      return json(req, { error: "salon is closed that day — reopen the day first if this booking should still be reminded" }, 422);
    }
    const anchorDog = Array.isArray(anchor.dogs) ? anchor.dogs[0] : anchor.dogs;
    const humanId = anchorDog?.human_id ?? null;
    if (!humanId) return json(req, { error: "booking has no linked customer — can't remind" }, 422);

    // 2. Gather the customer's active bookings that day (one reminder per customer/day).
    const { data: dayRows, error: gatherErr } = await supabase
      .from("bookings")
      .select("id, group_id, visit_id, status, dogs!inner(human_id)")
      .eq("booking_date", anchor.booking_date)
      .eq("dogs.human_id", humanId)
      .or(occupyingStatusOr());
    if (gatherErr) {
      log.error("day_gather_failed", { code: gatherErr.code }, { err: gatherErr });
      return json(req, { error: "bookings query failed" }, 500);
    }
    const groupBookings =
      dayRows && dayRows.length > 0
        ? dayRows.map((r) => ({
          id: r.id as string,
          group_id: (r.group_id as string | null) ?? null,
          visit_id: (r.visit_id as string | null) ?? null,
          status: (r.status as string | null) ?? null,
        }))
        : [{
          id: anchor.id as string,
          group_id: null,
          visit_id: (anchor.visit_id as string | null) ?? null,
          status: (anchor.status as string | null) ?? null,
        }];

    // 3. Fetch the customer + validate the chosen channel (authoritative, server-side).
    const { data: human, error: humanErr } = await supabase
      .from("humans")
      .select(
        "id, name, phone, whatsapp, sms, email, whatsapp_opted_out, sms_opted_out, email_opted_out",
      )
      .eq("id", humanId)
      .single();
    if (humanErr || !human) return json(req, { error: "customer not found" }, 404);

    // App users get a push instead of WhatsApp when IOS_PUSH_ENABLED is on
    // and a fresh token exists. The flag defaults off, so a WhatsApp, SMS
    // or email request then follows the checks below exactly as before.
    const pushOn = iosPushEnabled(Deno.env.get("IOS_PUSH_ENABLED"));
    const pushBody = reminderPushBody({
      explicit: body.apns?.body,
      message: body.sms?.text,
      whatsappParams: body.whatsapp?.params,
    });
    let apnsTokens: ApnsSendToken[] = [];
    if (pushOn && (channel === "whatsapp" || channel === "apns")) {
      apnsTokens = sendableDeviceTokens(await loadDeviceTokensForHuman(supabase, humanId), new Date())
        .map((row) => ({
          id: row.id,
          apns_token: row.apns_token,
          environment: row.environment === "sandbox" ? "sandbox" as const : "production" as const,
          bundle_id: row.bundle_id,
        }));
    }
    let deliver: RequestedChannel = channel;
    if (channel === "apns") {
      if (!pushOn) return json(req, { error: "iOS push is switched off" }, 422);
      if (apnsTokens.length === 0) {
        return json(req, { error: "No fresh app notification token for this customer" }, 422);
      }
      if (!pushBody) return json(req, { error: "apns.body is required" }, 400);
    } else if (channel === "whatsapp" && apnsTokens.length > 0 && pushBody) {
      deliver = "apns";
    }

    const avail = channelAvailability(human as HumanRow);
    if (deliver !== "apns" && !avail[deliver].ok) {
      return json(req, { error: avail[deliver].reason }, 422);
    }
    const phoneE164 = toValidE164((human as HumanRow).phone);

    const resolveMessageText = (ch: RequestedChannel): string | null => {
      if (ch === "apns") return pushBody;
      if (ch === "whatsapp") return pushBody ?? body.sms?.text?.trim() ?? null;
      if (ch === "sms") return body.sms?.text?.trim() ?? null;
      if (ch === "email") return body.email?.body?.trim() ?? null;
      return null;
    };
    let messageText = resolveMessageText(deliver);

    // 4. Idempotent claim: one pending log row per booking in the group.
    const pendingEntries = groupBookings.map((b) => ({
      booking_id: b.id,
      group_id: b.group_id,
      human_id: humanId,
      channel: deliver,
      trigger_type: "reminder",
      status: "pending",
      message_text: messageText,
    }));
    const { data: pendingRows, error: pendingErr } = await supabase
      .from("notification_log")
      .insert(pendingEntries)
      .select("id");
    if (pendingErr) {
      if (pendingErr.code === "23505") {
        return json(req, { ok: true, skipped: "reminder already sent for this customer today" });
      }
      log.error("pending_log_insert_failed", { code: pendingErr.code }, { err: pendingErr });
      return json(req, { error: "could not record reminder" }, 500);
    }
    const pendingIds = (pendingRows ?? []).map((r: { id: string }) => r.id);

    // 5. Dispatch.
    let sent = false;
    let providerMessageId: string | null = null;
    let failDetail = "Delivery failed — check provider logs";
    // May have gone out but was never confirmed: staff are told to check
    // before sending again, and the log row is marked (_shared/sendOutcome.ts).
    let outcomeUnknown = false;

    if (deliver === "apns" && pushBody) {
      const push = await postApnsSend({
        supabaseUrl: SUPABASE_URL,
        serviceRoleKey: SERVICE_ROLE_KEY,
        internalSecret: SEND_INTERNAL_SECRET,
        tokens: apnsTokens,
        body: pushBody,
        collapseId: `reminder-${humanId}-${anchor.booking_date}`,
        // Confirm confirms one visit, so it is offered only when the reminder
        // covers that one visit, and names its earliest Booked or Reconfirmed
        // booking rather than the anchor, which may have Arrived.
        bookingId: reminderPushConfirmTarget(groupBookings),
      });
      if (push.sent) {
        sent = true;
        providerMessageId = push.providerId;
      } else if (push.fallback && channel === "whatsapp" && avail.whatsapp.ok) {
        deliver = "whatsapp";
        messageText = resolveMessageText("whatsapp");
        await supabase
          .from("notification_log")
          .update({ channel: "whatsapp", message_text: messageText })
          .in("id", pendingIds);
      } else if (push.outcomeUnknown) {
        outcomeUnknown = true;
      } else {
        failDetail = "app push could not be delivered";
      }
    }
    if (!sent && deliver === "whatsapp") {
      const wa = body.whatsapp;
      if (!wa?.template_name) {
        await markFailed(supabase, pendingIds, "missing whatsapp template");
        return json(req, { error: "whatsapp.template_name is required" }, 400);
      }
      const result = await invokeInternal("whatsapp-send", {
        mode: "template",
        to: phoneE164,
        template_name: wa.template_name,
        language: wa.language ?? "en_GB",
        params: wa.params ?? [],
        human_id: humanId,
      }, log.requestId);
      providerMessageId = (result.body.meta_message_id as string | null) ?? null;
      sent = result.ok && result.body.ok === true && providerMessageId != null;
      outcomeUnknown = !sent && failedSendMayHaveGone(result);
      if (!sent) failDetail = String(result.body.detail ?? result.body.error ?? `whatsapp-send ${result.status}`);
    } else if (!sent && deliver === "sms") {
      const text = body.sms?.text?.trim();
      if (!text) {
        await markFailed(supabase, pendingIds, "empty sms body");
        return json(req, { error: "sms.text is required" }, 400);
      }
      const result = await invokeInternal("sms-send", {
        mode: "template",
        to: phoneE164,
        text,
        template_name: "appointment_reminder",
        human_id: humanId,
      }, log.requestId);
      providerMessageId = (result.body.twilio_sid as string | null) ?? null;
      sent = result.ok && result.body.ok === true;
      outcomeUnknown = !sent && failedSendMayHaveGone(result);
      if (!sent) failDetail = String(result.body.detail ?? result.body.error ?? `sms-send ${result.status}`);
    } else if (!sent && deliver === "email") {
      const subject = body.email?.subject?.trim();
      const emailBody = body.email?.body?.trim();
      if (!subject || !emailBody) {
        await markFailed(supabase, pendingIds, "empty email subject/body");
        return json(req, { error: "email.subject and email.body are required" }, 400);
      }
      try {
        sent = await sendEmail((human as HumanRow).email!, subject, emailBody);
      } catch (err) {
        sent = false;
        failDetail = err instanceof Error ? err.message : String(err);
      }
      if (sent) await recordEmailInbox(supabase, humanId, phoneE164, subject, emailBody);
    }

    // 6. Finalise the log.
    await supabase
      .from("notification_log")
      .update({
        status: sent ? "sent" : "failed",
        sent_at: sent ? new Date().toISOString() : null,
        provider_message_id: providerMessageId,
        message_text: messageText,
        error_message: sent ? null : outcomeUnknown ? unknownOutcomeLogMessage() : failDetail,
      })
      .in("id", pendingIds);

    if (!sent) {
      log.error(outcomeUnknown ? "send_outcome_unknown" : "send_failed", { channel: deliver, outcome: outcomeUnknown ? "unknown" : "failed" });
      if (outcomeUnknown) {
        return json(req, {
          ok: false,
          outcome: "unknown",
          code: "delivery_outcome_unknown",
          error: UNKNOWN_OUTCOME_TEXT,
          channel: deliver,
        }, 502);
      }
      return json(req, { error: "send failed", channel: deliver }, 502);
    }
    return json(req, { ok: true, channel: deliver, provider_message_id: providerMessageId });
  } catch (err) {
    log.error("unhandled_error", {}, { err });
    return json(req, { error: "internal error" }, 500);
  }
});

async function markFailed(supabase: SupabaseClient, ids: string[], reason: string): Promise<void> {
  if (ids.length === 0) return;
  await supabase
    .from("notification_log")
    .update({ status: "failed", error_message: reason })
    .in("id", ids);
}
