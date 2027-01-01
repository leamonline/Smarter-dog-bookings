// Stage 1, PR A: the hourly SMS chase must never text a customer whose WhatsApp
// may already have arrived, and must never text twice after an SMS whose
// outcome was never confirmed. An unknown send has no provider message id, so
// no delivery receipt can ever clear it; the only safe reading is "leave it
// for staff". Unknown outcomes are stored as status 'failed' with an
// error_message starting "outcome unknown:" (notification_log.status has no
// room for a fourth value, and migrations are applied by hand).
import { assert, assertEquals } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import { inWorld, notice, type Row, world } from "./fakeDatabase.ts";

for (const [key, value] of Object.entries({
  SUPABASE_URL: "http://supabase.test",
  SUPABASE_SERVICE_ROLE_KEY: "test-key",
  WEBHOOK_SECRET: "test-webhook",
  SEND_INTERNAL_SECRET: "test-send",
})) Deno.env.set(key, value);
const { handleSmsFallback } = await import("../handler.ts?unknown-outcome");

const failedReminder = (over: Row = {}): Row =>
  notice({ provider_message_id: null, status: "failed", error_message: "Delivery failed — check provider logs", ...over });

interface Sweep {
  rows: Record<string, unknown>[];
  /** Earlier SMS-chase claim rows already in the log. */
  priorClaims?: Record<string, unknown>[];
  smsSend?: "ok" | "unknown_body" | "server_error" | "no_answer" | "not_sent";
}

async function sweep({ rows, priorClaims = [], smsSend = "ok" }: Sweep) {
  const w = world({ notification_log: [...rows, ...priorClaims] }, {
    onSms: () => {
      switch (smsSend) {
        case "unknown_body":
          return Response.json({ ok: false, outcome: "unknown", code: "delivery_outcome_unknown", error: "x" }, { status: 502 });
        case "server_error": return Response.json({}, { status: 500 });
        case "no_answer": throw new TypeError("connection reset");
        case "not_sent":
          return Response.json({ ok: false, outcome: "not_sent", code: "provider_rejected", error: "send failed" }, { status: 502 });
        default: return Response.json({ ok: true, twilio_sid: "SM-fallback" });
      }
    },
  });
  const response = await inWorld(w, () => handleSmsFallback(new Request("http://fallback.test", { method: "POST", headers: { Authorization: "Bearer test-webhook" } })));
  assertEquals(response.status, 200);
  const on = (method: string) => w.calls.filter((c) => c.method === method && c.path === "/rest/v1/notification_log");
  return {
    json: await response.json(),
    calls: w.calls,
    finalPatch: on("PATCH").at(-1)?.body as Record<string, unknown> | undefined,
    smsCalls: w.sms,
    claims: on("POST"),
  };
}

Deno.test("a WhatsApp row marked 'outcome unknown' is never chased by SMS", async () => {
  const r = await sweep({ rows: [failedReminder({ error_message: "outcome unknown: the provider's answer was lost, so the message may have been sent." })] });
  assertEquals(r.smsCalls.length, 0);
  assertEquals(r.claims.length, 0);
  assertEquals(r.json.sms_sent, 0);
});

Deno.test("a plainly failed WhatsApp row is still chased (unchanged)", async () => {
  const r = await sweep({ rows: [failedReminder()] });
  assertEquals(r.smsCalls.length, 1);
  assertEquals(r.json.sms_sent, 1);
  assertEquals(r.finalPatch?.status, "sent");
});

Deno.test("an SMS chase whose outcome is unknown is logged failed with the marker, once", async () => {
  const r = await sweep({ rows: [failedReminder()], smsSend: "unknown_body" });
  assertEquals(r.smsCalls.length, 1, "one attempt");
  assertEquals(r.finalPatch?.status, "failed");
  assertEquals(String(r.finalPatch?.error_message).startsWith("outcome unknown:"), true);
  assertEquals(r.finalPatch?.provider_message_id, null);
});

Deno.test("an SMS chase that gets a 5xx with no outcome is also unknown", async () => {
  const r = await sweep({ rows: [failedReminder()], smsSend: "server_error" });
  assertEquals(String(r.finalPatch?.error_message).startsWith("outcome unknown:"), true);
});

Deno.test("a call to sms-send that gets no answer at all is unknown, not a crash, and not retried", async () => {
  const r = await sweep({ rows: [failedReminder()], smsSend: "no_answer" });
  assertEquals(r.smsCalls.length, 1);
  assertEquals(String(r.finalPatch?.error_message).startsWith("outcome unknown:"), true);
});

Deno.test("a definite refusal by sms-send is logged as a plain failure (so the next run may try again)", async () => {
  const r = await sweep({ rows: [failedReminder()], smsSend: "not_sent" });
  assertEquals(r.finalPatch?.status, "failed");
  assertEquals(r.finalPatch?.error_message, "SMS fallback failed — check provider logs");
});

Deno.test("the next hourly run does not text again after an unconfirmed chase", async () => {
  const r = await sweep({
    rows: [failedReminder()],
    priorClaims: [notice({
      id: "claim-earlier", channel: "sms", trigger_type: "reminder_sms_fallback", provider_message_id: null,
      status: "failed", error_message: "outcome unknown: the provider's answer was lost",
    })],
  });
  assertEquals(r.smsCalls.length, 0, "no second text");
  assertEquals(r.claims.length, 0, "no new claim either");
  assertEquals(r.json.sms_sent, 0);
});

Deno.test("earlier attempts are looked up for these bookings before the claim and again after it", async () => {
  const r = await sweep({ rows: [failedReminder()] });
  const isLookup = (c: { method: string; path: string; search: string }) =>
    c.method === "GET" && c.path === "/rest/v1/notification_log" &&
    c.search.includes("trigger_type=in.(reminder,reminder_sms_fallback)") && c.search.includes("booking_id=in.(booking-1)");
  const claimIndex = r.calls.findIndex((c) => c.method === "POST" && c.path === "/rest/v1/notification_log");
  const sendIndex = r.calls.findIndex((c) => c.path.endsWith("/sms-send"));
  assert(r.calls.slice(0, claimIndex).some(isLookup), "checked before claiming");
  assert(r.calls.slice(claimIndex, sendIndex).some(isLookup), "checked again before sending");
});
