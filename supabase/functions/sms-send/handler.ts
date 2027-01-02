// ============================================================
// supabase/functions/sms-send/handler.ts
//
// Outbound SMS via Twilio. Reuses the salon's existing Twilio
// integration in _shared/twilio.ts (same account that sends the
// customer-login codes and the notify-booking-* reminders) so
// there's only one set of env vars to manage.
//
// Two modes (much simpler than whatsapp-send's four — SMS has no
// template gate, no 24h window, no interactive buttons):
//
//   mode: "manual"
//     Free-form text typed by staff. Caller passes
//     { mode, conversation_id?, to, text, human_id? }. If
//     conversation_id is omitted we upsert one by
//     (phone_e164, channel='sms') so the outbound shows up in the
//     inbox immediately.
//
//   mode: "template"
//     Pre-rendered text from a template (the caller substituted
//     params upstream). Twilio doesn't gate template names the way
//     Meta does, so this is mostly a convenience for callers that
//     already have a template + params pair. Records the template
//     name in the message content for audit.
//
// Auth, CORS, and recordOutbound conventions match whatsapp-send, and so does
// the response contract (Stage 1, PR A; see docs/send-outcomes.md):
//   Success:  { ok: true, recorded: boolean, warnings: string[], … }
//             `recorded: false` means the text WENT but is not in the inbox.
//   Failure:  { ok: false, outcome: "not_sent" | "unknown", code, error }
//             `unknown` means it MAY have been sent; do not retry or fall
//             through to another channel.
//
// Env vars required (all already set on the project for the
// notify-booking-* path):
//   SUPABASE_URL                       (auto)
//   SUPABASE_SERVICE_ROLE_KEY          (auto)
//   SUPABASE_ANON_KEY                  (auto)
//   TWILIO_ACCOUNT_SID                 Twilio Account SID — starts with AC
//   TWILIO_API_KEY + TWILIO_API_SECRET (preferred over AUTH_TOKEN)
//   TWILIO_AUTH_TOKEN                  (legacy fallback)
//   TWILIO_MESSAGING_SERVICE_SID       Messaging Service SID — starts with MG
//                                       OR
//   TWILIO_SMS_FROM                    E.164 sender number — fallback
//   SEND_INTERNAL_SECRET               Shared with whatsapp-send for service callers
//   SMS_SEND_ALLOWED_ORIGINS           Optional CORS allowlist
// ============================================================

import { createClient, SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2";
import { withStaffCollectionClaim } from "../_shared/staffCollectionClaim.ts";
import { timingSafeEqualHeader } from "../_shared/webhook-auth.ts";
import { sendSms, normaliseUkPhone } from "../_shared/twilio.ts";
import { buildAllowedOrigins, buildCorsHeaders } from "../_shared/cors.ts";
import { isRecipientUnsubscribed, isSmsOptedOutOnNumber, recordSmsStop } from "../_shared/smsStop.ts";
import { applySmsStatus } from "../_shared/smsDelivery.ts";
import { ProviderNotConfiguredError, UNKNOWN_OUTCOME_TEXT } from "../_shared/sendOutcome.ts";
import { type IdentityDb, observeSendIdentity } from "../_shared/sendIdentity.ts";
import { alreadyInChat, type ChatDb, claimStaffReply, HOLD_CHECK_FAILED, type HoldDb, HOLDS_OFF, type Refusal, type ReplyHold } from "../_shared/staffReplyHold.ts";
import { createLogger, type Logger, resolveRequestId } from "../_shared/log.ts";
import {
  EMERGENCY_ATTEMPT_INACTIVE,
  type EmergencyAttempt,
  emergencyAttemptHooks,
  isValidEmergencySmsAttempt,
  redactInvitationLinks,
} from "../_shared/emergencyRebookingDelivery.ts";

function isDeliveryAttempt(body: SendBody): boolean {
  return ("reschedule_attempt" in body && !!body.reschedule_attempt) ||
    ("emergency_attempt" in body && !!body.emergency_attempt);
}

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
const SEND_INTERNAL_SECRET = Deno.env.get("SEND_INTERNAL_SECRET") ?? "";

// Conservative cap — Twilio bills per segment (160 GSM-7 chars or 70
// UCS-2 chars). 2000 covers ~12 segments which is more than any sane
// reply but still protects against paste-the-whole-document accidents.
const MAX_SMS_TEXT_LEN = 2000;

const ALLOWED_ORIGINS = buildAllowedOrigins("SMS_SEND_ALLOWED_ORIGINS");

// One logger per request (AE-06), so every line from this request, including
// the ones written by helpers that only receive `req`, shares one request id.
const requestLoggers = new WeakMap<Request, Logger>();
function logFor(req: Request): Logger {
  let log = requestLoggers.get(req);
  if (!log) {
    log = createLogger("sms-send", resolveRequestId(req.headers.get("x-request-id")));
    requestLoggers.set(req, log);
  }
  return log;
}

const corsFor = (req: Request) =>
  buildCorsHeaders(req, ALLOWED_ORIGINS, { allowInternalSecret: true });

interface ManualMode {
  mode: "manual";
  to: string;
  text: string;
  conversation_id?: string;
  human_id?: string | null;
  /** See docs/staff-reply-holds.md. */
  request_id?: string;
  freshness_token?: string;
}

interface TemplateMode {
  mode: "template" | "collection";
  booking_id?: string;
  reschedule_attempt?: { operationId: string; attemptId: string };
  // Emergency Rebooking invitation (internal callers only). Its text carries
  // the customer's private link, which is redacted from what is stored/returned.
  emergency_attempt?: EmergencyAttempt;
  to: string;
  text: string; // already rendered upstream — Twilio doesn't care about template names
  conversation_id?: string;
  human_id?: string | null;
  template_name?: string;
}

type SendBody = ManualMode | TemplateMode;

async function authorise(req: Request): Promise<
  | { ok: true; userId?: string; internal?: boolean }
  | { ok: false; reason: string; status: number }
> {
  if (
    timingSafeEqualHeader(
      req.headers.get("x-internal-secret"),
      SEND_INTERNAL_SECRET,
    )
  ) {
    return { ok: true, internal: true };
  }

  const authHeader = req.headers.get("authorization");
  if (!authHeader) {
    return { ok: false, reason: "missing authorization", status: 401 };
  }

  const userClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    global: { headers: { Authorization: authHeader } },
  });

  const { data: userRes, error: userErr } = await userClient.auth.getUser();
  if (userErr || !userRes?.user) {
    logFor(req).error("auth_get_user_failed", {}, { err: userErr });
    return { ok: false, reason: "invalid token", status: 401 };
  }

  const { data: staffCheck, error: staffErr } = await userClient.rpc("is_staff");
  if (staffErr) {
    logFor(req).error("staff_check_failed", { code: staffErr.code }, { err: staffErr });
    return { ok: false, reason: "staff check failed", status: 500 };
  }
  if (!staffCheck) {
    return { ok: false, reason: "not staff", status: 403 };
  }

  return { ok: true, userId: userRes.user.id };
}

async function resolveOrCreateConversation(
  supabase: SupabaseClient,
  phoneE164: string,
  humanId: string | null,
): Promise<string | null> {
  // Create-if-absent via upsert ON CONFLICT DO NOTHING on the (phone_e164,
  // channel) unique index, then read back the single row. Race-safe — a
  // concurrent create can't 23505 and drop the outbound from /inbox — and
  // ignoreDuplicates means an existing conversation's state/human_id is
  // never clobbered. Always channel-scoped to 'sms' so it never collides
  // with the phone's WhatsApp conversation.
  const { error: upsertErr } = await supabase
    .from("whatsapp_conversations")
    .upsert(
      {
        phone_e164: phoneE164,
        channel: "sms",
        human_id: humanId,
        state: "ai_handling",
      },
      { onConflict: "phone_e164,channel", ignoreDuplicates: true },
    );
  if (upsertErr) console.error("sms-send: conversation upsert failed:", upsertErr);
  const { data: existing, error: selErr } = await supabase
    .from("whatsapp_conversations")
    .select("id, human_id")
    .eq("phone_e164", phoneE164)
    .eq("channel", "sms")
    .maybeSingle();
  if (selErr) console.error("sms-send: conversation reselect failed:", selErr);
  if (existing?.id) {
    if (humanId && !existing.human_id) {
      await supabase
        .from("whatsapp_conversations")
        .update({ human_id: humanId })
        .eq("id", existing.id);
    }
    return existing.id;
  }
  return null;
}

interface RecordResult {
  /** The whatsapp_messages row exists. False means staff will not see this text in the thread. */
  recorded: boolean;
  /** The conversation's last_outbound_at moved. */
  conversationUpdated: boolean;
}

async function recordOutbound(
  supabase: SupabaseClient,
  conversationId: string | null,
  twilioSid: string | null,
  content: string,
  raw: unknown,
): Promise<RecordResult> {
  if (!conversationId) return { recorded: false, conversationUpdated: false };
  const sentAt = new Date().toISOString();
  const { error } = await supabase.from("whatsapp_messages").insert({
    conversation_id: conversationId,
    direction: "outbound",
    role: "assistant",
    meta_message_id: twilioSid,
    content,
    raw,
    status: "sent",
    sent_at: sentAt,
    channel: "sms",
  });
  const recorded = !error || await alreadyInChat(supabase as unknown as ChatDb, error, conversationId, twilioSid);
  if (!recorded) console.error("sms-send: recordOutbound failed:", error);

  const { error: convError } = await supabase
    .from("whatsapp_conversations")
    .update({ last_outbound_at: sentAt })
    .eq("id", conversationId);
  if (convError) console.error("sms-send: conversation update failed:", convError);
  return { recorded, conversationUpdated: !convError };
}

/**
 * Twilio's callback came before this text was in the chat, so twilio-status had
 * nothing to match. Do now what it would have done: the reason, and a STOP. Safe to
 * repeat, and never a reason to call the text unsent.
 */
async function applyEarlyFailure(
  supabase: SupabaseClient,
  sid: string,
  to: string,
  early: { status: string; errorCode: string | null },
): Promise<boolean> {
  for (let tries = 0; tries < 2; tries++) {
    try {
      const { matched } = await applySmsStatus(supabase, { sid, status: early.status, errorCode: early.errorCode, to });
      return matched;
    } catch (err) {
      console.error("sms-send: early delivery failure not recorded:", err instanceof Error ? err.message : String(err));
    }
  }
  return false;
}

function unknownOutcome(req: Request): Response {
  return json(req, {
    ok: false,
    outcome: "unknown",
    code: "delivery_outcome_unknown",
    error: UNKNOWN_OUTCOME_TEXT,
  }, 502);
}

/**
 * Claim a typed text for the customer staff chose and the thread it will appear
 * in; the database refuses them unless they share the number being texted. A first
 * text has no thread, so one is made before it goes, and only when holds are on and
 * the number has been checked: an unclear text must be somewhere staff can find it.
 */
async function claimTypedText(
  supabase: SupabaseClient,
  body: ManualMode,
  phoneE164: string,
  staffUserId: string,
): Promise<{ hold: ReplyHold } | { refusal: Refusal }> {
  // A thread the request names is the database's to check, and never swapped for another.
  const { data: thread, error } = body.conversation_id
    ? { data: { id: body.conversation_id }, error: null }
    : await supabase.from("whatsapp_conversations").select("id")
      .eq("phone_e164", phoneE164).eq("channel", "sms").maybeSingle();
  if (error) console.error("sms-send: thread lookup for the hold failed:", error.code);
  const claimFor = (conversationId: string | null) =>
    claimStaffReply(supabase as unknown as HoldDb, {
      channel: "sms",
      kind: "typed",
      body: body.text.trim(),
      conversationId,
      humanId: body.human_id ?? null,
      phone: phoneE164,
      staffUserId,
      requestId: body.request_id,
      freshnessToken: body.freshness_token,
    });
  let claim = await claimFor(thread?.id ?? null);
  // Without the thread a claim can only say that holds are off, when the text goes.
  if (!claim.ok && claim.needsThread && !error) {
    const conversationId = await resolveOrCreateConversation(supabase, phoneE164, body.human_id ?? null);
    if (!conversationId) return { refusal: HOLD_CHECK_FAILED };
    claim = await claimFor(conversationId);
  }
  if (claim.ok) return { hold: claim.hold };
  return { refusal: claim.needsThread ? HOLD_CHECK_FAILED : claim.refusal };
}

async function handleSend(
  req: Request,
  supabase: SupabaseClient,
  body: SendBody,
  markAccepted?: (providerId: string | null) => Promise<void>,
  beforeProvider?: () => Promise<boolean>,
  staffUserId?: string,
): Promise<Response> {
  if (!body.to) return json(req, { error: "to is required" }, 400);
  if (!body.text || !body.text.trim()) {
    return json(req, { error: "empty message body" }, 400);
  }
  if (body.text.length > MAX_SMS_TEXT_LEN) {
    return json(
      req,
      {
        error: "message too long",
        detail: `SMS messages are capped at ${MAX_SMS_TEXT_LEN} characters (~12 segments).`,
        length: body.text.length,
      },
      400,
    );
  }

  const phoneE164 = normaliseUkPhone(body.to);
  if (!phoneE164 || !phoneE164.startsWith("+")) {
    return json(req, { error: "to is not a valid phone number" }, 400);
  }

  // Server-side opt-out guard, for every caller and every mode: a customer who has
  // asked us to stop texting is never texted, whatever the caller's own snapshot
  // said. Fails closed: if the check can't be made, nothing is sent.
  try {
    if (await isSmsOptedOutOnNumber(supabase, phoneE164)) {
      return json(
        req,
        {
          error: "recipient opted out",
          ...(isDeliveryAttempt(body) ? { outcome: "not_sent" } : {}),
          detail: "This customer has opted out of texts, so nothing was sent.",
        },
        409,
      );
    }
  } catch (err) {
    logFor(req).error("opt_out_check_failed", { outcome: "not_sent" }, { err });
    return json(req, { ok: false, outcome: "not_sent", error: "could not check opt-out", detail: "Try again in a moment." }, 503);
  }

  // Observe-only (Stage 1, PR A): do the destination, customer, conversation
  // and channel agree? Disagreements come back as `warnings` and are logged;
  // nothing is refused yet.
  const observed = await observeSendIdentity(supabase as unknown as IdentityDb, {
    endpoint: "sms-send",
    endpointChannel: "sms",
    mode: body.mode,
    to: body.to,
    humanId: body.human_id ?? null,
    conversationId: body.conversation_id ?? null,
  });

  if (beforeProvider && !await beforeProvider()) {
    return json(req, {
      ok: false,
      code: "emergency_attempt" in body && body.emergency_attempt ? EMERGENCY_ATTEMPT_INACTIVE : "reschedule_reservation_inactive",
    }, 409);
  }

  // Only text a member of staff typed. Templates and notices are never held.
  let hold = HOLDS_OFF;
  if (body.mode === "manual" && staffUserId) {
    const claim = await claimTypedText(supabase, body, phoneE164, staffUserId);
    if ("refusal" in claim) return json(req, claim.refusal.body, claim.refusal.status);
    hold = claim.hold;
  }
  const stopped = await hold.permit();
  if (stopped) return json(req, stopped.body, stopped.status);

  let twilioResult;
  try {
    twilioResult = await sendSms(phoneE164, body.text.trim());
  } catch (err) {
    const { instead, closed } = await hold.settle(err instanceof ProviderNotConfiguredError ? "refused" : "unknown");
    if (instead) {
      logFor(req).error("send_not_accepted", {}, { err });
      return json(req, instead.body, instead.status);
    }
    if (err instanceof ProviderNotConfiguredError) {
      logFor(req).error("provider_not_configured", { outcome: "not_sent" }, { err });
      return json(req, {
        ok: false,
        outcome: "not_sent",
        code: "provider_not_configured",
        error: "Twilio not configured",
        ...(hold.reference && closed ? { closed: true } : {}),
      }, 500);
    }
    // Anything else (a network failure or timeout after the request went) means
    // we cannot say whether Twilio created the message. It is NOT a config
    // fault, and must not invite a plain retry.
    logFor(req).error("send_outcome_unknown", { outcome: "unknown" }, { err });
    return unknownOutcome(req);
  }

  const settled = await hold.settle(
    twilioResult.outcome === "rejected" ? "refused" : twilioResult.outcome,
    twilioResult.sid,
  );
  const ended = hold.reference && settled.closed ? { closed: true } : {};

  if (!twilioResult.ok && isRecipientUnsubscribed(twilioResult.errorCode)) {
    // The number has texted STOP to us. Record it on the customer records on
    // that number and flag staff to check which channels are permitted. We do
    // not try to text it another way: a STOP is never overridden automatically
    // (_shared/channelPolicy.ts).
    await recordSmsStop(supabase, phoneE164);
    if (settled.instead) return json(req, settled.instead.body, settled.instead.status);
    return json(
      req,
      {
        error: "recipient opted out",
        ...(isDeliveryAttempt(body) || hold.reference ? { outcome: "not_sent" } : {}),
        ...ended,
        detail: "This number has asked us to stop texting. Texts to them are now switched off and the team has been flagged to check which channels they're happy with.",
      },
      409,
    );
  }

  if (settled.instead) {
    logFor(req).error("send_not_accepted", { code: twilioResult.errorCode ?? String(twilioResult.status), status: twilioResult.status });
    return json(req, settled.instead.body, settled.instead.status);
  }
  if (twilioResult.outcome === "rejected") {
    logFor(req).error("provider_send_failed", { code: twilioResult.errorCode ?? String(twilioResult.status), status: twilioResult.status, outcome: "failed" });
    return json(req, { ok: false, outcome: "not_sent", code: "provider_rejected", error: "send failed", ...ended }, 502);
  }
  if (twilioResult.outcome === "unknown") {
    // A 5xx, an unreadable answer, or a 2xx with no message sid.
    logFor(req).error("send_outcome_unknown", { status: twilioResult.status, outcome: "unknown" });
    return unknownOutcome(req);
  }

  await markAccepted?.(twilioResult.sid ?? null);
  let conversationId = body.conversation_id ?? null;
  if (!conversationId) {
    conversationId = await resolveOrCreateConversation(
      supabase,
      phoneE164,
      body.human_id ?? null,
    );
  }

  // An emergency invitation's link is a credential: only the provider and the
  // customer see it. Everything stored or returned has it redacted.
  const shareableText = "emergency_attempt" in body && body.emergency_attempt
    ? redactInvitationLinks(body.text.trim())
    : body.text.trim();
  const contentForRecord =
    body.mode !== "manual" && body.template_name
      ? `[template:${body.template_name}] ${shareableText}`
      : shareableText;

  const rec = await recordOutbound(
    supabase,
    conversationId,
    twilioResult.sid ?? null,
    contentForRecord,
    twilioResult,
  );

  // Stable codes for what did not go perfectly AFTER the text went out. A
  // warning is never a reason to resend.
  const warnings: string[] = settled.closed ? [] : ["hold_not_released"];
  if (settled.early && twilioResult.sid && !await applyEarlyFailure(supabase, twilioResult.sid, phoneE164, settled.early)) {
    warnings.push("delivery_not_recorded");
  }
  if (!conversationId) warnings.push("conversation_unavailable");
  if (!rec.recorded) warnings.push("message_not_recorded");
  else if (!rec.conversationUpdated) warnings.push("conversation_not_updated");
  warnings.push(...observed);

  return json(req, {
    ok: true,
    twilio_sid: twilioResult.sid,
    sent_text: shareableText,
    conversation_id: conversationId,
    recorded: rec.recorded,
    warnings,
  });
}

function json(req: Request, body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsFor(req),
      "Content-Type": "application/json",
    },
  });
}

export async function handleSendRequest(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsFor(req) });
  }
  if (req.method !== "POST") {
    return json(req, { error: "method not allowed" }, 405);
  }

  const auth = await authorise(req);
  if (!auth.ok) {
    return json(req, { error: auth.reason }, auth.status);
  }

  let parsed: SendBody;
  try {
    parsed = await req.json();
  } catch {
    return json(req, { error: "bad json" }, 400);
  }

  if (!parsed || !("mode" in parsed)) {
    return json(req, { error: "mode is required ('manual' | 'template')" }, 400);
  }
  if (parsed.mode !== "manual" && parsed.mode !== "template" && parsed.mode !== "collection") {
    return json(req, { error: "unknown mode" }, 400);
  }

  const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

  try {
    if (!isValidEmergencySmsAttempt(parsed, auth.internal === true)) {
      return json(req, { ok: false, outcome: "not_sent", error: "Invalid emergency rebooking attempt." }, 400);
    }
    if (parsed.mode === "template" && parsed.emergency_attempt) {
      const hooks = emergencyAttemptHooks(supabase, parsed.emergency_attempt, "sms");
      return await handleSend(req, supabase, parsed, hooks.markAccepted, hooks.beforeProvider);
    }
    const attempt = "reschedule_attempt" in parsed ? parsed.reschedule_attempt : undefined;
    if (attempt || (parsed.mode === "template" && parsed.template_name === "booking_changed_sms")) {
      if (!auth.internal || parsed.mode !== "template" || parsed.template_name !== "booking_changed_sms" ||
          !attempt?.operationId || !attempt.attemptId) {
        return json(req, { ok: false, outcome: "not_sent", error: "Invalid staff reschedule attempt." }, 400);
      }
      return await handleSend(req, supabase, parsed, async (providerId) => {
        if (!providerId) return;
        const { data, error } = await supabase.rpc("staff_reschedule_delivery", {
          p_operation_id: attempt.operationId, p_action: "settle",
          p_input: { attemptId: attempt.attemptId, state: "sent", providerId },
        });
        if (error || data !== true) throw error ?? new Error("Could not persist the SMS receipt");
      }, async () => {
        const { data, error } = await supabase.rpc("staff_reschedule_delivery", {
          p_operation_id: attempt.operationId, p_action: "start",
          p_input: { attemptId: attempt.attemptId, channel: "sms" },
        });
        if (error) throw error;
        return data === true;
      });
    }
    // The signed delivery webhook already claims a positively undeliverable
    // WhatsApp message before invoking this internal-only fallback.
    if (parsed.mode === "template" && parsed.template_name === "ready_for_collection_sms" && !auth.internal) {
      return json(req, { ok: false, outcome: "not_sent", error: "Open the Ready booking in Today to send a collection notice." }, 409);
    }
    if (parsed.mode === "collection") {
      if (!auth.userId || parsed.template_name !== "ready_for_collection_sms" || parsed.conversation_id) {
        return json(req, { ok: false, outcome: "not_sent", error: "Invalid staff collection notice." }, 400);
      }
      const body = parsed;
      return await withStaffCollectionClaim(supabase, {
        bookingId: body.booking_id, recipientId: body.human_id, phone: body.to, channel: "sms",
      }, (data, status) => json(req, data, status),
      (markAccepted) => handleSend(req, supabase, body, markAccepted));
    }
    return await handleSend(req, supabase, parsed, undefined, undefined, auth.userId);
  } catch (err) {
    logFor(req).error("unhandled_error", {}, { err });
    return json(req, { error: "internal error" }, 500);
  }
}
