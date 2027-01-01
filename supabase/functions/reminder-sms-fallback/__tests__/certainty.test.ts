// Issue #1660: text only after a definite WhatsApp failure, and only if the
// visit, the customer and every earlier attempt still allow it at the moment of
// sending. Anything uncertain is left for staff.
import { assert, assertEquals, assertStringIncludes } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import { booking, CUSTOMER, dateIn, inWorld, isoAgo, META_FAILED, notice, type Row, type World, world } from "./fakeDatabase.ts";

for (const [key, value] of Object.entries({
  SUPABASE_URL: "http://supabase.test",
  SUPABASE_SERVICE_ROLE_KEY: "test-key",
  WEBHOOK_SECRET: "test-webhook",
  SEND_INTERNAL_SECRET: "test-send",
})) Deno.env.set(key, value);
const { handleSmsFallback } = await import("../handler.ts?certainty");

const call = () =>
  handleSmsFallback(new Request("http://fallback.test", { method: "POST", headers: { Authorization: "Bearer test-webhook" } }));
const run = (w: World, times = 1) =>
  inWorld(w, async () => {
    let res!: Response;
    for (let i = 0; i < times; i++) res = await call();
    return res;
  });
const failed = (over: Row = {}) => notice({ status: "failed", error_message: META_FAILED, ...over });
const receipt = (status: string, id = "wamid.1"): Row => ({ id: `m-${id}`, meta_message_id: id, status, direction: "outbound" });
const claims = (w: World) => w.tables.notification_log.filter((r) => String(r.trigger_type).endsWith("_sms_fallback"));
const dbError = () => Response.json({ code: "XX000", message: "synthetic read failure" }, { status: 500 });

// ── What counts as failed ───────────────────────────────────

Deno.test("no receipt is never proof: just before and long after six hours, no text goes", async () => {
  for (const hours of [5.9, 6.1, 20]) {
    for (const messages of [[], [receipt("sent")]]) {
      const w = world({ notification_log: [notice({ created_at: isoAgo(hours) })], whatsapp_messages: messages });
      await run(w);
      assertEquals(w.sms.length, 0, `${hours}h`);
      assertEquals(claims(w).length, 0, `${hours}h`);
    }
  }
});

Deno.test("a missing receipt reaches staff once after six hours, and not before", async () => {
  const early = world({ notification_log: [notice({ created_at: isoAgo(5.9) })] });
  await run(early);
  assertEquals(early.tables.salon_todos.length, 0);

  const late = world({ notification_log: [notice({ created_at: isoAgo(6.1) })] });
  await run(late, 3);
  assertEquals(late.tables.salon_todos.length, 1);
  const todo = late.tables.salon_todos[0];
  assertStringIncludes(String(todo.text), "Delivery not confirmed: Synthetic Customer's reminder");
  assertEquals(todo.human_id, "human-1");
  // The row keeps 'sent', so its slot stays held and nothing re-sends the reminder.
  assertEquals(late.tables.notification_log[0].status, "sent");
  assert(String(late.tables.notification_log[0].error_message).startsWith("Delivery unconfirmed:"));
});

Deno.test("staff deleting the to-do does not bring it back", async () => {
  const w = world({ notification_log: [notice({ created_at: isoAgo(7) })] });
  await run(w);
  w.tables.salon_todos = [];
  await run(w);
  assertEquals(w.tables.salon_todos.length, 0);
});

Deno.test("if the to-do cannot be saved, the next run tries again", async () => {
  let refuse = true;
  const w = world({ notification_log: [notice({ created_at: isoAgo(7) })] }, {
    before: ({ method, table }) => method === "POST" && table === "salon_todos" && refuse ? dbError() : undefined,
  });
  await run(w);
  assertEquals(w.tables.notification_log[0].error_message, null);
  refuse = false;
  await run(w);
  assertEquals(w.tables.salon_todos.length, 1);
});

Deno.test("two dogs in one unconfirmed message make one to-do", async () => {
  const w = world({
    bookings: [booking(), booking({ id: "booking-2" })],
    notification_log: [notice({ created_at: isoAgo(7) }), notice({ id: "log-2", booking_id: "booking-2", created_at: isoAgo(7) })],
  });
  await run(w);
  assertEquals(w.tables.salon_todos.length, 1);
});

Deno.test("no to-do once the customer has confirmed the visit, or it has gone", async () => {
  for (const over of [{ reminder_confirmed_at: isoAgo(1) }, { status: "Cancelled" }, { booking_date: dateIn(-1) }]) {
    const w = world({ bookings: [booking(over)], notification_log: [notice({ created_at: isoAgo(7) })] });
    await run(w);
    assertEquals(w.tables.salon_todos.length, 0, JSON.stringify(over));
  }
});

Deno.test("a late receipt decides: delivered stops, failed allows one text", async () => {
  for (const hours of [2, 5.9, 6.1]) {
    for (const [status, texts] of [["delivered", 0], ["read", 0], ["failed", 1]] as const) {
      const w = world({ notification_log: [notice({ created_at: isoAgo(hours) })], whatsapp_messages: [receipt(status)] });
      await run(w, 2);
      assertEquals(w.sms.length, texts, `${status} at ${hours}h`);
      assertEquals(w.tables.salon_todos.length, 0, `${status} at ${hours}h`);
    }
  }
});

Deno.test("interrupted, unconfirmed and unknown sends are never texted, whatever the notice", async () => {
  for (const trigger of ["reminder", "confirmed", "cancelled"]) {
    for (const error_message of ["reaped: stuck pending >10min", "Delivery unconfirmed: accepted", "outcome unknown: lost"]) {
      const event = trigger === "cancelled" ? "event-1" : null;
      const w = world({
        bookings: [booking({ status: trigger === "cancelled" ? "Cancelled" : "Booked", cancellation_event_id: event })],
        notification_log: [notice({ trigger_type: trigger, status: "failed", error_message, provider_message_id: null, cancellation_event_id: event })],
      });
      await run(w);
      assertEquals(w.sms.length, 0, `${trigger}: ${error_message}`);
    }
  }
});

Deno.test("a failed log row that Meta's own record contradicts is held", async () => {
  const w = world({ notification_log: [failed()], whatsapp_messages: [receipt("sent")] });
  await run(w);
  assertEquals(w.sms.length, 0);
});

// ── A failed read never permits a text ──────────────────────

for (const table of ["whatsapp_messages", "bookings", "booking_events", "day_settings", "humans"]) {
  Deno.test(`no text goes when ${table} cannot be read`, async () => {
    const w = world({ notification_log: [failed()] }, {
      before: (r) => r.method === "GET" && r.table === table ? dbError() : undefined,
    });
    await run(w);
    assertEquals(w.sms.length, 0);
    assertEquals(claims(w).length, 0);
  });

  Deno.test(`a ${table} read that fails only after the claim releases it and sends nothing`, async () => {
    const w = world({ notification_log: [failed()] }, {
      before: (r) => r.method === "GET" && r.table === table && claims(r.world).length > 0 ? dbError() : undefined,
    });
    await run(w);
    assertEquals(w.sms.length, 0);
    assertEquals(claims(w).length, 0);
  });
}

// ── Rechecked at the moment of sending ──────────────────────

const changes: [string, (w: World) => void][] = [
  ["the customer stops texts", (w) => { w.tables.humans[0].sms_opted_out = true; }],
  ["the phone number is removed", (w) => { w.tables.humans[0].phone = null; }],
  ["someone else becomes the contact", (w) => { w.tables.bookings[0].notify_human_ids = ["human-2"]; }],
  ["the dog changes owner", (w) => { w.tables.bookings[0].dogs = { human_id: "human-2" }; }],
  ["the visit is cancelled", (w) => { w.tables.bookings[0].status = "Cancelled"; }],
  ["the visit is moved", (w) => { w.tables.booking_events.push({ id: "e", booking_id: "booking-1", visit_id: null, event_type: "rescheduled", occurred_at: isoAgo(0) }); }],
  ["the day is closed", (w) => { w.tables.day_settings.push({ setting_date: w.tables.bookings[0].booking_date, is_open: false }); }],
  ["the receipt says delivered", (w) => { w.tables.whatsapp_messages.push(receipt("delivered")); }],
  ["the reminder is reset by a move", (w) => { w.tables.notification_log = w.tables.notification_log.filter((r) => r.id !== "log-1"); }],
  ["staff resend it", (w) => { w.tables.notification_log.push(notice({ id: "resend", status: "pending", provider_message_id: null, created_at: isoAgo(0) })); }],
];
for (const [what, change] of changes) {
  Deno.test(`nothing is texted if ${what} just after the claim`, async () => {
    let done = false;
    const w = world({ notification_log: [failed()] }, {
      before: (r) => {
        if (!done && claims(r.world).length > 0) { done = true; change(r.world); }
      },
    });
    await run(w);
    assert(done, "the claim was made, so the change landed after it");
    assertEquals(w.sms.length, 0);
    assertEquals(claims(w).length, 0, "the claim is released");
  });
}

Deno.test("a text goes to the customer's current number", async () => {
  const w = world({ notification_log: [failed()], humans: [{ ...CUSTOMER, phone: "+447700900888" }] });
  await run(w);
  assertEquals(w.sms.map((s) => s.to), ["+447700900888"]);
});

Deno.test("a visit that has already started is not chased", async () => {
  const w = world({ bookings: [booking({ booking_date: dateIn(-1) })], notification_log: [failed()] });
  await run(w);
  assertEquals(w.sms.length, 0);
});

Deno.test("the appointment time is compared on the London clock, in summer and winter", async () => {
  const realNow = Date.now;
  try {
    // 09:00 in London is 08:00 UTC in July and 09:00 UTC in January.
    for (const [date, utcStart] of [["2027-07-05", "08:00"], ["2027-01-04", "09:00"]]) {
      for (const [offset, texts] of [[-1, 1], [1, 0]]) {
        const now = Date.parse(`${date}T${utcStart}:00Z`) + offset * 60_000;
        Date.now = () => now;
        const w = world({
          bookings: [booking({ booking_date: date, slot: "09:00" })],
          notification_log: [failed({ created_at: new Date(now - 2 * 60 * 60 * 1000).toISOString() })],
        });
        await run(w);
        assertEquals(w.sms.length, texts, `${date}, ${offset} minute`);
      }
    }
  } finally {
    Date.now = realNow;
  }
});

Deno.test("an older failure is not chased once staff have resent the reminder", async () => {
  const w = world({
    notification_log: [failed({ created_at: isoAgo(3) }), notice({ id: "resend", provider_message_id: "wamid.2", created_at: isoAgo(0.5) })],
  });
  await run(w);
  assertEquals(w.sms.length, 0);
});

// ── One text per message ────────────────────────────────────

Deno.test("two dogs in one reminder get one text; rerunning sends no more", async () => {
  const w = world({
    bookings: [booking(), booking({ id: "booking-2" })],
    notification_log: [failed(), failed({ id: "log-2", booking_id: "booking-2" })],
  });
  await run(w, 3);
  assertEquals(w.sms.length, 1);
  assertEquals(claims(w).map((c) => c.booking_id).sort(), ["booking-1", "booking-2"]);
});

Deno.test("two separate visits on the same day each get their own text", async () => {
  const w = world({
    bookings: [booking(), booking({ id: "booking-2", slot: "12:00" })],
    notification_log: [
      failed({ trigger_type: "confirmed", message_text: "Bella at 9:00am" }),
      failed({ id: "log-2", booking_id: "booking-2", trigger_type: "confirmed", message_text: "Max at 12:00pm", provider_message_id: "wamid.2" }),
    ],
  });
  await run(w);
  assertEquals(w.sms.map((s) => s.text).sort(), ["Bella at 9:00am", "Max at 12:00pm"]);
});

Deno.test("one visit going stale does not stop the other", async () => {
  const w = world({
    bookings: [booking({ status: "Cancelled" }), booking({ id: "booking-2" })],
    notification_log: [
      failed({ trigger_type: "confirmed", message_text: "Bella" }),
      failed({ id: "log-2", booking_id: "booking-2", trigger_type: "confirmed", message_text: "Max", provider_message_id: "wamid.2" }),
    ],
  });
  await run(w);
  assertEquals(w.sms.map((s) => s.text), ["Max"]);
});

Deno.test("a message naming a dog since cancelled is not resent", async () => {
  const w = world({
    bookings: [booking(), booking({ id: "booking-2", status: "Cancelled" })],
    notification_log: [failed(), failed({ id: "log-2", booking_id: "booking-2" })],
  });
  await run(w);
  assertEquals(w.sms.length, 0);
});

Deno.test("a reminder naming a dog since moved to another day is not resent", async () => {
  // The move deletes that dog's own reminder row, so only Bella's is left.
  const moved = { id: "e", booking_id: "booking-2", visit_id: null, event_type: "rescheduled", previous_booking_date: dateIn(2), occurred_at: isoAgo(1) };
  const other = booking({ id: "booking-2", booking_date: dateIn(9) });
  const w = world({ bookings: [booking(), other], booking_events: [moved], notification_log: [failed()] });
  await run(w);
  assertEquals(w.sms.length, 0);

  // Someone else's move off the same day changes nothing for this customer.
  const unrelated = world({
    bookings: [booking(), { ...other, dogs: { human_id: "human-2" } }], booking_events: [moved], notification_log: [failed()],
  });
  await run(unrelated);
  assertEquals(unrelated.sms.length, 1);
});

Deno.test("a message naming a booking since deleted is not resent", async () => {
  const w = world({ notification_log: [failed(), failed({ id: "log-2", booking_id: null })] });
  await run(w);
  assertEquals(w.sms.length, 0);
});

Deno.test("cancelled, restored and cancelled again: the second cancellation still gets its one text", async () => {
  const of = (id: string, event: string, hours: number) => failed({
    id, trigger_type: "cancelled", cancellation_event_id: event, message_text: `cancellation ${event}`,
    provider_message_id: `wamid.${event}`, created_at: isoAgo(hours),
  });
  const w = world({
    bookings: [booking({ status: "Cancelled", cancellation_event_id: "second" })],
    notification_log: [of("log-1", "first", 5), of("log-2", "second", 2)],
  });
  await run(w, 2);
  assertEquals(w.sms.map((s) => s.text), ["cancellation second"]);
  assertEquals(claims(w).map((c) => c.cancellation_event_id), ["second"]);
});

Deno.test("an earlier text that was interrupted, unknown or already sent blocks another", async () => {
  for (const [status, error_message] of [["failed", "reaped: stuck pending"], ["failed", "outcome unknown: lost"], ["pending", null], ["sent", null]]) {
    const w = world({
      notification_log: [failed(), notice({ id: "old", channel: "sms", trigger_type: "reminder_sms_fallback", status, error_message, provider_message_id: null })],
    });
    await run(w);
    assertEquals(w.sms.length, 0, `${status} ${error_message}`);
  }
});

Deno.test("an earlier text that was definitely refused may be tried again", async () => {
  const w = world({
    notification_log: [failed(), notice({ id: "old", channel: "sms", trigger_type: "reminder_sms_fallback", status: "failed", error_message: "SMS fallback failed — check provider logs", provider_message_id: null })],
  });
  await run(w);
  assertEquals(w.sms.length, 1);
});

Deno.test("two workers at once send one text", async () => {
  const w = world({ notification_log: [failed()] }, { before: () => new Promise((r) => setTimeout(r, 1)) });
  await inWorld(w, () => Promise.all([call(), call()]));
  assertEquals(w.sms.length, 1);
});

Deno.test("a worker that claims after another's text went unknown sends nothing", async () => {
  // Worker B passes its checks, then worker A claims, texts and loses the
  // answer. A's row no longer holds the slot, so B's claim succeeds: only the
  // check after the claim can stop the second text.
  let injected = false;
  const w = world({ notification_log: [failed()] }, {
    before: ({ method, table, world }) => {
      if (method === "POST" && table === "notification_log" && !injected) {
        injected = true;
        world.tables.notification_log.push(notice({ id: "worker-a", channel: "sms", trigger_type: "reminder_sms_fallback", status: "failed", error_message: "outcome unknown: lost", provider_message_id: null }));
      }
    },
  });
  await run(w);
  assert(injected);
  assertEquals(w.sms.length, 0);
});

Deno.test("if the result cannot be saved after texting, a later run does not text again", async () => {
  const w = world({ notification_log: [failed()] }, {
    before: ({ method, table }) => method === "PATCH" && table === "notification_log" ? dbError() : undefined,
  });
  await run(w);
  assertEquals(w.sms.length, 1);
  // The ten-minute reaper then marks the abandoned claim.
  for (const c of claims(w)) Object.assign(c, { status: "failed", error_message: "reaped: stuck pending >10min" });
  w.before = undefined;
  await run(w);
  assertEquals(w.sms.length, 1);
});
