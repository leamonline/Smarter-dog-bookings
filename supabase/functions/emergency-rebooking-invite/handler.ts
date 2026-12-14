import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { buildAllowedOrigins, buildCorsHeaders } from "../_shared/cors.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";

const RATE_WINDOW_SECONDS = 900;
const IP_MAX_ATTEMPTS = 60;
const TOKEN_MAX_ATTEMPTS = 30;
const GLOBAL_MAX_ATTEMPTS = 1000;

export function verifyEmergencyInvitationToken(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (trimmed.length < 24 || trimmed.length > 128) return null;
  if (!/^[A-Za-z0-9_-]+$/.test(trimmed)) return null;
  return trimmed;
}

// One hash for issuing (emergency-rebooking-notify) and resolving (here).
export { hashInvitationToken } from "../_shared/emergencyRebookingDelivery.ts";
import { hashInvitationToken } from "../_shared/emergencyRebookingDelivery.ts";

function getClientIp(req: Request): string {
  const cf = req.headers.get("cf-connecting-ip");
  if (cf) return cf.trim();
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0]!.trim();
  return "unknown";
}

function safeRebookingConflictMessage(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes("slot is full") || lower.includes("capacity") || lower.includes("fully booked")) {
    return "That appointment time has just been filled. Please choose another available time.";
  }
  if (lower.includes("same_dog_already_booked")) {
    return "One of your dogs already has an appointment on that date.";
  }
  if (lower.includes("pregnant")) {
    return "Because of a dog's pregnancy flag, our team needs to arrange this appointment directly. Please choose 'None of these dates work' or call the salon.";
  }
  if (lower.includes("blocked_slot")) {
    return "That time slot is unavailable for this account. Please pick another time.";
  }
  if (lower.includes("already_resolved") || lower.includes("already_changed")) {
    return "This appointment has already been updated. Refresh this page to see its latest status.";
  }
  return "That replacement slot is no longer available. Please pick another time or let us know none of the dates work.";
}

export interface EmergencyInviteDeps {
  isEnabled?: () => boolean;
  allowedOrigins?: Set<string>;
  rpc: (
    fn: string,
    args: Record<string, unknown>,
  ) => Promise<{ data: unknown; error: { code?: string; message?: string; details?: string } | null }>;
}

const defaultAllowedOrigins = buildAllowedOrigins("EMERGENCY_REBOOKING_ALLOWED_ORIGINS");

function createDefaultDeps(): EmergencyInviteDeps {
  const client = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  return {
    isEnabled: () => Deno.env.get("EMERGENCY_REBOOKING_ENABLED") === "1",
    allowedOrigins: defaultAllowedOrigins,
    rpc: async (fn, args) => {
      const { data, error } = await client.rpc(fn, args);
      return { data, error };
    },
  };
}

export function createEmergencyRebookingInviteHandler(customDeps?: EmergencyInviteDeps) {
  return async function handleEmergencyRebookingInvite(req: Request): Promise<Response> {
    const deps = customDeps ?? createDefaultDeps();
    const allowedOrigins = deps.allowedOrigins ?? defaultAllowedOrigins;
    const cors = buildCorsHeaders(req, allowedOrigins);

    if (req.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: cors });
    }

    const json = (body: unknown, status = 200) =>
      new Response(JSON.stringify(body), {
        status,
        headers: {
          ...cors,
          "Content-Type": "application/json",
          "Cache-Control": "no-store",
        },
      });

    if (req.method !== "POST") {
      return json({ error: "Method not allowed" }, 405);
    }

    const enabled = deps.isEnabled
      ? deps.isEnabled()
      : Deno.env.get("EMERGENCY_REBOOKING_ENABLED") === "1";
    if (!enabled) {
      return json({ status: "unavailable" }, 200);
    }

    let body: Record<string, unknown> = {};
    try {
      const parsed = await req.json();
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        body = parsed as Record<string, unknown>;
      }
    } catch {
      return json({ status: "unavailable" }, 400);
    }

    const verifiedToken = verifyEmergencyInvitationToken(body.token);
    if (!verifiedToken) {
      // Not a token at all: refused before any lookup. The body is the same
      // uniform "unavailable" the page shows for an unknown or spent link.
      return json({ status: "unavailable" }, 401);
    }

    const tokenHash = await hashInvitationToken(verifiedToken);
    const clientIp = getClientIp(req);

    // Rate-limit by IP, by token prefix, and globally (fail closed on DB errors).
    const buckets: Array<{ bucket: string; max: number }> = [
      { bucket: `ip:${clientIp}`, max: IP_MAX_ATTEMPTS },
      { bucket: `tok:${tokenHash.slice(0, 16)}`, max: TOKEN_MAX_ATTEMPTS },
      { bucket: "__global__", max: GLOBAL_MAX_ATTEMPTS },
    ];
    for (const check of buckets) {
      const rl = await deps.rpc("emergency_rebooking_rate_limit", {
        p_bucket: check.bucket,
        p_window_seconds: RATE_WINDOW_SECONDS,
        p_max_attempts: check.max,
      });
      if (rl.error) {
        return json({ error: "Temporarily unavailable. Please try again in a moment." }, 503);
      }
      if (rl.data !== true) {
        return json({ error: "Too many requests. Please wait a few minutes and try again." }, 429);
      }
    }

    const action = typeof body.action === "string" ? body.action : "resolve";

    if (action === "resolve") {
      const res = await deps.rpc("emergency_rebooking_resolve_invitation", {
        p_token_hash: tokenHash,
        p_record_view: body.recordView !== false,
      });
      if (res.error) {
        return json({ status: "unavailable" }, 200);
      }
      return json(res.data ?? { status: "unavailable" }, 200);
    }

    if (action === "decline_dates") {
      const note = typeof body.note === "string" ? body.note.slice(0, 500) : null;
      const res = await deps.rpc("emergency_rebooking_submit_choice", {
        p_token_hash: tokenHash,
        p_action: "decline_dates",
        p_input: note ? { note } : {},
      });
      if (res.error) {
        const msg = res.error.message ?? "";
        if (res.error.code === "P0002" || msg.includes("invitation_unavailable")) {
          return json({ status: "unavailable" }, 404);
        }
        return json({ error: "Could not save your response. Please try again." }, 409);
      }
      return json(res.data ?? { status: "declined" }, 200);
    }

    if (action === "rebook") {
      const idempotencyKey = typeof body.idempotencyKey === "string" ? body.idempotencyKey.trim() : "";
      const targetDate = typeof body.targetDate === "string" ? body.targetDate.trim() : "";
      const allocations = Array.isArray(body.allocations) ? body.allocations : null;
      if (
        !idempotencyKey ||
        !/^\d{4}-\d{2}-\d{2}$/.test(targetDate) ||
        !allocations ||
        allocations.length < 1 ||
        allocations.length > 4
      ) {
        return json({ error: "Please choose a replacement date and slot for each dog." }, 400);
      }

      const res = await deps.rpc("emergency_rebooking_submit_choice", {
        p_token_hash: tokenHash,
        p_action: "rebook",
        p_input: { idempotencyKey, targetDate, allocations },
      });
      if (res.error) {
        const msg = res.error.message ?? "";
        if (res.error.code === "P0002" || msg.includes("invitation_unavailable")) {
          return json({ status: "unavailable" }, 404);
        }
        if (msg.includes("rebooking_idempotency_conflict")) {
          return json({ error: "Submission conflicted with an earlier choice. Refresh to view your appointment." }, 409);
        }
        return json({ error: safeRebookingConflictMessage(msg) }, 409);
      }
      return json(res.data ?? { status: "rebooked" }, 200);
    }

    return json({ error: "Unsupported action" }, 400);
  };
}

export const handleEmergencyRebookingInvite = createEmergencyRebookingInviteHandler();
