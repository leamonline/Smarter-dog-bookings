import { assert, assertEquals, assertStringIncludes } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import {
  completeBank,
  type DepositBooking,
  dueByPhrase,
  sendDepositRequest,
} from "./depositRequest.ts";

const BANK = { accountName: "Test Salon", sortCode: "00-00-00", accountNumber: "00000000" };

function booking(id: string, over: Partial<DepositBooking> = {}): DepositBooking {
  return {
    id,
    dog_id: `dog-${id}`,
    group_id: null,
    booking_date: "2099-03-02",
    slot: "09:00",
    status: "Booked",
    confirmation_channel: null,
    deposit_required: true,
    deposit_received_at: null,
    payment: "Due at Pick-up",
    deposit_reference: "SDG-AB23",
    deposit_due_by: "2099-03-01T14:00:00Z",
    deposit_amount: null,
    ...over,
  };
}

// A small in-memory stand-in for the four tables the request touches.
function world(bookings: DepositBooking[], opts: { bank?: unknown; phone?: string | null; email?: string | null } = {}) {
  const log: Array<Record<string, unknown>> = [];
  const texts: Array<Record<string, unknown>> = [];
  const emails: string[] = [];
  const tables: Record<string, Array<Record<string, unknown>>> = {
    bookings: bookings as unknown as Array<Record<string, unknown>>,
    dogs: bookings.map((b, i) => ({ id: b.dog_id, name: ["Juniper", "Maple"][i], human_id: "h1" })),
    humans: [{
      id: "h1",
      name: "Sam",
      phone: opts.phone === undefined ? "+447700900000" : opts.phone,
      email: opts.email === undefined ? null : opts.email,
    }],
    salon_config: [{ settings: { depositBank: opts.bank === undefined ? BANK : opts.bank } }],
    notification_log: log,
  };
  const supabase = {
    from(table: string) {
      const filters: Array<(r: Record<string, unknown>) => boolean> = [];
      let inserted: Array<Record<string, unknown>> | null = null;
      let patch: Record<string, unknown> | null = null;
      let single = false;
      const q: Record<string, unknown> = {
        select: () => q,
        limit: () => q,
        single: () => (single = true, q),
        eq: (k: string, v: unknown) => (filters.push((r) => r[k] === v), q),
        in: (k: string, v: unknown[]) => (filters.push((r) => v.includes(r[k])), q),
        insert: (rows: Array<Record<string, unknown>>) => {
          inserted = rows.map((r, i) => ({ id: `log-${log.length + i}`, ...r }));
          log.push(...inserted);
          return q;
        },
        update: (p: Record<string, unknown>) => (patch = p, q),
        then: (resolve: (v: unknown) => void) => {
          const rows = inserted ?? tables[table].filter((r) => filters.every((f) => f(r)));
          if (patch) rows.forEach((r) => Object.assign(r, patch));
          resolve({ data: single ? rows[0] ?? null : rows, error: null });
        },
      };
      return q;
    },
  };
  const deps = {
    supabase,
    invokeInternal: (_name: string, body: Record<string, unknown>) => {
      texts.push(body);
      return Promise.resolve({ ok: true, status: 200, body: { ok: true, twilio_sid: "SM1" } });
    },
    sendEmail: (_to: string, _subject: string, text: string) => (emails.push(text), Promise.resolve(true)),
    requestId: "test",
    log: { error: () => {} },
    now: new Date("2099-02-01T12:00:00Z"),
  };
  return { deps, log, texts, emails };
}

Deno.test("texts the amount, bank details, reference and pay-by time", async () => {
  const w = world([booking("b1")]);
  assertEquals(await sendDepositRequest("b1", w.deps), { sent: true });
  const text = w.texts[0].text as string;
  for (const part of ["£10 deposit", "00-00-00", "00000000", "SDG-AB23", "by Sun 1 Mar at 14:00"]) {
    assertStringIncludes(text, part);
  }
  assertEquals(w.log.map((r) => [r.booking_id, r.trigger_type, r.status, r.channel]), [
    ["b1", "deposit_request", "sent", "sms"],
  ]);
});

Deno.test("two dogs sharing a reference get one request for the total", async () => {
  const w = world([booking("b1"), booking("b2")]);
  await sendDepositRequest("b1", w.deps);
  assertEquals(await sendDepositRequest("b2", w.deps), { skipped: "already asked" });
  assertEquals(w.texts.length, 1);
  assertStringIncludes(w.texts[0].text as string, "£20 deposit");
  assertStringIncludes(w.texts[0].text as string, "Juniper and Maple");
});

Deno.test("nothing is sent once the deposit is in, or the pay-by time has gone", async () => {
  const paid = world([booking("b1", { deposit_received_at: "2099-01-01T00:00:00Z" })]);
  assertEquals(await sendDepositRequest("b1", paid.deps), { skipped: "no longer awaiting a deposit" });
  const late = world([booking("b1", { deposit_due_by: "2099-01-01T00:00:00Z" })]);
  assertEquals(await sendDepositRequest("b1", late.deps), { skipped: "pay-by time already passed" });
  assertEquals(paid.log.length + late.log.length, 0);
});

Deno.test("a request that cannot go is logged as failed so staff see it", async () => {
  for (const w of [world([booking("b1")], { bank: null }), world([booking("b1")], { phone: null })]) {
    assertEquals(await sendDepositRequest("b1", w.deps), { sent: false });
    assertEquals(w.log[0].status, "failed");
    assert((w.log[0].error_message as string).startsWith("Deposit request not sent"));
    assertEquals(w.texts.length, 0);
  }
});

Deno.test("email is used when there is no textable number", async () => {
  const w = world([booking("b1")], { phone: null, email: "sam@example.test" });
  assertEquals(await sendDepositRequest("b1", w.deps), { sent: true });
  assertEquals(w.emails.length, 1);
  assertEquals(w.log[0].channel, "email");
});

Deno.test("bank details must be complete; a missing pay-by adds no phrase", () => {
  assertEquals(completeBank({ ...BANK, sortCode: " " }), null);
  assertEquals(dueByPhrase(null), "");
});
