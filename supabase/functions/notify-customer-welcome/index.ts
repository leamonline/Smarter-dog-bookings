// ============================================================
// supabase/functions/notify-customer-welcome/index.ts
//
// Sends a "Welcome to the Pack" message to a newly-approved Join the Pack
// self-signup customer. Fired after staff approve a signup (staff UI or a
// follow-up automation can POST { human_id } here).
//
// Channel logic (defensive, best-effort — never hard-fail on one channel):
//   1. PRIMARY: WhatsApp via the existing whatsapp-send function in
//      "template" mode (template welcome_to_the_pack_v1__english, en_GB,
//      1 param = customer first name). The name must match Meta exactly — a
//      wrong name or language is rejected with 132001 and we fall through to
//      SMS / email, which is how the old unsuffixed name went unnoticed from
//      2026-06-16 until 2026-10-24.
//   2. FALLBACK: SMS via _shared/twilio.ts sendSms (if the customer is set up
//      for SMS and hasn't opted out), then email via _shared/email.ts
//      sendEmail (if an email is on file and they haven't opted out).
//
// Idempotency: a customer should only be welcomed once. We pre-check
// notification_log for a prior welcome row for this human and skip if found,
// and we record the outcome the same way the notify-* functions do.
//
// Auth:
//   Bearer WEBHOOK_SECRET (pg_net / cron path) OR x-internal-secret
//   (service-role caller) — mirrors notify-* + whatsapp-send.
//
// Env vars required (all already provisioned for the existing senders):
//   SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY               (auto)
//   WEBHOOK_SECRET          Bearer secret for the pg_net path
//   SEND_INTERNAL_SECRET    shared secret to call whatsapp-send + the
//                           x-internal-secret accepted on this function
//   (Twilio / Meta / SendGrid secrets are read inside the reused modules.)
// ============================================================

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient, SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2";
import { createInternalInvoker } from "../_shared/internalInvoker.ts";
import { sendEmailDetailed } from "../_shared/email.ts";
import {
  failedSendMayHaveGone,
  unknownOutcomeLogMessage,
} from "../_shared/sendOutcome.ts";
import { isAuthorizedWebhook, timingSafeEqualHeader } from "../_shared/webhook-auth.ts";
import { buildAllowedOrigins, buildCorsHeaders } from "../_shared/cors.ts";
import { sanitise } from "../_shared/format.ts";
import { GREETING_FALLBACK, greetingName } from "../_shared/customerName.ts";
import { operationalChannelAvailable } from "../_shared/channelPolicy.ts";

// ── Environment variables ──────────────────────────────────────────────────
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
const WEBHOOK_SECRET = Deno.env.get("WEBHOOK_SECRET");
const SEND_INTERNAL_SECRET = Deno.env.get("SEND_INTERNAL_SECRET") ?? "";

// CORS — only matters for any browser caller; service-to-service callers send
// no Origin header and are unaffected. Same allowlist pattern as whatsapp-send.
const ALLOWED_ORIGINS = buildAllowedOrigins("NOTIFY_WELCOME_ALLOWED_ORIGINS");
const corsFor = (req: Request) =>
  buildCorsHeaders(req, ALLOWED_ORIGINS, { allowInternalSecret: true });

// WhatsApp template — must be APPROVED in Meta before it delivers (see
// src/constants/whatsappTemplates.js for the registry note). 1 param: the
// customer's first name.
const WELCOME_TEMPLATE_NAME = "welcome_to_the_pack_v1__english";
const WELCOME_TEMPLATE_LANG = "en_GB";

interface HumanRow {
  id: string;
  name: string | null;
  phone: string | null;
  whatsapp: boolean | null;
  sms: boolean | null;
  email: string | null;
  whatsapp_opted_out: boolean | null;
  sms_opted_out: boolean | null;
  email_opted_out: boolean | null;
}

function json(req: Request, body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsFor(req), "Content-Type": "application/json" },
  });
}

/** Bearer WEBHOOK_SECRET (pg_net) or x-internal-secret (service-role caller). */
function isAuthorised(req: Request): boolean {
  if (WEBHOOK_SECRET && isAuthorizedWebhook(req.headers.get("Authorization"), WEBHOOK_SECRET)) {
    return true;
  }
  return timingSafeEqualHeader(req.headers.get("x-internal-secret"), SEND_INTERNAL_SECRET);
}

/**
 * Staff-user path: the approve action in the dashboard invokes this function
 * with the staff member's JWT (supabase.functions.invoke forwards the session
 * bearer). Verify it's a real staff user via is_staff() under their own token —
 * mirrors the JWT-or-internal-secret model used by sms-send / whatsapp-send.
 */
async function isStaffCaller(req: Request): Promise<boolean> {
  if (!SUPABASE_ANON_KEY) return false;
  const authz = req.headers.get("Authorization") ?? "";
  const token = authz.startsWith("Bearer ") ? authz.slice(7) : "";
  // A webhook/service bearer isn't a user JWT — don't waste a getUser call.
  if (!token || token === SUPABASE_SERVICE_ROLE_KEY || token === WEBHOOK_SECRET) return false;
  try {
    const userClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      global: { headers: { Authorization: `Bearer ${token}` } },
    });
    const { data: { user } } = await userClient.auth.getUser();
    if (!user) return false;
    const { data: staff } = await userClient.rpc("is_staff");
    return staff === true;
  } catch {
    return false;
  }
}

/** Call whatsapp-send / sms-send service-to-service via the shared internal secret. */
const invokeInternal = createInternalInvoker({
  supabaseUrl: SUPABASE_URL,
  serviceRoleKey: SUPABASE_SERVICE_ROLE_KEY,
  internalSecret: SEND_INTERNAL_SECRET,
});

async function invokeWhatsAppTemplate(
  to: string,
  firstName: string,
  humanId: string,
): Promise<{
  ok: boolean;
  status: number;
  body: Record<string, unknown>;
  metaMessageId: string | null;
  detail?: string;
}> {
  if (!SEND_INTERNAL_SECRET) {
    return {
      ok: false,
      status: 0,
      body: { outcome: "not_sent" },
      metaMessageId: null,
      detail: "SEND_INTERNAL_SECRET not configured",
    };
  }
  const res = await invokeInternal("whatsapp-send", {
    mode: "template",
    to,
    template_name: WELCOME_TEMPLATE_NAME,
    language: WELCOME_TEMPLATE_LANG,
    params: [firstName],
    human_id: humanId,
  });
  const metaId =
    res.ok && res.body.ok === true && typeof res.body.meta_message_id === "string" && res.body.meta_message_id.length > 0
      ? res.body.meta_message_id
      : null;
  if (metaId) {
    return { ok: true, status: res.status, body: res.body, metaMessageId: metaId };
  }
  return {
    ok: false,
    status: res.status,
    body: res.body,
    metaMessageId: null,
    detail: String(res.body.detail ?? res.body.error ?? `whatsapp-send ${res.status}`),
  };
}

// ── Main handler ───────────────────────────────────────────────────────────

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsFor(req) });
  }
  if (req.method !== "POST") {
    return json(req, { error: "method not allowed" }, 405);
  }

  if (!WEBHOOK_SECRET && !SEND_INTERNAL_SECRET) {
    console.error("notify-customer-welcome: neither WEBHOOK_SECRET nor SEND_INTERNAL_SECRET set");
    return json(req, { error: "server misconfiguration" }, 500);
  }
  if (!isAuthorised(req) && !(await isStaffCaller(req))) {
    return json(req, { error: "unauthorized" }, 401);
  }

  // Accept either a flat { human_id } body or a DB-webhook { record } payload.
  let payload: { human_id?: string; record?: { id?: string; human_id?: string } } = {};
  try {
    payload = await req.json();
  } catch {
    return json(req, { error: "bad json" }, 400);
  }
  const humanId = payload.human_id ?? payload.record?.human_id ?? payload.record?.id ?? null;
  if (!humanId) {
    return json(req, { error: "human_id is required" }, 400);
  }

  const supabase: SupabaseClient = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

  try {
    // 1. Look up the customer.
    const { data: human, error: humanErr } = await supabase
      .from("humans")
      .select(
        "id, name, phone, whatsapp, sms, email, whatsapp_opted_out, sms_opted_out, email_opted_out",
      )
      .eq("id", humanId)
      .maybeSingle();

    if (humanErr) {
      console.error("notify-customer-welcome: human lookup failed:", humanErr.message);
      return json(req, { error: "human lookup failed" }, 500);
    }
    if (!human) {
      return json(req, { error: "human not found" }, 404);
    }
    const h = human as HumanRow;

    const firstName = sanitise(greetingName(h.name)) || GREETING_FALLBACK;

    // 2. Determine candidate initial channel before claiming a pending log row.
    const canWhatsApp = !!h.whatsapp && !!h.phone && !h.whatsapp_opted_out;
    const canSms = !!h.phone && operationalChannelAvailable(h, "sms");
    const canEmail = !!h.email && !h.email_opted_out;
    const initialChannel: "whatsapp" | "sms" | "email" | null = canWhatsApp
      ? "whatsapp"
      : canSms
      ? "sms"
      : canEmail
      ? "email"
      : null;

    if (!initialChannel) {
      console.warn(`notify-customer-welcome: no contact method (or all opted out) for ${h.id}`);
      return json(req, { ok: false, reason: "no contact method available" }, 200);
    }

    // 3. Idempotency: pre-check then claim a `pending` notification_log row
    //    BEFORE calling any outbound provider to prevent duplicate welcomes.
    //    If the trigger_type CHECK doesn't include 'welcome' (23514), log
    //    defensively and proceed with the single send rather than crashing.
    const { data: priorWelcome } = await supabase
      .from("notification_log")
      .select("id")
      .eq("human_id", h.id)
      .eq("trigger_type", "welcome")
      .in("status", ["pending", "sent"])
      .limit(1)
      .maybeSingle();
    if (priorWelcome?.id) {
      return json(req, { ok: true, skipped: "already welcomed" });
    }

    let pendingLogId: string | null = null;
    const { data: claimed, error: claimErr } = await supabase
      .from("notification_log")
      .insert({
        booking_id: null,
        group_id: null,
        human_id: h.id,
        channel: initialChannel,
        trigger_type: "welcome",
        status: "pending",
      })
      .select("id")
      .maybeSingle();

    if (claimErr) {
      if (claimErr.code === "23505") {
        return json(req, { ok: true, skipped: "already welcomed" });
      }
      console.warn(
        `notify-customer-welcome: pending claim failed for ${h.id} (${claimErr.code ?? "?"}: ${claimErr.message})`,
      );
    } else if (claimed?.id) {
      pendingLogId = claimed.id as string;
    }

    // 4. Send cascade. Unknown outcomes fail CLOSED (no fallback onto another
    //    channel) because the first provider may already have delivered it.
    let channel: "whatsapp" | "sms" | "email" = initialChannel;
    let sent = false;
    let outcomeUnknown = false;
    let providerMessageId: string | null = null;
    let failDetail: string | null = null;

    if (canWhatsApp) {
      const wa = await invokeWhatsAppTemplate(h.phone as string, firstName, h.id);
      channel = "whatsapp";
      if (wa.ok) {
        sent = true;
        providerMessageId = wa.metaMessageId;
      } else if (failedSendMayHaveGone(wa)) {
        outcomeUnknown = true;
        failDetail = wa.detail ?? "WhatsApp outcome unknown";
        console.error(`notify-customer-welcome: WhatsApp outcome unknown for ${h.id} — stopping cascade`);
      } else {
        failDetail = wa.detail ?? "WhatsApp send failed";
        console.warn(`notify-customer-welcome: WhatsApp failed for ${h.id} — ${failDetail}; falling back`);
      }
    }

    // House-style plain-text body for SMS / email fallbacks. Friendly, short.
    const fallbackText =
      `Hi ${firstName}, welcome to the Pack! 🐾 You're all set up with Smarter Dog ` +
      `Grooming Salon and can now book appointments. See you soon!`;

    // 5. FALLBACK: SMS via sms-send (records inbox thread + shared STOP handling).
    if (!sent && !outcomeUnknown && canSms) {
      if (!SEND_INTERNAL_SECRET) {
        channel = "sms";
        failDetail = "SEND_INTERNAL_SECRET not configured";
      } else {
        const sms = await invokeInternal("sms-send", {
          mode: "template",
          to: h.phone,
          text: fallbackText,
          template_name: "welcome_to_the_pack",
          human_id: h.id,
        });
        channel = "sms";
        if (sms.ok && sms.body.ok === true) {
          sent = true;
          providerMessageId = typeof sms.body.sid === "string" ? sms.body.sid : null;
        } else if (failedSendMayHaveGone(sms)) {
          outcomeUnknown = true;
          failDetail = String(sms.body.error ?? sms.body.detail ?? `sms-send HTTP ${sms.status}`);
          console.error(`notify-customer-welcome: SMS outcome unknown for ${h.id} — stopping cascade`);
        } else {
          failDetail = String(sms.body.error ?? sms.body.detail ?? `sms-send HTTP ${sms.status}`);
        }
      }
    }

    // 6. FALLBACK: email (only after definite non-delivery of earlier channels).
    if (!sent && !outcomeUnknown && canEmail) {
      const emailRes = await sendEmailDetailed(
        h.email as string,
        "Welcome to the Pack — Smarter Dog Grooming",
        fallbackText,
      );
      channel = "email";
      sent = emailRes.ok;
      if (!sent) {
        if (emailRes.outcome === "unknown") {
          outcomeUnknown = true;
        }
        failDetail = emailRes.errorMessage ?? "Email delivery failed — check provider logs";
      }
    }

    const finalError = sent
      ? null
      : outcomeUnknown
      ? unknownOutcomeLogMessage(failDetail ?? "Provider did not confirm welcome delivery.")
      : (failDetail ?? "Welcome delivery failed — check provider logs");

    if (pendingLogId) {
      const { error: updErr } = await supabase
        .from("notification_log")
        .update({
          channel,
          status: sent ? "sent" : "failed",
          provider_message_id: sent ? providerMessageId : null,
          error_message: finalError,
          sent_at: sent ? new Date().toISOString() : null,
        })
        .eq("id", pendingLogId);
      if (updErr) {
        console.warn(`notify-customer-welcome: log finalisation failed for ${h.id}: ${updErr.message}`);
      }
    } else {
      const { error: logErr } = await supabase.from("notification_log").insert({
        booking_id: null,
        group_id: null,
        human_id: h.id,
        channel,
        trigger_type: "welcome",
        status: sent ? "sent" : "failed",
        provider_message_id: sent ? providerMessageId : null,
        error_message: finalError,
        sent_at: sent ? new Date().toISOString() : null,
      });
      if (logErr) {
        console.warn(
          `notify-customer-welcome: notification_log insert failed for ${h.id} (${logErr.code ?? "?"}: ${logErr.message}) — ` +
            `send outcome was ${sent ? "sent" : "failed"} on ${channel}. ` +
            `If this is a CHECK violation, add 'welcome' to notification_log_trigger_type_check.`,
        );
      }
    }

    return json(
      req,
      {
        ok: sent,
        channel,
        human_id: h.id,
        ...(sent ? {} : { outcome: outcomeUnknown ? "unknown" : "not_sent", detail: finalError }),
      },
      200,
    );
  } catch (err) {
    console.error("notify-customer-welcome error:", err);
    return json(req, { error: "internal error" }, 500);
  }
});
