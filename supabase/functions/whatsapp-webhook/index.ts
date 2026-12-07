// ============================================================
// supabase/functions/whatsapp-webhook/index.ts
//
// The single public entrypoint for Meta WhatsApp Cloud API.
// Does three things and three things only:
//
//   1. Handle GET — Meta's one-time verification handshake when
//      the webhook URL is registered. Echoes `hub.challenge` if
//      `hub.verify_token` matches our shared secret.
//
//   2. Handle POST — verify the X-Hub-Signature-256 HMAC using
//      META_APP_SECRET on the raw body, then persist the payload
//      to whatsapp_events. Return 200 within ~200ms.
//
//   3. Log everything — even invalid signatures are written
//      (with signature_valid = false) so we have a forensic trail.
//
//   4. Apply message_template_status_update events to
//      whatsapp_templates. Template review is asynchronous — Meta
//      returns PENDING at submission and decides hours later — and
//      the broadcast gate opens only on status='approved'. The only
//      other path to that status is whatsapp-admin's `sync_templates`
//      action, which nothing calls on a schedule, so without this an
//      approved template stays 'pending' locally until someone runs
//      the sync by hand. This is a single-row status write off a
//      payload we have already verified and persisted; it does not
//      justify its own downstream job.
//
// What this function does NOT do:
//   - Call Claude. That happens downstream via pg_net trigger.
//   - Update conversations or messages tables. Downstream job.
//   - Send replies. That's whatsapp-send.
//
// Deployment note:
//   Meta will not send a JWT with its webhook calls. Deploy with:
//     supabase functions deploy whatsapp-webhook --project-ref "<project-ref>" --no-verify-jwt
//   This is safe because we do our own signature check.
//
// Env vars required:
//   SUPABASE_URL
//   SUPABASE_SERVICE_ROLE_KEY
//   META_APP_SECRET            — from Meta App Dashboard → Settings → Basic
//   META_WEBHOOK_VERIFY_TOKEN  — any long random string, matches the one
//                                entered in the Meta webhook config UI
// ============================================================

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient, SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2";
import { timingSafeEqualHeader } from "../_shared/webhook-auth.ts";
import { parseTemplateStatusEvent } from "../_shared/templates.ts";

// The webhook field carrying template review outcomes. Subscribed on the
// whatsapp_business_account topic alongside `messages`.
const TEMPLATE_STATUS_FIELD = "message_template_status_update";

// ── Environment ─────────────────────────────────────────────
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const META_APP_SECRET = Deno.env.get("META_APP_SECRET") ?? "";
const META_WEBHOOK_VERIFY_TOKEN = Deno.env.get("META_WEBHOOK_VERIFY_TOKEN") ?? "";

/** Cap webhook POST bodies at 256 KB to prevent unbounded memory/DB writes. */
const MAX_WEBHOOK_BYTES = 262_144;

// ── Types (minimal — we keep the full payload in jsonb) ──────
interface MetaChange {
  field: string;
  value: {
    messaging_product?: string;
    metadata?: { display_phone_number?: string; phone_number_id?: string };
    contacts?: Array<{ wa_id?: string; profile?: { name?: string } }>;
    messages?: Array<{ id?: string; from?: string; type?: string }>;
    statuses?: Array<{ id?: string; recipient_id?: string; status?: string }>;
  };
}

interface MetaWebhookBody {
  object?: string;
  entry?: Array<{ id?: string; changes?: MetaChange[] }>;
}

// ── Helpers ──────────────────────────────────────────────────

/**
 * Verify Meta's X-Hub-Signature-256 header against the raw body.
 * The signature is sha256 HMAC of the raw body using the app secret.
 * We use Web Crypto and a timing-safe compare.
 *
 * CRITICAL: `body` must be the RAW, byte-exact request body.
 * If we JSON.parse and re-stringify, whitespace differences break
 * the HMAC. That's why the caller reads the ArrayBuffer first.
 */
async function verifySignature(
  rawBody: ArrayBuffer,
  headerValue: string | null,
  appSecret: string,
): Promise<boolean> {
  if (!appSecret || !headerValue) return false;

  // Meta sends "sha256=<hex>"
  const [algo, hex] = headerValue.split("=");
  if (algo !== "sha256" || !hex) return false;

  // Derive HMAC key from app secret
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(appSecret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );

  const sigBuf = await crypto.subtle.sign("HMAC", key, rawBody);

  // Convert both to Uint8Array of equal length, then compare byte-by-byte.
  const expected = new Uint8Array(sigBuf);
  const got = hexToBytes(hex);
  if (got.length !== expected.length) return false;

  // Timing-safe compare (constant-time)
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= expected[i] ^ got[i];
  return diff === 0;
}

function hexToBytes(hex: string): Uint8Array {
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(hex.substr(i * 2, 2), 16);
  }
  return out;
}

/**
 * Best-effort extraction of the event type and first message/phone.
 * We persist the full payload regardless; these fields just make
 * whatsapp_events queryable by hand during debugging.
 */
function summarise(body: MetaWebhookBody): {
  event_type: string | null;
  phone_e164: string | null;
  meta_message_id: string | null;
} {
  const change = body.entry?.[0]?.changes?.[0];
  if (!change) return { event_type: null, phone_e164: null, meta_message_id: null };

  const eventType = change.field ?? null;

  // Prefer inbound message, fall back to status event
  const msg = change.value?.messages?.[0];
  const stat = change.value?.statuses?.[0];

  const waId =
    change.value?.contacts?.[0]?.wa_id ??
    msg?.from ??
    stat?.recipient_id ??
    null;

  // Meta returns wa_id like "447700900123" (no +). Normalise to E.164.
  const phone = waId ? `+${waId.replace(/\D/g, "")}` : null;
  const metaMessageId = msg?.id ?? stat?.id ?? null;

  return {
    event_type: eventType,
    phone_e164: phone,
    meta_message_id: metaMessageId,
  };
}

/**
 * Mirror Meta's template review decisions onto whatsapp_templates.
 *
 * Strictly best-effort: the raw payload is already safely in whatsapp_events
 * by the time we get here, so a failure loses nothing that `sync_templates`
 * can't reconcile later. It must never turn into a non-2xx — Meta retries on
 * 5xx and we would duplicate the event row we just wrote.
 *
 * Matches rows on name+language (as sync_templates and create_template do)
 * rather than meta_id, because the very first status webhook for a template
 * submitted outside this app is the event that first teaches us its meta_id.
 */
async function applyTemplateStatusUpdates(
  supabase: SupabaseClient,
  body: MetaWebhookBody,
): Promise<void> {
  for (const entry of body.entry ?? []) {
    for (const change of entry.changes ?? []) {
      if (change?.field !== TEMPLATE_STATUS_FIELD) continue;

      const update = parseTemplateStatusEvent(change.value);
      if (!update) continue;

      const { error, count } = await supabase
        .from("whatsapp_templates")
        .update({
          status: update.status,
          rejection_reason: update.rejectionReason,
          ...(update.metaId ? { meta_id: update.metaId } : {}),
          ...(update.category ? { category: update.category } : {}),
        }, { count: "exact" })
        .eq("name", update.name)
        .eq("language", update.language);

      if (error) {
        console.error(
          `template status update failed for ${update.name}/${update.language}:`,
          error,
        );
      } else if (!count) {
        // Meta sends status events for every template on the WABA, including
        // ones this app never submitted. Not an error — just not ours.
        console.log(
          `template status ${update.status} for untracked ${update.name}/${update.language}`,
        );
      } else {
        console.log(
          `template ${update.name}/${update.language} → ${update.status}`,
        );
      }
    }
  }
}

// ── Handler ──────────────────────────────────────────────────
serve(async (req) => {
  const url = new URL(req.url);

  // ───── GET: Meta's verification handshake ─────
  if (req.method === "GET") {
    const mode = url.searchParams.get("hub.mode");
    const token = url.searchParams.get("hub.verify_token");
    const challenge = url.searchParams.get("hub.challenge");

    if (mode === "subscribe" && timingSafeEqualHeader(token, META_WEBHOOK_VERIFY_TOKEN) && challenge) {
      return new Response(challenge, {
        status: 200,
        headers: { "Content-Type": "text/plain" },
      });
    }

    // Any other GET — reject without echoing the challenge
    return new Response("forbidden", { status: 403 });
  }

  // ───── POST: real event ─────
  if (req.method !== "POST") {
    return new Response("method not allowed", { status: 405 });
  }

  const contentLengthHeader = req.headers.get("content-length");
  if (contentLengthHeader) {
    const declaredLength = Number(contentLengthHeader);
    if (Number.isFinite(declaredLength) && declaredLength > MAX_WEBHOOK_BYTES) {
      return new Response("payload too large", { status: 413 });
    }
  }

  // Read raw body for HMAC verification, bounded at MAX_WEBHOOK_BYTES so
  // oversized unauthenticated payloads cannot exhaust memory or bloat storage.
  let rawBody: ArrayBuffer;
  if (req.body) {
    const reader = req.body.getReader();
    const chunks: Uint8Array[] = [];
    let total = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        total += value.byteLength;
        if (total > MAX_WEBHOOK_BYTES) {
          await reader.cancel().catch(() => undefined);
          return new Response("payload too large", { status: 413 });
        }
        chunks.push(value);
      }
    }
    const combined = new Uint8Array(total);
    let offset = 0;
    for (const chunk of chunks) {
      combined.set(chunk, offset);
      offset += chunk.byteLength;
    }
    rawBody = combined.buffer;
  } else {
    rawBody = await req.arrayBuffer();
    if (rawBody.byteLength > MAX_WEBHOOK_BYTES) {
      return new Response("payload too large", { status: 413 });
    }
  }
  const signatureHeader = req.headers.get("x-hub-signature-256");

  const signatureValid = await verifySignature(
    rawBody,
    signatureHeader,
    META_APP_SECRET,
  );

  // Parse body regardless — we log failed-signature events too,
  // with signature_valid = false, so we can investigate attacks.
  let parsed: MetaWebhookBody = {};
  try {
    parsed = JSON.parse(new TextDecoder().decode(rawBody));
  } catch {
    // Keep going with empty body; we'll still log what we can.
  }

  const { event_type, phone_e164, meta_message_id } = summarise(parsed);

  // Write the event row. Use service role so RLS doesn't block.
  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

  const { error: insertError } = await supabase.from("whatsapp_events").insert({
    signature: signatureHeader,
    signature_valid: signatureValid,
    event_type,
    phone_e164,
    meta_message_id,
    payload: parsed,
    processing_status: signatureValid ? "pending" : "failed",
    error_message: signatureValid ? null : "signature verification failed",
  });

  if (insertError) {
    // Don't leak DB errors to Meta — they'll retry on 5xx and
    // we'll just duplicate. Log to function logs instead.
    console.error("whatsapp-webhook insert failed:", insertError);
    return new Response("server error", { status: 500 });
  }

  // If signature was invalid we still return 200 — Meta considers
  // any non-2xx a retry signal, and we don't want retries of bad
  // signatures. We've already logged it for investigation.
  if (!signatureValid) {
    console.warn("whatsapp-webhook invalid signature, event logged");
    return new Response("ok", { status: 200 });
  }

  // Signature-gated: only a payload Meta actually signed may mutate template
  // state. Never allowed to fail the request — see the function's doc comment.
  try {
    await applyTemplateStatusUpdates(supabase, parsed);
  } catch (err) {
    console.error("whatsapp-webhook template status update threw:", err);
  }

  return new Response("ok", { status: 200 });
});

// ============================================================
// Local test harness (run in supabase functions serve)
//
// 1) Verification handshake:
//    curl "http://localhost:54321/functions/v1/whatsapp-webhook?\
//    hub.mode=subscribe&hub.verify_token=$META_WEBHOOK_VERIFY_TOKEN\
//    &hub.challenge=hello123"
//    → should echo "hello123"
//
// 2) Fake POST (signature will fail intentionally, row still logged):
//    curl -X POST http://localhost:54321/functions/v1/whatsapp-webhook \
//      -H "Content-Type: application/json" \
//      -H "x-hub-signature-256: sha256=deadbeef" \
//      -d '{"object":"whatsapp_business_account","entry":[]}'
//    → 200 ok, whatsapp_events row with signature_valid=false
//
// 3) Real signed POST: use Meta's webhook tester in the App
//    Dashboard (Webhooks → Send Test). Set the URL to your
//    deployed supabase function URL.
// ============================================================
