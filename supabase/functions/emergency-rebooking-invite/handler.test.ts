import { assertEquals } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import {
  createEmergencyRebookingInviteHandler,
  hashInvitationToken,
} from "./handler.ts";

const VALID_TOKEN = "a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6";

function post(body: unknown, origin = "https://smarterdog.co.uk") {
  return new Request("https://example.supabase.co/functions/v1/emergency-rebooking-invite", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      origin,
      "cf-connecting-ip": "203.0.113.10",
    },
    body: JSON.stringify(body),
  });
}

Deno.test("returns uniform unavailable when feature flag is disabled", async () => {
  const calls: string[] = [];
  const handler = createEmergencyRebookingInviteHandler({
    isEnabled: () => false,
    allowedOrigins: new Set(["https://smarterdog.co.uk"]),
    rpc: async (fn) => {
      calls.push(fn);
      return { data: null, error: null };
    },
  });

  const res = await handler(post({ token: VALID_TOKEN, action: "resolve" }));
  assertEquals(res.status, 200);
  assertEquals(await res.json(), { status: "unavailable" });
  assertEquals(calls.length, 0);
});

Deno.test("rejects malformed or short tokens before hitting DB", async () => {
  const calls: string[] = [];
  const handler = createEmergencyRebookingInviteHandler({
    isEnabled: () => true,
    allowedOrigins: new Set(["https://smarterdog.co.uk"]),
    rpc: async (fn) => {
      calls.push(fn);
      return { data: null, error: null };
    },
  });

  const res = await handler(post({ token: "too-short", action: "resolve" }));
  assertEquals(res.status, 401);
  assertEquals(await res.json(), { status: "unavailable" });
  assertEquals(calls.length, 0);
});

Deno.test("enforces 429 rate limit", async () => {
  const handler = createEmergencyRebookingInviteHandler({
    isEnabled: () => true,
    allowedOrigins: new Set(["https://smarterdog.co.uk"]),
    rpc: async (fn) => {
      if (fn === "emergency_rebooking_rate_limit") {
        return { data: false, error: null };
      }
      return { data: null, error: null };
    },
  });

  const res = await handler(post({ token: VALID_TOKEN, action: "resolve" }));
  assertEquals(res.status, 429);
});

Deno.test("hashes token before calling resolve RPC and never passes plaintext token", async () => {
  const expectedHash = await hashInvitationToken(VALID_TOKEN);
  const captured: { args: Record<string, unknown> | null } = { args: null };
  const handler = createEmergencyRebookingInviteHandler({
    isEnabled: () => true,
    allowedOrigins: new Set(["https://smarterdog.co.uk"]),
    rpc: async (fn, args) => {
      if (fn === "emergency_rebooking_rate_limit") {
        return { data: true, error: null };
      }
      captured.args = args;
      return { data: { status: "active", closureDate: "2099-07-06" }, error: null };
    },
  });

  const res = await handler(post({ token: VALID_TOKEN, action: "resolve" }));
  assertEquals(res.status, 200);
  assertEquals(captured.args?.p_token_hash, expectedHash);
  assertEquals(JSON.stringify(captured.args).includes(VALID_TOKEN), false);
});

Deno.test("maps capacity conflict on rebook to 409 and unknown invitation to 404 unavailable", async () => {
  const conflictHandler = createEmergencyRebookingInviteHandler({
    isEnabled: () => true,
    allowedOrigins: new Set(["https://smarterdog.co.uk"]),
    rpc: async (fn) => {
      if (fn === "emergency_rebooking_rate_limit") return { data: true, error: null };
      return { data: null, error: { code: "P0001", message: "Slot is full" } };
    },
  });

  const conflictRes = await conflictHandler(
    post({
      token: VALID_TOKEN,
      action: "rebook",
      idempotencyKey: "k-1",
      targetDate: "2099-07-13",
      allocations: [{ bookingId: "b1", dogId: "d1", slot: "08:30" }],
    }),
  );
  assertEquals(conflictRes.status, 409);

  const missingHandler = createEmergencyRebookingInviteHandler({
    isEnabled: () => true,
    allowedOrigins: new Set(["https://smarterdog.co.uk"]),
    rpc: async (fn) => {
      if (fn === "emergency_rebooking_rate_limit") return { data: true, error: null };
      return { data: null, error: { code: "P0002", message: "invitation_unavailable" } };
    },
  });
  const missingRes = await missingHandler(post({ token: VALID_TOKEN, action: "decline_dates" }));
  assertEquals(missingRes.status, 404);
  assertEquals(await missingRes.json(), { status: "unavailable" });
});
