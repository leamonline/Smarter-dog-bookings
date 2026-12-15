// emergency-rebooking-notify: the staff dashboard asks for the approved
// invitations of one closure to be sent now.
//
// Body: { action: "dispatch", closure_id: uuid }
//
// Off unless EMERGENCY_REBOOKING_ENABLED=1 and the route is configured
// (EMERGENCY_REBOOKING_NOTIFICATION_ROUTE=whatsapp_sms, plus SEND_INTERNAL_SECRET
// for the onward call). With either missing nothing is claimed or sent, and
// approved invitations simply wait. The recovery job (notify-booking-confirmed,
// webhook bearer) drains whatever is left pending.
import { createClient, type SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2";
import { buildAllowedOrigins, buildCorsHeaders } from "../_shared/cors.ts";
import { createInternalInvoker } from "../_shared/internalInvoker.ts";
import { type DispatchDependencies, drainEmergencyClosure } from "./dispatch.ts";

const UUID = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;

type UserClient = {
  auth: { getUser: () => Promise<{ data: { user: unknown } | null; error: unknown }> };
  rpc: (fn: string) => PromiseLike<{ data: unknown; error: unknown }>;
};

export interface EmergencyNotifyDeps {
  isEnabled: () => boolean;
  allowedOrigins: Set<string>;
  userClient: (authorization: string) => UserClient;
  dispatch: () => DispatchDependencies;
  drain?: typeof drainEmergencyClosure;
}

function defaultDeps(): EmergencyNotifyDeps {
  const url = Deno.env.get("SUPABASE_URL") ?? "";
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
  const internalSecret = Deno.env.get("SEND_INTERNAL_SECRET") ?? "";
  return {
    isEnabled: () => Deno.env.get("EMERGENCY_REBOOKING_ENABLED") === "1",
    allowedOrigins: buildAllowedOrigins("EMERGENCY_REBOOKING_ALLOWED_ORIGINS"),
    userClient: (authorization) =>
      createClient(url, anonKey, { global: { headers: { Authorization: authorization } } }) as unknown as UserClient,
    dispatch: () => ({
      admin: createClient(url, serviceRoleKey) as SupabaseClient,
      invokeInternal: createInternalInvoker({ supabaseUrl: url, serviceRoleKey, internalSecret }),
      templateId: Deno.env.get("EMERGENCY_REBOOKING_META_TEMPLATE_ID") ?? "",
      route: internalSecret ? (Deno.env.get("EMERGENCY_REBOOKING_NOTIFICATION_ROUTE") ?? "") : "",
    }),
  };
}

export function createEmergencyNotifyHandler(deps: EmergencyNotifyDeps) {
  return async function handle(req: Request): Promise<Response> {
    const cors = buildCorsHeaders(req, deps.allowedOrigins);
    const json = (body: unknown, status = 200) =>
      new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (req.method !== "POST") return json({ ok: false, error: "method not allowed" }, 405);

    // Staff JWT: who is calling, then whether they are staff, under their own token.
    const authorization = req.headers.get("authorization");
    if (!authorization) return json({ ok: false, error: "Unauthorized" }, 401);
    const userClient = deps.userClient(authorization);
    const { data: userRes, error: userErr } = await userClient.auth.getUser();
    if (userErr || !userRes?.user) return json({ ok: false, error: "Unauthorized" }, 401);
    const { data: staffCheck, error: staffErr } = await userClient.rpc("is_staff");
    if (staffErr || staffCheck !== true) return json({ ok: false, error: "Forbidden" }, 403);

    if (!deps.isEnabled()) return json({ ok: false, code: "feature_disabled" }, 409);

    let body: { action?: unknown; closure_id?: unknown } = {};
    try {
      body = await req.json();
    } catch {
      return json({ ok: false, error: "bad json" }, 400);
    }
    if (body.action !== "dispatch" || typeof body.closure_id !== "string" || !UUID.test(body.closure_id)) {
      return json({ ok: false, error: "action 'dispatch' and a closure_id are required" }, 400);
    }

    const outcome = await (deps.drain ?? drainEmergencyClosure)(body.closure_id, deps.dispatch());
    if (outcome === "unavailable") return json({ ok: false, unavailable: true });
    if (outcome === "delivery_unknown") return json({ ok: false, deliveryUnknown: true });
    return json({ ok: true });
  };
}

let defaultHandler: ((req: Request) => Promise<Response>) | null = null;
export function handleEmergencyRebookingNotify(req: Request): Promise<Response> {
  defaultHandler ??= createEmergencyNotifyHandler(defaultDeps());
  return defaultHandler(req);
}
