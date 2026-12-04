// ============================================================
// supabase/functions/whatsapp-media/index.ts
//
// Backfill/retry fetch of an inbound WhatsApp attachment (photo,
// sticker, video or voice note), by whatsapp_messages id. The primary
// media path is inline at ingest (whatsapp-agent →
// _shared/whatsappMedia.ts); this function exists for messages that
// predate that pipeline (the media id in .raw stays downloadable from
// Meta for 7 days after the webhook) and for retrying an ingest-time
// download that failed.
//
// Callers — any one of:
//   Authorization: Bearer <WEBHOOK_SECRET>   (pg_net / SQL / scripts;
//                                              get_webhook_secret() in SQL)
//   x-internal-secret: <SEND_INTERNAL_SECRET> (a service-role function)
//   Authorization: Bearer <staff session JWT> (the inbox "Load" button;
//                                              auth.getUser() + is_staff())
// Browser calls are limited to WHATSAPP_MEDIA_ALLOWED_ORIGINS (default:
// the salon's production origins).
//
// POST { message_id: "<uuid>", force?: boolean }
//   → { ok: true, media_path, media_mime, signed_url }   (10-min URL,
//     handy for verifying the object without touching the staff UI)
//   → { ok: true, skipped: "already stored", ... } when media_path is
//     already set and force isn't.
//   → { error, reason } on failure, reason being one of
//     too_large | unavailable | storage_failed | no_media | failed.
//
// `force` (re-download over a stored file) is honoured for service
// callers only: staff can fill a gap, not overwrite what is there.
// ============================================================

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { isAuthorizedWebhook, timingSafeEqualHeader } from "../_shared/webhook-auth.ts";
import { buildAllowedOrigins, buildCorsHeaders } from "../_shared/cors.ts";
import {
  fetchAndStoreInboundMedia,
  WHATSAPP_MEDIA_BUCKET,
} from "../_shared/whatsappMedia.ts";
import {
  InboundMediaError,
  type MetaInboundMessage,
} from "../_shared/inboundMessage.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
const META_ACCESS_TOKEN = Deno.env.get("META_ACCESS_TOKEN");
const WEBHOOK_SECRET = Deno.env.get("WEBHOOK_SECRET");
const SEND_INTERNAL_SECRET = Deno.env.get("SEND_INTERNAL_SECRET");

const SIGNED_URL_TTL_SECONDS = 600;

const ALLOWED_ORIGINS = buildAllowedOrigins("WHATSAPP_MEDIA_ALLOWED_ORIGINS");
const corsFor = (req: Request) => buildCorsHeaders(req, ALLOWED_ORIGINS);

function json(req: Request, body: Record<string, unknown>, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsFor(req), "Content-Type": "application/json" },
  });
}

/** Bearer WEBHOOK_SECRET (pg_net/scripts) or x-internal-secret (service-role caller). */
function isServiceCaller(req: Request): boolean {
  if (WEBHOOK_SECRET && isAuthorizedWebhook(req.headers.get("Authorization"), WEBHOOK_SECRET)) {
    return true;
  }
  return timingSafeEqualHeader(req.headers.get("x-internal-secret"), SEND_INTERNAL_SECRET);
}

/**
 * Staff-user path: the inbox "Load" button invokes this function with the
 * staff member's session JWT (supabase.functions.invoke forwards it). The
 * token is verified against GoTrue, then is_staff() runs under that token,
 * so a customer's session is refused. Mirrors notify-customer-welcome.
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

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsFor(req) });
  }
  if (req.method !== "POST") {
    return json(req, { error: "method not allowed" }, 405);
  }

  try {
    const serviceCaller = isServiceCaller(req);
    if (!serviceCaller && !(await isStaffCaller(req))) {
      return json(req, { error: "unauthorized" }, 401);
    }

    if (!META_ACCESS_TOKEN) {
      return json(req, { error: "server misconfiguration: META_ACCESS_TOKEN not set", reason: "failed" }, 500);
    }

    const payload = await req.json().catch(() => null) as
      | { message_id?: string; force?: boolean }
      | null;
    if (!payload?.message_id) {
      return json(req, { error: "message_id is required" }, 400);
    }
    const force = serviceCaller && payload.force === true;

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    const { data: message, error: loadError } = await supabase
      .from("whatsapp_messages")
      .select("id, conversation_id, direction, raw, media_path, media_mime")
      .eq("id", payload.message_id)
      .maybeSingle();
    if (loadError) {
      return json(req, { error: `message lookup failed: ${loadError.message}`, reason: "failed" }, 500);
    }
    if (!message) {
      return json(req, { error: "message not found", reason: "no_media" }, 404);
    }
    if (message.direction !== "inbound") {
      return json(req, { error: "only inbound messages carry fetchable media", reason: "no_media" }, 400);
    }

    const signedUrlFor = async (path: string) => {
      const { data } = await supabase.storage
        .from(WHATSAPP_MEDIA_BUCKET)
        .createSignedUrl(path, SIGNED_URL_TTL_SECONDS);
      return data?.signedUrl ?? null;
    };

    if (message.media_path && !force) {
      return json(req, {
        ok: true,
        skipped: "already stored",
        media_path: message.media_path,
        media_mime: message.media_mime,
        signed_url: await signedUrlFor(message.media_path),
      }, 200);
    }

    const stored = await fetchAndStoreInboundMedia(
      supabase,
      META_ACCESS_TOKEN,
      message.conversation_id,
      message.id,
      (message.raw ?? {}) as MetaInboundMessage,
    );
    if (!stored) {
      return json(
        req,
        { error: "message carries no fetchable media (image/sticker/video/audio)", reason: "no_media" },
        400,
      );
    }

    return json(req, {
      ok: true,
      media_path: stored.mediaPath,
      media_mime: stored.mimeType,
      signed_url: await signedUrlFor(stored.mediaPath),
    }, 200);
  } catch (err) {
    console.error("whatsapp-media failed:", err);
    if (err instanceof InboundMediaError) {
      return json(req, { error: err.message, reason: err.code }, err.code === "too_large" ? 413 : 502);
    }
    return json(req, { error: err instanceof Error ? err.message : "unexpected error", reason: "failed" }, 502);
  }
});
