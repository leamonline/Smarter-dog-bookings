// Rehearse the hourly SMS safety net (reminder-sms-fallback) against a real
// local Supabase stack: every committed migration, trigger and index, through
// the real PostgREST. See docs/sms-fallback-rehearsal.md.
//
//   CUSTOMER_E2E_STACK_DIR=<dir> npm run rehearse:sms-fallback
//
// The job runs unchanged. Between it and the stack sits a small proxy on this
// machine: /rest/v1 goes to the local database, and sms-send is answered here
// and never forwarded. The npm script also gives Deno network access to
// 127.0.0.1 only, so no text can leave. It EMPTIES the database it is given,
// so it refuses anything that is not this machine (customer-e2e/localTarget.mjs).
import { strict as assert } from "node:assert";
import { spawnSync } from "node:child_process";
import { psqlInvocation, readLocalStack } from "../customer-e2e/localStack.mjs";
import { buildResetSql, buildSeedSql } from "../customer-e2e/seed.mjs";
import { customer } from "../customer-e2e/syntheticData.mjs";

const stack = readLocalStack();
const sam = customer("sam");
const alex = customer("alex");

// ── The database, for arranging and checking ────────────────

const quote = (v) => v === null ? "null" : `'${String(v).replace(/'/g, "''")}'`;
function execute(sql) {
  const { args, env } = psqlInvocation(stack.db);
  const run = spawnSync("psql", [...args, "-A", "-t", "-f", "-"], { input: sql, encoding: "utf8", env });
  if (run.status !== 0) throw new Error(`SQL failed:\n${run.stderr}\n${sql}`);
  return run.stdout.trim();
}
const rows = (select) => JSON.parse(execute(`select coalesce(json_agg(t), '[]') from (${select}) t;`));
const one = (statement) => execute(`${statement} returning id;`).split("\n")[0];

/** As a signed-in member of staff, through row security and the staff-only guards. */
const STAFF_ID = "e2e00000-0000-4000-8000-00000000b001";
const STAFF_SQL = `
  insert into auth.users (id, email) values ('${STAFF_ID}', 'staff@synthetic.test') on conflict do nothing;
  insert into public.staff_profiles (user_id, role, display_name) values ('${STAFF_ID}', 'owner', 'Synthetic Staff') on conflict do nothing;`;
const asStaff = (sql) => `begin;
  select set_config('request.jwt.claims', '{"sub":"${STAFF_ID}","role":"authenticated"}', true);
  set local role authenticated;
  ${sql};
  commit`;

// A Monday one to two weeks away: open by default, and never today.
const day = new Date();
day.setUTCDate(day.getUTCDate() + 7 + ((8 - day.getUTCDay()) % 7));
const MONDAY = day.toISOString().slice(0, 10);
day.setUTCDate(day.getUTCDate() + 1);
const TUESDAY = day.toISOString().slice(0, 10);

const book = (dog, slot = "09:00") =>
  one(`insert into public.bookings (booking_date, slot, dog_id, size, service)
       values ('${MONDAY}', '${slot}', '${dog.id}', 'small', 'Full Groom')`);

let messageNo = 0;
/** One WhatsApp Meta accepted `hours` ago, logged as the senders log it. Returns its message id. */
function accepted(human, bookingIds, { trigger = "reminder", hours = 2 } = {}) {
  const id = `wamid.rehearsal-${++messageNo}`;
  const at = `now() - interval '${hours} hours'`;
  execute(`
    insert into public.whatsapp_conversations (phone_e164, human_id)
      values (${quote(human.phoneE164)}, ${quote(human.humanId)}) on conflict do nothing;
    insert into public.whatsapp_messages (conversation_id, direction, role, meta_message_id, content, status, sent_at)
      select id, 'outbound', 'assistant', '${id}', 'Synthetic ${trigger}', 'sent', ${at}
        from public.whatsapp_conversations where phone_e164 = ${quote(human.phoneE164)} limit 1;
    insert into public.notification_log
      (booking_id, human_id, channel, trigger_type, status, message_text, created_at, cancellation_event_id)
      select b.id, ${quote(human.humanId)}, 'whatsapp', '${trigger}', 'pending', 'Synthetic ${trigger} ${id}', ${at},
             ${trigger === "cancelled" ? "b.cancellation_event_id" : "null"}
        from public.bookings b where b.id in (${bookingIds.map(quote).join(",")});
    update public.notification_log set status = 'sent', sent_at = ${at}, provider_message_id = '${id}'
      where message_text like '%${id}';`);
  const made = rows(`select m.id from public.whatsapp_messages m join public.notification_log n on n.provider_message_id = m.meta_message_id where m.meta_message_id = '${id}'`);
  assert.equal(made.length, bookingIds.length, "the message and its log rows were set up");
  return id;
}
/** Meta's webhook reports on a message. The database's own triggers do the rest. */
const receipt = (id, status) =>
  execute(`update public.whatsapp_messages set status = '${status}',
             error_message = ${status === "failed" ? "'131026: Message undeliverable'" : "null"}
           where meta_message_id = '${id}';`);
const refused = (human, bookingIds, options) => {
  const id = accepted(human, bookingIds, options);
  receipt(id, "failed");
  return id;
};
const age = (id, hours) =>
  execute(`update public.notification_log set created_at = now() - interval '${hours} hours' where provider_message_id = '${id}';`);

const claims = () =>
  rows("select status, error_message, provider_message_id, human_id from public.notification_log where trigger_type like '%_sms_fallback' order by created_at");
const todos = () => rows("select text from public.salon_todos where text like 'Delivery not confirmed:%'");
const runReaper = () => execute(rows("select command from cron.job where jobname = 'notification-pending-reaper'")[0].command);

// ── The proxy ───────────────────────────────────────────────

let texts = [];
let strays = [];
let before = null;
let hookError = null;
let answerSms = null;
const proxy = Deno.serve({ hostname: "127.0.0.1", port: 0, onListen() {} }, async (req) => {
  const url = new URL(req.url);
  const body = req.body ? await req.text() : undefined;
  if (url.pathname === "/functions/v1/sms-send") {
    texts.push(JSON.parse(body));
    return answerSms ? await answerSms() : Response.json({ ok: true, twilio_sid: `SM-synthetic-${texts.length}` });
  }
  if (!url.pathname.startsWith("/rest/v1/")) {
    strays.push(url.pathname);
    return new Response("not part of the rehearsal", { status: 500 });
  }
  try {
    const instead = await before?.({ method: req.method, table: url.pathname.split("/").at(-1) });
    if (instead) return instead;
  } catch (err) {
    // The job would take a broken arrangement for a failed read and send
    // nothing, which is what most scenarios expect. Never let that pass.
    hookError = err;
    return new Response("the rehearsal itself failed", { status: 500 });
  }
  const headers = new Headers(req.headers);
  headers.delete("host");
  const res = await fetch(`${stack.apiUrl}${url.pathname}${url.search}`, { method: req.method, headers, body });
  return new Response(res.status === 204 ? null : await res.arrayBuffer(), { status: res.status, headers: res.headers });
});

for (const [key, value] of Object.entries({
  SUPABASE_URL: `http://127.0.0.1:${proxy.addr.port}`,
  SUPABASE_SERVICE_ROLE_KEY: stack.serviceRoleKey,
  WEBHOOK_SECRET: "rehearsal-webhook",
  SEND_INTERNAL_SECRET: "rehearsal-send",
})) Deno.env.set(key, value);
const { handleSmsFallback } = await import("../../supabase/functions/reminder-sms-fallback/handler.ts");

async function runJob() {
  const res = await handleSmsFallback(new Request("http://127.0.0.1/rehearsal", {
    method: "POST",
    headers: { Authorization: "Bearer rehearsal-webhook" },
  }));
  return { status: res.status, body: await res.json().catch(() => null) };
}

// ── The scenarios ───────────────────────────────────────────

const scenarios = [];
const scenario = (name, run) => scenarios.push({ name, run });
/** Nothing sent, and no claim left behind to look like a failed text. */
function nothingSent() {
  assert.equal(texts.length, 0, "no text was requested");
  assert.deepEqual(claims(), [], "no claim is left");
}

for (const trigger of ["reminder", "confirmed", "cancelled"]) {
  scenario(`${trigger}: refused by WhatsApp, so one text, and no more on a rerun`, async () => {
    const b = book(alex.dogs[0]);
    if (trigger === "cancelled") execute(`update public.bookings set status = 'Cancelled' where id = '${b}';`);
    const id = refused(alex, [b], { trigger });
    await runJob();
    await runJob();
    assert.equal(texts.length, 1);
    assert.equal(texts[0].to, alex.phoneNational);
    assert.equal(texts[0].text, `Synthetic ${trigger} ${id}`);
    assert.deepEqual(claims().map((c) => [c.status, c.provider_message_id, c.error_message]), [["sent", "SM-synthetic-1", null]]);
  });
}

scenario("cancelled, restored and cancelled again: one text, about the second", async () => {
  const b = book(alex.dogs[0]);
  const become = (status) => execute(`update public.bookings set status = '${status}' where id = '${b}';`);
  become("Cancelled");
  refused(alex, [b], { trigger: "cancelled", hours: 5 });
  become("Booked");
  become("Cancelled");
  const second = refused(alex, [b], { trigger: "cancelled" });
  await runJob();
  await runJob();
  assert.deepEqual(texts.map((t) => t.text), [`Synthetic cancelled ${second}`]);
});

scenario("no receipt: nothing at five hours, one staff to-do at seven, never a text", async () => {
  const id = accepted(alex, [book(alex.dogs[0])], { hours: 5 });
  await runJob();
  assert.equal(todos().length, 0);
  age(id, 7);
  await runJob();
  await runJob();
  assert.equal(todos().length, 1);
  const [log] = rows(`select status, error_message from public.notification_log where provider_message_id = '${id}'`);
  assert.equal(log.status, "sent", "the slot stays held");
  assert.match(log.error_message, /^Delivery unconfirmed:/);
  nothingSent();
});

scenario("the delivered receipt arrives after staff were told: still no text", async () => {
  const id = accepted(alex, [book(alex.dogs[0])], { hours: 7 });
  await runJob();
  receipt(id, "delivered");
  await runJob();
  assert.equal(todos().length, 1);
  nothingSent();
});

scenario("the failed receipt arrives after staff were told: one text", async () => {
  const id = accepted(alex, [book(alex.dogs[0])], { hours: 7 });
  await runJob();
  nothingSent();
  receipt(id, "failed");
  await runJob();
  await runJob();
  assert.equal(texts.length, 1);
});

scenario("failed, then delivered after all: no text", async () => {
  const id = refused(alex, [book(alex.dogs[0])]);
  receipt(id, "delivered");
  await runJob();
  nothingSent();
});

scenario("our log says failed but WhatsApp says delivered: no text", async () => {
  const id = accepted(alex, [book(alex.dogs[0])]);
  receipt(id, "delivered");
  execute(`update public.notification_log set status = 'failed', error_message = 'Save failed' where provider_message_id = '${id}';`);
  await runJob();
  nothingSent();
});

scenario("the WhatsApp send was interrupted and reaped: no text", async () => {
  const id = accepted(alex, [book(alex.dogs[0])]);
  execute(`delete from public.whatsapp_messages where meta_message_id = '${id}';
    update public.notification_log set status = 'pending', provider_message_id = null where provider_message_id = '${id}';`);
  runReaper();
  const [log] = rows(`select status, error_message from public.notification_log where message_text like '%${id}'`);
  assert.equal(log.status, "failed");
  assert.match(log.error_message, /^reaped:/);
  await runJob();
  nothingSent();
});

// Each change is made twice over: before the run, and between its claim and
// its send, which is the moment the second check exists for.
const changes = [
  ["the visit moves to another day", (b) => `update public.bookings set booking_date = '${TUESDAY}' where id = '${b}'`],
  ["the visit moves to another time", (b) => `update public.bookings set slot = '11:00' where id = '${b}'`],
  ["the visit is cancelled", (b) => `update public.bookings set status = 'Cancelled' where id = '${b}'`],
  ["the booking is deleted", (b) => `delete from public.bookings where id = '${b}'`],
  ["the day is closed", () => asStaff(`select public.close_day_with_rearrangement_tasks('${MONDAY}')`)],
  ["the customer sends STOP to texts", () => `update public.humans set sms_opted_out = true where id = '${alex.humanId}'`],
  ["the number becomes a landline", () => asStaff(`update public.humans set phone = '01614960000' where id = '${alex.humanId}'`)],
  ["someone else becomes the contact", (b) => `update public.bookings set notify_human_ids = array['${sam.humanId}']::uuid[] where id = '${b}'`],
  ["WhatsApp reports it delivered", () => "update public.whatsapp_messages set status = 'delivered' where direction = 'outbound'"],
];
// Proves a change really happened: row security can turn one into a silent no-op.
const state = () => execute(`select md5(coalesce(string_agg(t, '' order by t), '')) from (
  select b::text t from public.bookings b union all select h::text from public.humans h
  union all select d::text from public.day_settings d union all select m::text from public.whatsapp_messages m) s;`);
function make(change) {
  const was = state();
  execute(`${change};`);
  assert.notEqual(state(), was, "the change took effect");
}
for (const [what, change] of changes) {
  scenario(`${what} before the run: no text`, async () => {
    const b = book(alex.dogs[0]);
    refused(alex, [b]);
    make(change(b));
    await runJob();
    nothingSent();
  });
  scenario(`${what} just after the claim: no text, claim released`, async () => {
    const b = book(alex.dogs[0]);
    refused(alex, [b]);
    let claimed = false;
    let changed = false;
    before = ({ method, table }) => {
      if (claimed && !changed) { changed = true; make(change(b)); }
      if (method === "POST" && table === "notification_log") claimed = true;
    };
    await runJob();
    assert.ok(changed, "the change landed after the claim");
    assert.equal(texts.length, 0);
    // Moving day deletes the claim too, and deleting the booking detaches it.
    assert.deepEqual(claims(), [], "no claim is left");
  });
}

scenario("a new mobile number: the text goes to the new one", async () => {
  refused(alex, [book(alex.dogs[0])]);
  execute(`${asStaff(`update public.humans set phone = '07700900199' where id = '${alex.humanId}'`)};`);
  await runJob();
  assert.deepEqual(texts.map((t) => t.to), ["07700900199"]);
});

scenario("two dogs in one message: one text", async () => {
  refused(sam, [book(sam.dogs[0]), book(sam.dogs[1])]);
  await runJob();
  await runJob();
  assert.equal(texts.length, 1);
  assert.deepEqual(claims().map((c) => c.status), ["sent", "sent"]);
});

scenario("two dogs in one message, one since moved: no text", async () => {
  const [, second] = [book(sam.dogs[0]), book(sam.dogs[1])];
  refused(sam, rows("select id from public.bookings").map((r) => r.id));
  execute(`update public.bookings set booking_date = '${TUESDAY}' where id = '${second}';`);
  await runJob();
  nothingSent();
});

scenario("two dogs in one message, one since deleted: no text", async () => {
  const [first, second] = [book(sam.dogs[0]), book(sam.dogs[1])];
  refused(sam, [first, second]);
  execute(`delete from public.bookings where id = '${second}';`);
  await runJob();
  nothingSent();
});

scenario("two separate visits on one day are judged separately", async () => {
  const morning = refused(sam, [book(sam.dogs[0], "09:00")], { trigger: "confirmed" });
  const noon = accepted(sam, [book(sam.dogs[1], "12:00")], { trigger: "confirmed" });
  receipt(noon, "delivered");
  await runJob();
  assert.deepEqual(texts.map((t) => t.text), [`Synthetic confirmed ${morning}`]);
});

scenario("two workers claim at the same moment: one text", async () => {
  refused(alex, [book(alex.dogs[0])]);
  let arrived = 0;
  let open;
  const bothReady = new Promise((resolve) => { open = resolve; });
  before = async ({ method, table }) => {
    if (method !== "POST" || table !== "notification_log") return;
    if (++arrived === 2) open();
    await bothReady;
  };
  await Promise.all([runJob(), runJob()]);
  assert.equal(arrived, 2, "both workers reached the claim");
  assert.equal(texts.length, 1);
  assert.deepEqual(claims().map((c) => c.status), ["sent"]);
});

scenario("the text sender's answer is lost: marked uncertain, never retried", async () => {
  refused(alex, [book(alex.dogs[0])]);
  answerSms = () => Response.json({ ok: false, outcome: "unknown", code: "delivery_outcome_unknown" }, { status: 502 });
  await runJob();
  answerSms = null;
  await runJob();
  assert.equal(texts.length, 1);
  const [claim] = claims();
  assert.equal(claim.status, "failed");
  assert.match(claim.error_message, /^outcome unknown:/);
});

scenario("the text was refused outright: it may be tried again", async () => {
  refused(alex, [book(alex.dogs[0])]);
  answerSms = () => Response.json({ ok: false, outcome: "not_sent", code: "provider_rejected" }, { status: 502 });
  await runJob();
  answerSms = null;
  await runJob();
  assert.equal(texts.length, 2);
  assert.deepEqual(claims().map((c) => c.status), ["failed", "sent"]);
});

scenario("the job dies after sending: the reaper marks it and it is never repeated", async () => {
  refused(alex, [book(alex.dogs[0])]);
  before = ({ method, table }) =>
    method === "PATCH" && table === "notification_log" ? Response.json({ code: "XX000", message: "synthetic" }, { status: 500 }) : null;
  await runJob();
  before = null;
  assert.deepEqual(claims().map((c) => c.status), ["pending"]);
  execute("update public.notification_log set created_at = now() - interval '11 minutes' where status = 'pending';");
  runReaper();
  await runJob();
  assert.equal(texts.length, 1);
  assert.match(claims()[0].error_message, /^reaped:/);
});

for (const table of ["notification_log", "whatsapp_messages", "bookings", "booking_events", "day_settings", "humans"]) {
  for (const when of ["first read", "read after the claim"]) {
    scenario(`${table} cannot be read (${when}): no text`, async () => {
      refused(alex, [book(alex.dogs[0])]);
      let claimed = false;
      let broke = false;
      before = (req) => {
        if (req.method === "POST" && req.table === "notification_log") claimed = true;
        else if (req.method === "GET" && req.table === table && (when === "first read" || claimed)) {
          broke = true;
          return Response.json({ code: "XX000", message: "synthetic read failure" }, { status: 500 });
        }
      };
      await runJob();
      assert.ok(broke, "the read was attempted");
      nothingSent();
    });
  }
}

// ── Run them ────────────────────────────────────────────────

const quietLog = console.error;
let failures = 0;
for (const { name, run } of scenarios) {
  execute(`${buildResetSql()}
    delete from public.salon_todos;
    delete from public.booking_events;
    delete from public.notification_log;
    delete from public.whatsapp_conversations;
    ${buildSeedSql()}
    ${STAFF_SQL}`);
  texts = [];
  strays = [];
  before = null;
  hookError = null;
  answerSms = null;
  console.error = () => {}; // the job logs the faults these scenarios inject
  try {
    await run();
    if (hookError) throw hookError;
    assert.deepEqual(strays, [], "the job called nothing else");
    console.log(`ok    ${name}`);
  } catch (err) {
    failures++;
    console.log(`FAIL  ${name}\n      ${String(err?.message ?? err).replace(/\n/g, "\n      ")}`);
  } finally {
    console.error = quietLog;
  }
}
await proxy.shutdown();
console.log(`\n${scenarios.length - failures} of ${scenarios.length} scenarios passed.`);
Deno.exit(failures === 0 ? 0 : 1);
