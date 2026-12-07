import { assertEquals, assertMatch, assertNotEquals } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import { buildLine, createLogger, isRequestId, redact, resolveRequestId } from "./log.ts";

const ID = "123e4567-e89b-42d3-a456-426614174000";

Deno.test("a valid UUID request id is kept, anything else is replaced", () => {
  assertEquals(resolveRequestId(ID.toUpperCase()), ID);
  for (const bad of ["", null, undefined, "abc", "x\nforged line", `${ID}; drop`]) {
    const out = resolveRequestId(bad as string | null | undefined);
    assertNotEquals(out, bad);
    assertMatch(out, /^[0-9a-f-]{36}$/);
  }
});

Deno.test("only allowlisted fields are logged; the rest are counted, not kept", () => {
  const line = buildLine("f", ID, "info", "send_done", {
    channel: "sms",
    count: 2,
    customer_name: "Jo Bloggs",
    phone: "07700 900123",
    nested: { a: 1 },
  });
  assertEquals(line.channel, "sms");
  assertEquals(line.count, 2);
  assertEquals(line.dropped_fields, 3);
  assertEquals("customer_name" in line, false);
  assertEquals("phone" in line, false);
});

Deno.test("string values are redacted and shortened", () => {
  const line = buildLine("f", ID, "info", "x", { code: "call 07700 900123 or a@b.co" });
  assertEquals(line.code, "call [redacted-phone] or [redacted-email]");
  const long = buildLine("f", ID, "info", "x", { code: "a".repeat(500) });
  assertEquals((long.code as string).length, 120);
  assertEquals(redact("Bearer abc.def-ghi"), "Bearer [redacted-token]");
});

Deno.test("an expected refusal never logs above warn", () => {
  const line = buildLine("f", ID, "error", "booking_refused", {}, { expected: true });
  assertEquals(line.level, "warn");
  assertEquals(line.expected, true);
  assertEquals(buildLine("f", ID, "error", "boom").level, "error");
});

Deno.test("errors keep a name and a redacted, shortened message only", () => {
  const err = new Error("failed for jo@example.com " + "z".repeat(400));
  const line = buildLine("f", ID, "error", "boom", {}, { err });
  assertEquals(line.error_name, "Error");
  assertEquals((line.error_message as string).startsWith("failed for [redacted-email]"), true);
  assertEquals((line.error_message as string).length, 200);
  assertEquals("stack" in line, false);
});

Deno.test("a malformed event name cannot inject text", () => {
  assertEquals(buildLine("f", ID, "info", "bad event\n{}").event, "invalid_event");
});

Deno.test("createLogger writes one JSON line carrying the request id", () => {
  const seen: Array<[string, string]> = [];
  const log = createLogger("reminder-send", ID, (l, s) => seen.push([l, s]));
  log.warn("opted_out", { channel: "whatsapp" }, { expected: true });
  assertEquals(seen.length, 1);
  assertEquals(seen[0][0], "warn");
  const parsed = JSON.parse(seen[0][1]);
  assertEquals(parsed.request_id, ID);
  assertEquals(parsed.fn, "reminder-send");
});

Deno.test("a PostgREST-style plain object error keeps its message, redacted", () => {
  const line = buildLine("f", ID, "error", "boom", {}, { err: { message: "bad row for jo@example.com", details: "secret" } });
  assertEquals(line.error_message, "bad row for [redacted-email]");
  assertEquals(JSON.stringify(line).includes("secret"), false);
});

Deno.test("isRequestId accepts only a UUID", () => {
  assertEquals(isRequestId(ID), true);
  for (const bad of ["", "abc", `${ID}\n`.slice(0, 35), undefined, 5, null]) assertEquals(isRequestId(bad), false);
});

Deno.test("an unhandled error reaches the reporter; a refusal and a warning do not", async () => {
  const reported: string[] = [];
  const log = createLogger("f", ID, () => {}, (line) => {
    reported.push(line.event);
    return Promise.resolve();
  });
  log.error("boom");
  log.error("refused", {}, { expected: true });
  log.warn("careful");
  log.info("fine");
  await Promise.resolve();
  assertEquals(reported, ["boom"]);
});

Deno.test("a reporter that rejects cannot break the caller", async () => {
  const log = createLogger("f", ID, () => {}, () => Promise.reject(new Error("sentry down")));
  log.error("boom");
  await Promise.resolve();
});
