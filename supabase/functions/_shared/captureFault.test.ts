import { assert, assertEquals } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import { buildLine } from "./log.ts";
import { buildEnvelope, buildHeartbeatEnvelope, captureFault, HEARTBEAT_MONITORS, parseDsn, sendHeartbeat, shouldReport } from "./captureFault.ts";

const ID = "123e4567-e89b-42d3-a456-426614174000";
const DSN = "https://abc123@o1.ingest.sentry.io/4500";
const fault = () => buildLine("reminder-send", ID, "error", "send_failed", { channel: "sms", outcome: "failed", phone: "07700 900123" }, { err: new Error("boom for jo@example.com") });
const env = (m: Record<string, string>) => ({ get: (k: string) => m[k] });

Deno.test("parseDsn accepts a sentry.io https DSN and rejects everything else", () => {
  assertEquals(parseDsn(DSN), { publicKey: "abc123", host: "o1.ingest.sentry.io", projectId: "4500" });
  for (const bad of [undefined, null, "", "not a url", "http://k@o1.ingest.sentry.io/1", "https://k@evil.example.com/1", "https://k@sentry.io.evil.com/1", "https://o1.ingest.sentry.io/1", "https://k@o1.ingest.sentry.io/abc"]) {
    assertEquals(parseDsn(bad as string | null | undefined), null, String(bad));
  }
});

Deno.test("only unhandled error-level lines are reported", () => {
  assertEquals(shouldReport(fault()), true);
  assertEquals(shouldReport(buildLine("f", ID, "error", "refused", {}, { expected: true })), false);
  assertEquals(shouldReport(buildLine("f", ID, "warn", "x")), false);
  assertEquals(shouldReport(buildLine("f", ID, "info", "x")), false);
});

Deno.test("the envelope carries tags from the log line and nothing the logger dropped", () => {
  const dsn = parseDsn(DSN)!;
  const raw = buildEnvelope(fault(), dsn, { release: "abc1234" }, "e".repeat(32));
  const [, itemHeader, payload] = raw.split("\n");
  assertEquals(JSON.parse(itemHeader), { type: "event" });
  const ev = JSON.parse(payload);
  assertEquals(ev.tags.runtime, "edge");
  assertEquals(ev.tags.fn, "reminder-send");
  assertEquals(ev.tags.request_id, ID);
  assertEquals(ev.tags.channel, "sms");
  assertEquals(ev.release, "abc1234");
  assertEquals(ev.fingerprint, ["edge", "reminder-send", "send_failed"]);
  assert(!raw.includes("07700"), "dropped phone field must not appear");
  assert(!raw.includes("jo@example.com"), "email in the error message must be redacted");
});

Deno.test("without SENTRY_DSN_EDGE nothing is sent", async () => {
  let called = false;
  const out = await captureFault(fault(), env({}), (() => { called = true; return Promise.resolve(new Response()); }) as typeof fetch);
  assertEquals(out, "skipped");
  assertEquals(called, false);
});

Deno.test("with a valid DSN a fault is posted to that project's envelope endpoint", async () => {
  let url = "";
  let auth = "";
  const out = await captureFault(fault(), env({ SENTRY_DSN_EDGE: DSN }), ((u: string, init: RequestInit) => {
    url = u;
    auth = (init.headers as Record<string, string>)["X-Sentry-Auth"];
    return Promise.resolve(new Response("{}", { status: 200 }));
  }) as unknown as typeof fetch);
  assertEquals(out, "sent");
  assertEquals(url, "https://o1.ingest.sentry.io/api/4500/envelope/");
  assert(auth.includes("sentry_key=abc123"));
});

Deno.test("a failing or throwing Sentry never throws to the caller", async () => {
  assertEquals(await captureFault(fault(), env({ SENTRY_DSN_EDGE: DSN }), (() => Promise.reject(new Error("net"))) as typeof fetch), "failed");
  assertEquals(await captureFault(fault(), env({ SENTRY_DSN_EDGE: DSN }), (() => Promise.resolve(new Response("", { status: 500 }))) as typeof fetch), "failed");
});

Deno.test("heartbeat envelope is a check-in with a fixed monitor slug and no customer data", () => {
  const raw = buildHeartbeatEnvelope(HEARTBEAT_MONITORS.dailyBookingReminder, "ok", { release: "abc1234" }, "c".repeat(32));
  const [, itemHeader, payload] = raw.split("\n");
  assertEquals(JSON.parse(itemHeader), { type: "check_in" });
  assertEquals(JSON.parse(payload), {
    check_in_id: "c".repeat(32),
    monitor_slug: "edge-notify-booking-reminder-daily",
    status: "ok",
    release: "abc1234",
  });
});

Deno.test("heartbeat is a no-op without a DSN and posts to the envelope endpoint with one", async () => {
  let calls = 0;
  const fake = (() => { calls++; return Promise.resolve(new Response("{}", { status: 200 })); }) as unknown as typeof fetch;
  assertEquals(await sendHeartbeat(HEARTBEAT_MONITORS.dailyBookingReminder, "ok", env({}), fake), "skipped");
  assertEquals(calls, 0);
  assertEquals(await sendHeartbeat(HEARTBEAT_MONITORS.dailyBookingReminder, "ok", env({ SENTRY_DSN_EDGE: DSN }), fake), "sent");
  assertEquals(calls, 1);
});

Deno.test("a failing or throwing Sentry never makes the heartbeat throw", async () => {
  const boom = (() => Promise.reject(new Error("network down"))) as unknown as typeof fetch;
  assertEquals(await sendHeartbeat(HEARTBEAT_MONITORS.dailyBookingReminder, "ok", env({ SENTRY_DSN_EDGE: DSN }), boom), "failed");
  const bad = (() => Promise.resolve(new Response("no", { status: 500 }))) as unknown as typeof fetch;
  assertEquals(await sendHeartbeat(HEARTBEAT_MONITORS.dailyBookingReminder, "ok", env({ SENTRY_DSN_EDGE: DSN }), bad), "failed");
});

Deno.test("custom Error names are redacted and bounded before logging or reporting", () => {
  const name = "jo@example.com 07700 900123 " + "z".repeat(100);
  for (const err of [Object.assign(new Error("failed"), { name }), { name, message: "failed" }]) {
    const line = buildLine("f", ID, "error", "failed", {}, { err });
    const expected = ("[redacted-email] [redacted-phone] " + "z".repeat(100)).slice(0, 60);
    assertEquals(line.error_name, expected);
    const raw = buildEnvelope(line, parseDsn(DSN)!, { release: "abc1234" }, "e".repeat(32));
    assertEquals(JSON.parse(raw.split("\n")[2]).exception.values[0].type, expected);
    assert(!raw.includes("jo@example.com") && !raw.includes("07700"));
  }
});
