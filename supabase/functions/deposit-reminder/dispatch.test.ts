import { strict as assert } from "node:assert";
import { dispatchReminder, recordReminderReceipt, type Event } from "./dispatch.ts";

const sample = {
  owner: "synthetic-owner", phone: "+447700900000", date: "2030-01-07", slot: "10:00", reference: "SDG-TEST",
};
function fixture() {
  const events: string[] = [];
  let claimed = false;
  const event: Event = (name, data) => {
    events.push(name);
    if (name === "preview") return Promise.resolve(sample);
    if (name === "claim") {
      assert.equal(data.phone, sample.phone);
      if (claimed) return Promise.resolve({});
      claimed = true;
      return Promise.resolve({ claimed: true });
    }
    if (name === "accepted") {
      assert.equal(data.sid, "bound");
      return Promise.resolve({ state: "submitted" });
    }
    return Promise.resolve({});
  };
  return { event, events };
}

Deno.test("two simultaneous webhooks get one provider attempt and acceptance never proves delivery", async () => {
  const { event, events } = fixture();
  let calls = 0;
  const run = () => dispatchReminder("case", true, event, async (body, accepted, claim) => {
    if (!await claim()) return new Response(null, { status: 409 });
    assert.equal(body.human_id, sample.owner);
    assert.equal(body.to, sample.phone);
    assert.match(body.text, /six hours/);
    assert.match(body.text, /Do not pay twice/);
    calls++;
    await accepted("bound");
    return new Response(null, { status: 200 });
  });
  await Promise.all([run(), run()]);
  assert.equal(calls, 1);
  assert.deepEqual(events.sort(), ["accepted", "claim", "claim", "preview", "preview"]);
});

Deno.test("disabled sender and lost configuration keep the slot for review", async () => {
  const { event, events } = fixture();
  await dispatchReminder("case", false, event, () => { throw new Error("must not dispatch"); });
  assert.deepEqual(events, ["preview", "failed"]);
});

Deno.test("an invalidated booking or STOP between preview and provider blocks sending", async () => {
  const { event, events } = fixture();
  await dispatchReminder("case", true, event, () => Promise.resolve(new Response(null, { status: 409 })));
  assert.deepEqual(events, ["preview", "failed"]);
  let sends = 0;
  await dispatchReminder("case", true, async name => name === "preview" ? sample : {}, async (_, _accepted, claim) => {
    if (await claim()) sends++;
    return new Response(null, { status: 409 });
  });
  assert.equal(sends, 0);
});

Deno.test("a timeout after claim escalates once without a second send", async () => {
  const { event, events } = fixture();
  await dispatchReminder("case", true, event, async (_, _accepted, claim) => {
    await claim();
    throw new Error("network timeout");
  });
  assert.deepEqual(events, ["preview", "claim", "failed"]);
});

Deno.test("receipt processing requires a bound outcome and a recipient", async () => {
  const { event, events } = fixture();
  for (const state of ["accepted", "sent", "ignored"]) {
    await recordReminderReceipt(event, "bound", sample.phone, state);
  }
  await recordReminderReceipt(event, "bound", "", "delivered");
  assert.deepEqual(events, []);
  await recordReminderReceipt(event, "bound", sample.phone, "delivered");
  await recordReminderReceipt(event, "bound", sample.phone, "failed");
  assert.deepEqual(events.slice(), ["delivered", "undelivered"]);
});
