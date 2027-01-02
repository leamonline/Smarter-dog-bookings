// Stage 1, PR A: what sms-send tells its caller when Twilio's answer is
// uncertain, when the text went but could not be recorded, and when the
// request's own pieces (channel, number, customer, conversation) disagree.
//
// Write-path rule (AGENTS.md): these assert the rows that end up in the tables
// and how many times Twilio was called, not the arguments handed to a client.
// Every case has its own fixture. "Not sent" always asserts ZERO Twilio calls
// and a send always asserts exactly ONE: nothing here may retry. (Twilio's
// credentials and sender are read when _shared/twilio.ts loads, so the
// "sender missing" case lives in its own file.)
import { assert, assertEquals } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import { fakeHolds, type HoldOptions } from "../../_shared/testSupport/fakeHolds.ts";

for (const [key, value] of Object.entries({
  SUPABASE_URL: "http://supabase.test",
  SUPABASE_SERVICE_ROLE_KEY: "test-key",
  SUPABASE_ANON_KEY: "test-anon",
  SEND_INTERNAL_SECRET: "test-send",
  TWILIO_ACCOUNT_SID: "ACtest",
  TWILIO_AUTH_TOKEN: "token",
  TWILIO_MESSAGING_SERVICE_SID: "MGtest",
})) Deno.env.set(key, value);
const { handleSendRequest } = await import("../handler.ts");

type Row = Record<string, unknown>;
type TwilioBehaviour = "ok" | "reject" | "stop" | "rate_limited" | "server_error" | "network" | "non_json" | "no_sid";

interface Scenario {
  body: Record<string, unknown>;
  staff?: boolean;
  twilio?: TwilioBehaviour;
  conversations?: Row[];
  humans?: Row[];
  messageInsertFails?: boolean;
  conversationUpdateFails?: boolean;
  conversationCreateFails?: boolean;
  conversationReadFails?: boolean;
  holds?: HoldOptions;
  /** Rows already in the chat table. */
  messages?: Row[];
}

const SMS_CONV = (over: Row = {}): Row => ({
  id: "conv-sms-1",
  channel: "sms",
  phone_e164: "+447700900123",
  human_id: "h-1",
  ...over,
});
const HUMAN = (over: Row = {}): Row => ({ id: "h-1", phone: "07700 900123", ...over });

function filtered(rows: Row[], params: URLSearchParams): Row[] {
  return rows.filter((row) => {
    for (const [key, raw] of params) {
      if (["select", "order", "limit", "on_conflict"].includes(key)) continue;
      const dot = raw.indexOf(".");
      const op = raw.slice(0, dot);
      const value = raw.slice(dot + 1);
      if (op === "match") {
        // The opt-out gate reads before the text goes; recording a STOP reads after.
        if (!new RegExp(value).test(String(row[key]))) return false;
        continue;
      }
      if (op === "eq" && String(row[key]) !== value) return false;
      if (op === "in" && !value.slice(1, -1).split(",").includes(String(row[key]))) return false;
      if (raw.startsWith("not.in.") && raw.slice(8, -1).split(",").includes(String(row[key]))) return false;
    }
    return true;
  });
}

async function run(scenario: Scenario) {
  const {
    body, staff = true, twilio = "ok", conversations = [SMS_CONV()], humans = [HUMAN()],
    messageInsertFails = false, conversationUpdateFails = false, conversationCreateFails = false,
  } = scenario;
  const conversationsTable = conversations.map((r) => ({ ...r }));
  const messagesTable: Row[] = (scenario.messages ?? []).map((r) => ({ ...r }));
  const humansTable = humans.map((r) => ({ ...r }));
  const todosTable: Row[] = [];
  const holds = fakeHolds(scenario.holds, { messages: messagesTable, humans, conversations: conversationsTable });
  const twilioCalls: URLSearchParams[] = [];

  const oldFetch = globalThis.fetch;
  const { error: oldError, warn: oldWarn } = console;
  console.error = () => {};
  console.warn = () => {};
  globalThis.fetch = async (input, init) => {
    const url = new URL(typeof input === "string" ? input : input instanceof URL ? input.href : input.url);
    const method = init?.method ?? "GET";
    const parsed = init?.body && typeof init.body === "string" && init.body.startsWith("{") ? JSON.parse(init.body) : null;
    const single = (new Headers(init?.headers).get("accept") ?? "").includes("vnd.pgrst.object");
    const reply = (value: unknown, status = 200) =>
      Response.json(single && Array.isArray(value) ? value[0] ?? null : value, { status });
    const p = url.searchParams;

    if (url.hostname === "api.twilio.com") {
      twilioCalls.push(new URLSearchParams(String(init?.body)));
      switch (twilio) {
        case "ok": return Response.json({ sid: "SM123" }, { status: 201 });
        case "reject": return Response.json({ code: 21211, message: "Invalid 'To' Phone Number" }, { status: 400 });
        case "stop": return Response.json({ code: 21610, message: "unsubscribed" }, { status: 400 });
        case "rate_limited": return Response.json({ code: 20429, message: "Too many requests" }, { status: 429 });
        case "server_error": return Response.json({ code: 20500, message: "Internal" }, { status: 500 });
        case "network": throw new TypeError("connection reset");
        case "non_json": return new Response("<html>gateway</html>", { status: 200 });
        case "no_sid": return Response.json({}, { status: 201 });
      }
    }
    if (url.pathname === "/auth/v1/user") return reply({ id: "staff-user-1", aud: "authenticated", role: "authenticated" });
    if (url.pathname === "/rest/v1/rpc/is_staff") return reply(true);
    const held = holds.http(url.pathname, parsed);
    if (held) return held;
    if (url.pathname === "/rest/v1/humans") {
      const hit = filtered(humansTable, p);
      if (method === "PATCH") for (const row of hit) Object.assign(row, parsed);
      return reply(hit);
    }
    if (url.pathname === "/rest/v1/salon_todos") {
      if (method === "POST") todosTable.push(parsed as Row);
      return reply([]);
    }
    if (url.pathname === "/rest/v1/whatsapp_conversations") {
      if (method === "POST") {
        if (conversationCreateFails) return reply({ message: "insert failed" }, 500);
        const row = parsed as Row;
        const exists = conversationsTable.some((c) => c.phone_e164 === row.phone_e164 && c.channel === row.channel);
        if (!exists) conversationsTable.push({ id: `conv-new-${conversationsTable.length}`, ...row });
        return reply([], 201);
      }
      if (method === "PATCH") {
        if (conversationUpdateFails) return reply({ message: "update failed" }, 500);
        const hit = filtered(conversationsTable, p);
        for (const row of hit) Object.assign(row, parsed);
        return reply(hit.map((row) => ({ id: row.id })));
      }
      if (scenario.conversationReadFails) return reply({ message: "connection dropped" }, 500);
      return reply(filtered(conversationsTable, p));
    }
    if (url.pathname === "/rest/v1/whatsapp_messages") {
      if (method === "POST") {
        if (messageInsertFails) return reply({ message: "insert failed" }, 500);
        const row = parsed as Row;
        if (!conversationsTable.some((c) => c.id === row.conversation_id)) return reply({ message: "fk violation", code: "23503" }, 409);
        if (messagesTable.some((m) => m.meta_message_id === row.meta_message_id)) return reply({ message: "duplicate key", code: "23505" }, 409);
        messagesTable.push(row);
        return reply([{ id: "msg-1" }], 201);
      }
      const hit = filtered(messagesTable, p);
      if (method === "PATCH") for (const row of hit) Object.assign(row, parsed);
      return reply(hit);
    }
    return reply([]);
  };
  try {
    const headers: Record<string, string> = { "content-type": "application/json" };
    if (staff) headers.authorization = "Bearer staff-jwt";
    else headers["x-internal-secret"] = "test-send";
    const response = await handleSendRequest(new Request("http://send.test", { method: "POST", headers, body: JSON.stringify(body) }));
    return { status: response.status, json: await response.json() as Record<string, unknown>, twilioCalls, messagesTable, conversationsTable, humansTable, todosTable, holds };
  } finally {
    globalThis.fetch = oldFetch;
    console.error = oldError;
    console.warn = oldWarn;
  }
}

const MANUAL = { mode: "manual", to: "07700 900123", text: "See you at 9", human_id: "h-1", conversation_id: "conv-sms-1" };
const TEMPLATE = { mode: "template", to: "07700 900123", text: "Reminder: 9am tomorrow", template_name: "appointment_reminder", human_id: "h-1" };
const UNKNOWN_TEXT = "We couldn't confirm whether this message was sent. Check the thread or the customer's phone before sending again.";

// ── Twilio outcomes ─────────────────────────────────────────────────

Deno.test("Twilio rejects (4xx): not sent, one attempt, nothing recorded", async () => {
  const r = await run({ body: MANUAL, twilio: "reject" });
  assertEquals(r.status, 502);
  assertEquals(r.json.ok, false);
  assertEquals(r.json.outcome, "not_sent");
  assertEquals(r.json.code, "provider_rejected");
  assertEquals(r.twilioCalls.length, 1);
  assertEquals(r.messagesTable.length, 0);
});

Deno.test("Twilio rate limit (429) is a rejection: the text was never created", async () => {
  const r = await run({ body: MANUAL, twilio: "rate_limited" });
  assertEquals(r.json.outcome, "not_sent");
  assertEquals(r.json.code, "provider_rejected");
});

Deno.test("a dropped connection is unknown, and is NOT reported as 'Twilio not configured'", async () => {
  const r = await run({ body: MANUAL, twilio: "network" });
  assertEquals(r.status, 502);
  assertEquals(r.json.ok, false);
  assertEquals(r.json.outcome, "unknown");
  assertEquals(r.json.code, "delivery_outcome_unknown");
  assertEquals(r.json.error, UNKNOWN_TEXT);
  assertEquals(r.twilioCalls.length, 1, "exactly one attempt, no internal retry");
  assertEquals(r.messagesTable.length, 0, "nothing is recorded as sent");
});

Deno.test("Twilio 5xx is unknown", async () => {
  const r = await run({ body: MANUAL, twilio: "server_error" });
  assertEquals(r.json.outcome, "unknown");
  assertEquals(r.twilioCalls.length, 1);
  assertEquals(r.messagesTable.length, 0);
});

Deno.test("a 200 with an unreadable body is unknown", async () => {
  const r = await run({ body: MANUAL, twilio: "non_json" });
  assertEquals(r.json.outcome, "unknown");
  assertEquals(r.messagesTable.length, 0);
});

Deno.test("a 201 with no message sid is unknown, not 'sent'", async () => {
  const r = await run({ body: MANUAL, twilio: "no_sid" });
  assertEquals(r.json.outcome, "unknown");
  assertEquals(r.messagesTable.length, 0);
});

Deno.test("a STOP (21610) keeps its own answer: opted out, 409, one attempt", async () => {
  const r = await run({ body: MANUAL, twilio: "stop" });
  assertEquals(r.status, 409);
  assertEquals(r.json.error, "recipient opted out");
  assertEquals(r.twilioCalls.length, 1);
});

// ── Sent, but not recorded ──────────────────────────────────────────

Deno.test("a clean send reports recorded true and no warnings", async () => {
  const r = await run({ body: MANUAL });
  assertEquals(r.status, 200);
  assertEquals(r.json.ok, true);
  assertEquals(r.json.recorded, true);
  assertEquals(r.json.warnings, []);
  assertEquals(r.json.twilio_sid, "SM123");
  assertEquals(r.messagesTable.length, 1);
  assertEquals(r.messagesTable[0].channel, "sms");
  assertEquals(r.twilioCalls.length, 1);
});

Deno.test("sent but the message row could not be saved: ok, recorded false, one send", async () => {
  const r = await run({ body: MANUAL, messageInsertFails: true });
  assertEquals(r.status, 200);
  assertEquals(r.json.ok, true);
  assertEquals(r.json.recorded, false);
  assert((r.json.warnings as string[]).includes("message_not_recorded"));
  assertEquals(r.twilioCalls.length, 1, "a recording failure never triggers a second text");
});

Deno.test("sent and saved but the conversation timestamp could not move: its own warning", async () => {
  const r = await run({ body: MANUAL, conversationUpdateFails: true });
  assertEquals(r.json.recorded, true);
  assertEquals(r.json.warnings, ["conversation_not_updated"]);
});

Deno.test("conversation creation fails: the text still went, and says it was not recorded", async () => {
  const r = await run({ body: { ...TEMPLATE, human_id: null }, conversations: [], humans: [], conversationCreateFails: true });
  assertEquals(r.status, 200);
  assertEquals(r.json.ok, true);
  assertEquals(r.json.recorded, false);
  const warnings = r.json.warnings as string[];
  assert(warnings.includes("conversation_unavailable"));
  assert(warnings.includes("message_not_recorded"));
  assertEquals(r.twilioCalls.length, 1);
});

Deno.test("with no conversation supplied, one is created and the text is recorded on it", async () => {
  const r = await run({ body: { ...TEMPLATE, human_id: null }, conversations: [], humans: [] });
  assertEquals(r.json.recorded, true);
  assertEquals(r.conversationsTable.length, 1);
  assertEquals(r.conversationsTable[0].channel, "sms");
  assertEquals(r.messagesTable.length, 1);
});

// ── Identity: observed, never refused (PR A) ────────────────────────

const warningsOf = (r: { json: Record<string, unknown> }) => r.json.warnings as string[];

Deno.test("consistent channel, number, customer and conversation report nothing", async () => {
  assertEquals(warningsOf(await run({ body: MANUAL })), []);
});

Deno.test("wrong channel: a text recorded on a WhatsApp conversation is flagged, and still goes", async () => {
  const r = await run({ body: MANUAL, conversations: [SMS_CONV({ channel: "whatsapp" })] });
  assertEquals(r.json.ok, true);
  assertEquals(warningsOf(r), ["conversation_channel_mismatch"]);
  assertEquals(r.twilioCalls.length, 1);
});

Deno.test("wrong number: the conversation belongs to a different phone", async () => {
  const r = await run({ body: { ...MANUAL, to: "07700 900999", human_id: null } });
  assertEquals(r.json.ok, true);
  assertEquals(warningsOf(r), ["conversation_phone_mismatch"]);
});

Deno.test("conflicting human: the conversation belongs to a different customer", async () => {
  const r = await run({ body: MANUAL, humans: [HUMAN(), HUMAN({ id: "h-2" })], conversations: [SMS_CONV({ human_id: "h-2" })] });
  assertEquals(r.json.ok, true);
  assertEquals(warningsOf(r), ["conversation_human_conflict"]);
});

Deno.test("unknown conversation: sent, flagged, and honestly not recorded", async () => {
  const r = await run({ body: { ...MANUAL, conversation_id: "conv-ghost" } });
  assertEquals(r.json.ok, true);
  assert(warningsOf(r).includes("conversation_not_found"));
  assertEquals(r.json.recorded, false);
  assertEquals(r.twilioCalls.length, 1);
});

Deno.test("unknown human is flagged", async () => {
  const r = await run({ body: { ...TEMPLATE, human_id: "h-ghost" }, humans: [], conversations: [] });
  assertEquals(r.json.ok, true);
  assertEquals(warningsOf(r), ["human_not_found"]);
});

Deno.test("a human with no usable number is flagged", async () => {
  const r = await run({ body: TEMPLATE, humans: [HUMAN({ phone: null })], conversations: [] });
  assertEquals(r.json.ok, true);
  assertEquals(warningsOf(r), ["human_phone_invalid"]);
});

Deno.test("a destination that differs from the customer's number is flagged", async () => {
  const r = await run({ body: { ...TEMPLATE, to: "07700 900999" }, conversations: [] });
  assertEquals(r.json.ok, true);
  assertEquals(warningsOf(r), ["human_phone_mismatch"]);
});

Deno.test("an invalid destination is still refused before any observation or send", async () => {
  const r = await run({ body: { ...TEMPLATE, to: "12" } });
  assertEquals(r.status, 400);
  assertEquals(r.twilioCalls.length, 0);
});

// ── Staff reply holds (#1694) ───────────────────────────────────────

const ON: HoldOptions = { on: true };

Deno.test("holds off: nothing is recorded and no thread is created before the send", async () => {
  const r = await run({ body: MANUAL });
  assertEquals(r.json.ok, true);
  assertEquals(r.holds.attempts, []);
  const failed = await run({ body: { mode: "manual", to: "07700 900555", text: "Hi" }, conversations: [], humans: [], twilio: "reject" });
  assertEquals(failed.conversationsTable, []);
});

Deno.test("an accepted text closes its hold as sent, with Twilio's id", async () => {
  const r = await run({ body: MANUAL, holds: ON });
  const [a] = r.holds.attempts;
  assertEquals([a.channel, a.kind, a.conversationId, a.staffUserId], ["sms", "typed", "conv-sms-1", "staff-user-1"]);
  assertEquals([a.closedAs, a.providerId], ["sent", "SM123"]);
  assertEquals(r.json.warnings, []);
});

for (const twilio of ["network", "server_error", "non_json", "no_sid"] as const) {
  Deno.test(`an unclear answer (${twilio}) leaves the hold open, and the next text is refused`, async () => {
    const first = await run({ body: MANUAL, twilio, holds: ON });
    assertEquals(first.json.outcome, "unknown");
    assertEquals(first.holds.attempts[0].closedAs, null);
    const second = await run({ body: MANUAL, holds: { on: true, attempts: first.holds.attempts } });
    assertEquals([second.status, second.json.outcome, second.json.code], [409, "not_sent", "reply_held"]);
    assertEquals(second.twilioCalls.length, 0);
  });
}

for (const twilio of ["reject", "stop", "rate_limited"] as const) {
  Deno.test(`a clear refusal (${twilio}) closes the hold`, async () => {
    const r = await run({ body: MANUAL, twilio, holds: ON });
    assertEquals(r.holds.attempts[0].closedAs, "not_sent");
  });
}

Deno.test("a new number has its thread created first, so an unclear text holds it", async () => {
  const body = { mode: "manual", to: "07700 900555", text: "Hi" };
  const first = await run({ body, conversations: [], humans: [], twilio: "network", holds: ON });
  assertEquals(first.json.outcome, "unknown");
  assertEquals(first.conversationsTable.length, 1);
  assertEquals(first.holds.attempts[0].conversationId, first.conversationsTable[0].id);
  const second = await run({ body, conversations: first.conversationsTable, humans: [], holds: { on: true, attempts: first.holds.attempts } });
  assertEquals([second.json.code, second.twilioCalls.length], ["reply_held", 0]);
});

Deno.test("a new number whose thread cannot be created is not texted while holds are on", async () => {
  const r = await run({ body: { mode: "manual", to: "07700 900555", text: "Hi" }, conversations: [], humans: [], conversationCreateFails: true, holds: ON });
  assertEquals([r.json.code, r.twilioCalls.length], ["reply_hold_check_failed", 0]);
});

Deno.test("a thread with no customer is held for the customer named in the request", async () => {
  const r = await run({ body: MANUAL, conversations: [SMS_CONV({ human_id: null })], holds: ON });
  assertEquals([r.holds.attempts[0].humanId, r.holds.attempts[0].conversationId], ["h-1", "conv-sms-1"]);
});

Deno.test("a first text to a known customer has a thread before it goes, so an unclear one can be found", async () => {
  const body = { mode: "manual", to: "07700 900123", text: "Hi", human_id: "h-1" };
  const first = await run({ body, conversations: [], twilio: "network", holds: ON });
  assertEquals(first.conversationsTable.map((c) => [c.phone_e164, c.human_id]), [["+447700900123", "h-1"]]);
  const [a] = first.holds.attempts;
  assertEquals([a.humanId, a.conversationId, a.closedAs], ["h-1", first.conversationsTable[0].id, null]);
  const fromThread = await run({
    body: { ...body, human_id: undefined, conversation_id: a.conversationId }, conversations: first.conversationsTable,
    holds: { on: true, attempts: first.holds.attempts },
  });
  assertEquals([fromThread.json.code, fromThread.twilioCalls.length], ["reply_held", 0]);
});

Deno.test("on a shared number the hold names the customer staff chose, not the thread's", async () => {
  const body = { mode: "manual", to: "07700 900123", text: "Hi", human_id: "h-1" };
  const r = await run({ body, conversations: [SMS_CONV({ human_id: "h-2" })], twilio: "network", holds: ON });
  assertEquals([r.holds.attempts[0].humanId, r.holds.attempts[0].conversationId], ["h-1", "conv-sms-1"]);
});

Deno.test("the chat row the database wrote with the result is kept: one row, no warning, and a failure stays a failure", async () => {
  const r = await run({ body: MANUAL, holds: { on: true, failedReceiptFirst: true } });
  assertEquals([r.json.ok, r.json.recorded, r.json.warnings], [true, true, []]);
  assertEquals(r.messagesTable.map((m) => [m.content, m.status]), [["See you at 9", "failed"]]);
});

Deno.test("Stop, or no answer from the database: no text is sent and the customer is not left held", async () => {
  for (const [holds, code] of [
    [{ on: true, stoppedByStaff: true }, "reply_stopped"],
    [{ on: true, faults: { take_staff_reply_permission: "lost" } }, "reply_hold_check_failed"],
  ] as [HoldOptions, string][]) {
    const r = await run({ body: MANUAL, holds });
    assertEquals([r.json.code, r.twilioCalls.length, r.holds.attempts[0].closedAs], [code, 0, "not_sent"]);
  }
  const noClaim = await run({ body: MANUAL, holds: { on: true, faults: { claim_staff_reply: "error" } } });
  assertEquals([noClaim.status, noClaim.json.outcome, noClaim.twilioCalls.length], [503, "not_sent", 0]);
});

Deno.test("sent, but the hold could not be closed: still a success, with a warning", async () => {
  const r = await run({ body: MANUAL, holds: { on: true, faults: { settle_staff_reply: "error" } } });
  assertEquals([r.json.ok, r.json.warnings, r.twilioCalls.length], [true, ["hold_not_released"], 1]);
});

Deno.test("template texts still go while a customer is held", async () => {
  const first = await run({ body: MANUAL, twilio: "network", holds: ON });
  const r = await run({ body: TEMPLATE, holds: { on: true, attempts: first.holds.attempts } });
  assertEquals([r.json.ok, r.twilioCalls.length, r.holds.calls], [true, 1, []]);
});

// ── Second review, 2 January 2027 ───────────────────────────────────

Deno.test("with holds on, a text whose number is not its conversation's is refused: the hold would protect the wrong customer", async () => {
  const conversations = [SMS_CONV({ phone_e164: "+447700900999" })];
  const r = await run({ body: { ...MANUAL, human_id: undefined }, conversations, holds: ON });
  assertEquals([r.status, r.json.outcome, r.json.code, r.twilioCalls.length], [409, "not_sent", "number_mismatch", 0]);
  assertEquals(r.holds.attempts, []);
  const off = await run({ body: { ...MANUAL, human_id: undefined }, conversations });
  assertEquals([off.json.ok, off.json.warnings], [true, ["conversation_phone_mismatch"]]);
});

Deno.test("with holds off, a thread that cannot be read does not stop a text", async () => {
  const body = { ...MANUAL, conversation_id: undefined };
  const r = await run({ body, conversationReadFails: true });
  assertEquals([r.json.ok, r.twilioCalls.length], [true, 1]);
  const on = await run({ body, conversationReadFails: true, holds: ON });
  assertEquals([on.json.code, on.twilioCalls.length], ["reply_hold_check_failed", 0]);
});

Deno.test("an answer says when this reply's ID is finished with, and only then", async () => {
  const body = { ...MANUAL, request_id: "7b0e5c1e-6b1f-4f5e-9d55-0a3f1f3c2d12" };
  const refused = await run({ body, twilio: "reject", holds: ON });
  assertEquals([refused.json.outcome, refused.json.closed], ["not_sent", true]);
  const unclear = await run({ body, twilio: "network", holds: ON });
  assertEquals(unclear.json.closed, undefined);
  // The next press cannot reach the database. That says nothing about the first.
  const lost = await run({ body, holds: { on: true, faults: { claim_staff_reply: "error" } } });
  assertEquals([lost.json.outcome, lost.json.closed], ["not_sent", undefined]);
});

// ── Third review, 2 January 2027 ────────────────────────────────────

Deno.test("a first text whose number is not the chosen customer's: no text, no thread, no hold", async () => {
  const body = { ...MANUAL, to: "07700 900999", conversation_id: undefined };
  const r = await run({ body, conversations: [], holds: ON });
  assertEquals([r.status, r.json.outcome, r.json.code], [409, "not_sent", "number_mismatch"]);
  assertEquals([r.twilioCalls.length, r.conversationsTable, r.holds.attempts], [0, [], []]);
  const off = await run({ body, conversations: [] });
  assertEquals([off.json.ok, off.json.warnings, off.twilioCalls.length], [true, ["human_phone_mismatch"], 1]);
});

Deno.test("a first text to the chosen customer goes to their number, with a thread and a hold of their own", async () => {
  const r = await run({ body: { ...MANUAL, conversation_id: undefined }, conversations: [], holds: ON });
  assertEquals([r.json.ok, r.twilioCalls.map((c) => c.get("To"))], [true, ["+447700900123"]]);
  assertEquals(r.conversationsTable.map((c) => [c.phone_e164, c.human_id]), [["+447700900123", "h-1"]]);
  assertEquals(r.holds.attempts.map((a) => [a.humanId, a.conversationId, a.closedAs]), [["h-1", "conv-new-0", "sent"]]);
});

Deno.test("a conversation that is missing, or is a WhatsApp one, is refused: another thread is not used instead", async () => {
  for (const conversations of [[], [SMS_CONV({ id: "conv-wa-1", channel: "whatsapp" })]]) {
    const r = await run({ body: { ...MANUAL, conversation_id: "conv-wa-1" }, conversations, holds: ON });
    assertEquals([r.status, r.json.code, r.twilioCalls.length], [404, "customer_not_found", 0]);
    assertEquals([r.conversationsTable.length, r.holds.attempts.length], [conversations.length, 0]);
  }
});

Deno.test("staff confirm a text while Twilio's refusal is on its way, or the refusal cannot be saved: never 'not sent'", async () => {
  const confirmed = await run({ body: MANUAL, twilio: "reject", holds: { on: true, endedMeanwhile: "sent" } });
  assertEquals([confirmed.json.ok, confirmed.json.code], [true, "reply_already_handled"]);
  for (const twilio of ["reject", "stop"] as const) {
    const lost = await run({ body: MANUAL, twilio, holds: { on: true, faults: { settle_staff_reply: "error" } } });
    assertEquals([lost.json.outcome, lost.json.closed, lost.twilioCalls.length], ["unknown", undefined, 1]);
  }
});

Deno.test("a text Twilio refuses because of STOP says its ID is finished with", async () => {
  const r = await run({ body: MANUAL, twilio: "stop", holds: ON });
  assertEquals([r.status, r.json.error, r.json.outcome, r.json.closed], [409, "recipient opted out", "not_sent", true]);
});

Deno.test("a STOP that Twilio reports before the text is in the chat is still recorded, with its reason", async () => {
  const humans = [HUMAN({ sms_opted_out: false })];
  const r = await run({ body: MANUAL, humans, holds: { on: true, failedReceiptFirst: true, earlyFailure: "21610" } });
  assertEquals([r.json.ok, r.twilioCalls.length], [true, 1]);
  assertEquals(r.messagesTable.map((m) => [m.status, m.error_message]), [["failed", "Text failed to send: they've replied STOP to our texts."]]);
  assertEquals([r.humansTable[0].sms_opted_out, r.todosTable.length], [true, 1]);
  const ordinary = await run({ body: MANUAL, humans, holds: { on: true, failedReceiptFirst: true, earlyFailure: "30003" } });
  assertEquals([ordinary.messagesTable[0].status, ordinary.humansTable[0].sms_opted_out, ordinary.todosTable.length], ["failed", false, 0]);
});

Deno.test("an early failure that matches nothing in the chat is a warning, not silence", async () => {
  const r = await run({ body: MANUAL, messageInsertFails: true, holds: { on: true, earlyFailure: "21610", threadDeleted: true } });
  assertEquals([r.json.ok, (r.json.warnings as string[]).includes("delivery_not_recorded")], [true, true]);
});

Deno.test("a message ID that is already in another chat does not count as recorded in this one", async () => {
  const messages = [{ conversation_id: "conv-other", direction: "outbound", meta_message_id: "SM123", content: "Something else" }];
  for (const holds of [undefined, ON]) {
    const r = await run({ body: MANUAL, messages, holds });
    assertEquals([r.json.ok, r.json.recorded, r.json.warnings], [true, false, ["message_not_recorded"]]);
  }
});
