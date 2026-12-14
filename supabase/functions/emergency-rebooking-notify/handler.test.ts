import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { createEmergencyNotifyHandler, type EmergencyNotifyDeps } from "./handler.ts";
import type { DispatchDependencies } from "./dispatch.ts";

const CLOSURE = "29000000-0000-4000-8000-000000000001";

function deps(opts: { user?: boolean; staff?: boolean; enabled?: boolean; drained?: string[] } = {}): EmergencyNotifyDeps {
  const drained = opts.drained ?? [];
  return {
    isEnabled: () => opts.enabled ?? true,
    allowedOrigins: new Set(["https://smarterdog.co.uk"]),
    userClient: () => ({
      auth: { getUser: () => Promise.resolve({ data: { user: opts.user === false ? null : { id: "staff" } }, error: null }) },
      rpc: () => Promise.resolve({ data: opts.staff ?? true, error: null }),
    }),
    dispatch: () => ({ route: "whatsapp_sms" } as unknown as DispatchDependencies),
    drain: (closureId: string) => {
      drained.push(closureId);
      return Promise.resolve("complete");
    },
  };
}

function post(body: unknown, auth = "Bearer staff-jwt") {
  return new Request("https://example.test/functions/v1/emergency-rebooking-notify", {
    method: "POST",
    headers: { "content-type": "application/json", ...(auth ? { authorization: auth } : {}) },
    body: JSON.stringify(body),
  });
}

const good = { action: "dispatch", closure_id: CLOSURE };

Deno.test("no session is 401, a non-staff session is 403, and neither drains anything", async () => {
  const drained: string[] = [];
  assertEquals((await createEmergencyNotifyHandler(deps({ drained }))(post(good, ""))).status, 401);
  assertEquals((await createEmergencyNotifyHandler(deps({ user: false, drained }))(post(good))).status, 401);
  assertEquals((await createEmergencyNotifyHandler(deps({ staff: false, drained }))(post(good))).status, 403);
  assertEquals(drained, []);
});

Deno.test("the feature flag defaults the endpoint shut", async () => {
  const drained: string[] = [];
  const res = await createEmergencyNotifyHandler(deps({ enabled: false, drained }))(post(good));
  assertEquals(res.status, 409);
  assertEquals(await res.json(), { ok: false, code: "feature_disabled" });
  assertEquals(drained, []);
});

Deno.test("only a dispatch of a well-formed closure id is accepted", async () => {
  const handler = createEmergencyNotifyHandler(deps());
  assertEquals((await handler(post({ action: "send", closure_id: CLOSURE }))).status, 400);
  assertEquals((await handler(post({ action: "dispatch", closure_id: "1; drop" }))).status, 400);
});

Deno.test("staff dispatch drains that closure", async () => {
  const drained: string[] = [];
  const res = await createEmergencyNotifyHandler(deps({ drained }))(post(good));
  assertEquals(await res.json(), { ok: true });
  assertEquals(drained, [CLOSURE]);
});
