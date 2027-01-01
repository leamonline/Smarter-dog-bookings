import { assertEquals } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import type { TerminalCheckoutResult } from "../_shared/squareTerminal.ts";
import { type AttemptRow, createSquareTerminalHandler, type TerminalDeps, validateTerminalBody } from "./handler.ts";

Deno.env.set("SUPABASE_URL", "http://localhost:54321");
Deno.env.set("SUPABASE_ANON_KEY", "test-anon");
Deno.env.set("SUPABASE_SERVICE_ROLE_KEY", "test-service");
Deno.env.set("SQUARE_ACCESS_TOKEN", "sandbox-token");
Deno.env.set("SQUARE_TERMINAL_DEVICE_ID", "9fa747a2-25ff-48ee-b078-04381f7c828f");
Deno.env.set("SQUARE_TERMINAL_ENABLED", "true");

const BOOKING = "11111111-1111-4111-8111-111111111111";
const ATTEMPT = "22222222-2222-4222-8222-222222222222";

function post(body: unknown, headers: Record<string, string> = { authorization: "Bearer staff" }): Request {
  return new Request("https://example.test/functions/v1/square-terminal", {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body: JSON.stringify(body),
  });
}

/** A tiny in-memory stand-in for the two database functions. */
function fakeWorld(options: { staff?: boolean; beginError?: string } = {}) {
  const rows = new Map<string, AttemptRow>();
  const booking = { payment: "Due at Pick-up", status: "Ready for collection", paidAmount: null as number | null };
  const calls: string[] = [];
  const squareResults: TerminalCheckoutResult[] = [];

  const deps: TerminalDeps = {
    makeUserClient: () => ({
      auth: { getUser: () => Promise.resolve({ data: { user: { id: "staff-1" } }, error: null }) },
      rpc: () => Promise.resolve({ data: options.staff ?? true, error: null }),
    }),
    makeAdminClient: () => ({
      rpc: (fn, args) => {
        calls.push(fn);
        if (fn === "begin_square_terminal_checkout") {
          if (options.beginError) {
            return Promise.resolve({ data: null, error: { message: "refused", code: "P0001", details: options.beginError } });
          }
          rows.set(ATTEMPT, {
            id: ATTEMPT, booking_id: String(args.p_booking_id), square_checkout_id: null,
            device_id: String(args.p_device_id), amount_pence: Number(args.p_amount_pence),
            status: "PENDING", taken_pence: null, outcome: null, error: null,
            created_at: new Date().toISOString(), staff_checked_at: null,
          });
          return Promise.resolve({ data: ATTEMPT, error: null });
        }
        const row = rows.get(String(args.p_checkout_id));
        if (fn === "confirm_square_terminal_checked") {
          if (row) row.staff_checked_at = new Date().toISOString();
          return Promise.resolve({ data: row ? "checked" : "not_found", error: null });
        }
        if (!row) return Promise.resolve({ data: { found: false }, error: null });
        const status = String(args.p_status || row.status);
        if (status === "COMPLETED" && (!args.p_square_payment_id || !args.p_taken_pence)) {
          return Promise.resolve({ data: { found: true, ...row, ignored: "unverified_completion" }, error: null });
        }
        const finished = ["CANCELED", "COMPLETED", "FAILED"].includes(row.status);
        if (!finished || (status === "COMPLETED" && row.status !== "COMPLETED")) row.status = status;
        row.square_checkout_id ||= String(args.p_square_checkout_id || "") || null;
        if (row.status === "COMPLETED" && !row.outcome) {
          row.taken_pence = Number(args.p_taken_pence);
          if (booking.payment === "Paid in Full") {
            row.outcome = "already_paid";
          } else if (row.taken_pence !== row.amount_pence) {
            row.outcome = "amount_mismatch";
          } else {
            booking.payment = "Paid in Full";
            booking.paidAmount = row.taken_pence / 100;
            booking.status = "Completed";
            row.outcome = "settled";
          }
        }
        const nextErr = String(args.p_error || "");
        if (nextErr) {
          const curErr = (row.error ?? "").trim();
          const protect = (curErr.toUpperCase() === "CANCELLED: TIMED_OUT" && row.status !== "COMPLETED") ||
            (curErr.toLowerCase().startsWith("expired:") && row.status !== "COMPLETED");
          if (!protect) row.error = nextErr;
        }
        return Promise.resolve({ data: { found: true, ...row }, error: null });
      },
      readAttempt: (id) => Promise.resolve({ data: rows.get(id) ?? null, error: null }),
      latestAttempt: (bookingId) =>
        Promise.resolve({ data: [...rows.values()].find((row) => row.booking_id === bookingId) ?? null, error: null }),
      openAttempts: () =>
        Promise.resolve({
          data: [...rows.values()].filter((row) =>
            ["PENDING", "IN_PROGRESS", "CANCEL_REQUESTED", "CANCELED"].includes(row.status)
          ),
          error: null,
        }),
    }),
    create: (input) => {
      calls.push(`create:${input.attemptId}:${input.amountPence}:${input.deviceId}`);
      return Promise.resolve(squareResults.shift() ??
        { status: "PENDING", id: "sq_checkout", paymentId: null, amountPence: input.amountPence, error: null });
    },
    get: (id) => {
      calls.push(`get:${id}`);
      return Promise.resolve(squareResults.shift() ??
        { status: "IN_PROGRESS", id, paymentId: null, amountPence: null, error: null });
    },
    cancel: (id) => {
      calls.push(`cancel:${id}`);
      return Promise.resolve(squareResults.shift() ??
        { status: "CANCEL_REQUESTED", id, paymentId: null, amountPence: null, error: null });
    },
  };
  return { deps, rows, booking, calls, squareResults };
}

Deno.test("the body must name a known action, a booking and a whole-pence amount", () => {
  assertEquals(validateTerminalBody({ action: "start", bookingId: BOOKING, amountPence: 4700 }).ok, true);
  assertEquals(validateTerminalBody({ action: "start", bookingId: BOOKING, amountPence: 47.5 }).ok, false);
  assertEquals(validateTerminalBody({ action: "start", bookingId: BOOKING, amountPence: 0 }).ok, false);
  assertEquals(validateTerminalBody({ action: "start", bookingId: BOOKING, amountPence: 100000 }).ok, false);
  assertEquals(validateTerminalBody({ action: "start", bookingId: "nope", amountPence: 4700 }).ok, false);
  assertEquals(validateTerminalBody({ action: "refund" }).ok, false);
});

Deno.test("no token, no Terminal", async () => {
  const world = fakeWorld();
  const res = await createSquareTerminalHandler(world.deps)(post({ action: "config" }, {}));
  assertEquals(res.status, 401);
});

Deno.test("a customer cannot reach the Terminal", async () => {
  const world = fakeWorld({ staff: false });
  const res = await createSquareTerminalHandler(world.deps)(
    post({ action: "start", bookingId: BOOKING, amountPence: 4700 }),
  );
  assertEquals(res.status, 403);
  assertEquals(world.calls.length, 0);
});

Deno.test("a page on another site is refused", async () => {
  const world = fakeWorld();
  const res = await createSquareTerminalHandler(world.deps)(
    post({ action: "config" }, { authorization: "Bearer staff", origin: "https://evil.example" }),
  );
  assertEquals(res.status, 403);
});

Deno.test("switched off: nothing is sent, but config says so", async () => {
  Deno.env.set("SQUARE_TERMINAL_ENABLED", "false");
  try {
    const world = fakeWorld();
    const handler = createSquareTerminalHandler(world.deps);
    const config = await (await handler(post({ action: "config" }))).json();
    assertEquals(config.enabled, false);
    const res = await handler(post({ action: "start", bookingId: BOOKING, amountPence: 4700 }));
    assertEquals(res.status, 403);
    assertEquals(world.calls.length, 0);
  } finally {
    Deno.env.set("SQUARE_TERMINAL_ENABLED", "true");
  }
});

Deno.test("start sends the figure to the paired Terminal with our attempt id", async () => {
  const world = fakeWorld();
  const res = await createSquareTerminalHandler(world.deps)(
    post({ action: "start", bookingId: BOOKING, amountPence: 4700 }),
  );
  const body = await res.json();
  assertEquals(res.status, 200);
  assertEquals(body.checkoutId, ATTEMPT);
  assertEquals(body.status, "PENDING");
  assertEquals(body.finished, false);
  assertEquals(world.calls.includes(`create:${ATTEMPT}:4700:9fa747a2-25ff-48ee-b078-04381f7c828f`), true);
  assertEquals(world.booking.payment, "Due at Pick-up");
});

Deno.test("a booking the database refuses is never sent", async () => {
  const world = fakeWorld({ beginError: "terminal_already_paid" });
  const res = await createSquareTerminalHandler(world.deps)(
    post({ action: "start", bookingId: BOOKING, amountPence: 4700 }),
  );
  assertEquals(res.status, 409);
  assertEquals((await res.json()).reason, "this booking is already paid");
  assertEquals(world.calls.some((call) => call.startsWith("create:")), false);
});

Deno.test("status settles the booking once Square says COMPLETED, at what Square took", async () => {
  const world = fakeWorld();
  const handler = createSquareTerminalHandler(world.deps);
  await handler(post({ action: "start", bookingId: BOOKING, amountPence: 4700 }));
  world.squareResults.push({ status: "COMPLETED", id: "sq_checkout", paymentId: "pay_1", amountPence: 4700, error: null });
  const body = await (await handler(post({ action: "status", checkoutId: ATTEMPT }))).json();
  assertEquals(body.paid, true);
  assertEquals(body.outcome, "settled");
  assertEquals(world.booking.payment, "Paid in Full");
  assertEquals(world.booking.paidAmount, 47);
  assertEquals(world.booking.status, "Completed");

  // A second read does not ask Square again.
  const before = world.calls.length;
  await handler(post({ action: "status", checkoutId: ATTEMPT }));
  assertEquals(world.calls.length, before);
});

Deno.test("a lost answer never causes another Create on status", async () => {
  const world = fakeWorld();
  const handler = createSquareTerminalHandler(world.deps);
  world.squareResults.push({ status: null, id: null, paymentId: null, amountPence: null, error: "square_unreachable" });
  await handler(post({ action: "start", bookingId: BOOKING, amountPence: 4700 }));
  await handler(post({ action: "status", checkoutId: ATTEMPT }));
  const creates = world.calls.filter((call) => call.startsWith("create:"));
  assertEquals(creates, [`create:${ATTEMPT}:4700:9fa747a2-25ff-48ee-b078-04381f7c828f`]);
  assertEquals(world.rows.get(ATTEMPT)?.status, "PENDING");
});

Deno.test("cancel asks Square, and a checkout already paid is kept as paid", async () => {
  const world = fakeWorld();
  const handler = createSquareTerminalHandler(world.deps);
  await handler(post({ action: "start", bookingId: BOOKING, amountPence: 4700 }));
  // Square refuses the cancel (status null) because the card went through.
  world.squareResults.push(
    { status: null, id: null, paymentId: null, amountPence: null, error: "already completed" },
    { status: "COMPLETED", id: "sq_checkout", paymentId: "pay_1", amountPence: 4700, error: null },
  );
  const body = await (await handler(post({ action: "cancel", checkoutId: ATTEMPT }))).json();
  assertEquals(world.calls.includes("cancel:sq_checkout"), true);
  assertEquals(body.paid, true);
  assertEquals(world.booking.payment, "Paid in Full");
});

Deno.test("status and cancel still work with the switch off, so nothing is stranded", async () => {
  const world = fakeWorld();
  const handler = createSquareTerminalHandler(world.deps);
  await handler(post({ action: "start", bookingId: BOOKING, amountPence: 4700 }));
  Deno.env.set("SQUARE_TERMINAL_ENABLED", "false");
  try {
    const res = await handler(post({ action: "cancel", checkoutId: ATTEMPT }));
    assertEquals(res.status, 200);
    assertEquals((await res.json()).status, "CANCEL_REQUESTED");
  } finally {
    Deno.env.set("SQUARE_TERMINAL_ENABLED", "true");
  }
});

const LOST: TerminalCheckoutResult = { status: null, id: null, paymentId: null, amountPence: null, error: "timeout" };

Deno.test("cancel after a lost answer cannot create a new payment", async () => {
  const world = fakeWorld();
  const handler = createSquareTerminalHandler(world.deps);
  world.squareResults.push(LOST);
  await handler(post({ action: "start", bookingId: BOOKING, amountPence: 4700 }));
  const before = world.calls.length;
  const body = await (await handler(post({ action: "cancel", checkoutId: ATTEMPT }))).json();
  assertEquals(world.calls.slice(before), []);
  assertEquals(body.status, "PENDING");
  assertEquals(body.finished, false);
});

Deno.test("cancel stays open, and says so, while Square cannot be reached", async () => {
  const world = fakeWorld();
  const handler = createSquareTerminalHandler(world.deps);
  await handler(post({ action: "start", bookingId: BOOKING, amountPence: 4700 }));
  world.squareResults.push(LOST, LOST);
  const body = await (await handler(post({ action: "cancel", checkoutId: ATTEMPT }))).json();
  assertEquals(body.finished, false);
  assertEquals(world.rows.get(ATTEMPT)?.status, "PENDING");
  assertEquals(world.calls.includes("cancel:sq_checkout"), true);
  assertEquals(world.calls.includes("get:sq_checkout"), true);
});

Deno.test("cancel after a lost answer keeps a card the webhook has already verified", async () => {
  const world = fakeWorld();
  const handler = createSquareTerminalHandler(world.deps);
  world.squareResults.push(LOST);
  await handler(post({ action: "start", bookingId: BOOKING, amountPence: 4700 }));
  await world.deps.makeAdminClient().rpc("record_square_terminal_checkout", {
    p_checkout_id: ATTEMPT, p_square_checkout_id: "sq_checkout", p_status: "COMPLETED",
    p_square_payment_id: "pay_1", p_taken_pence: 4700,
  });
  const body = await (await handler(post({ action: "cancel", checkoutId: ATTEMPT }))).json();
  assertEquals(body.paid, true);
  assertEquals(world.calls.some((call) => call.startsWith("cancel:")), false);
});

Deno.test("an older lost attempt stays on hold and never sends a new request", async () => {
  const world = fakeWorld();
  const handler = createSquareTerminalHandler(world.deps);
  world.squareResults.push(LOST);
  await handler(post({ action: "start", bookingId: BOOKING, amountPence: 4700 }));
  world.rows.get(ATTEMPT)!.created_at = new Date(Date.now() - 6 * 60_000).toISOString();
  const body = await (await handler(post({ action: "status", checkoutId: ATTEMPT }))).json();
  assertEquals(world.calls.filter((call) => call.startsWith("create:")).length, 1);
  assertEquals(world.calls.includes("cancel:sq_checkout"), false);
  assertEquals([body.status, body.finished], ["PENDING", false]);
});

Deno.test("find tells any screen what happened to a booking's card payment", async () => {
  const world = fakeWorld();
  const handler = createSquareTerminalHandler(world.deps);
  const none = await (await handler(post({ action: "find", bookingId: BOOKING }))).json();
  assertEquals(none, { ok: true, attempt: null });
  await handler(post({ action: "start", bookingId: BOOKING, amountPence: 4700 }));
  const found = await (await handler(post({ action: "find", bookingId: BOOKING }))).json();
  assertEquals(found.attempt.checkoutId, ATTEMPT);
  assertEquals(found.attempt.status, "PENDING");
  assertEquals(found.attempt.amountPence, 4700);
  assertEquals((await handler(post({ action: "find", bookingId: "nope" }))).status, 400);
});

Deno.test("open lists every payment still holding a booking, including active TIMED_OUT", async () => {
  const world = fakeWorld();
  const handler = createSquareTerminalHandler(world.deps);
  await handler(post({ action: "start", bookingId: BOOKING, amountPence: 4700 }));
  const open = await (await handler(post({ action: "open" }))).json();
  assertEquals(open.attempts.map((a: { bookingId: string }) => a.bookingId), [BOOKING]);
  assertEquals(typeof open.attempts[0].holdExpiresAt, "string");
  assertEquals(open.attempts[0].expired, false);

  // TIMED_OUT stays in open with cancelReason.
  world.rows.get(ATTEMPT)!.status = "CANCELED";
  world.rows.get(ATTEMPT)!.error = "cancelled: TIMED_OUT";
  const timedOutOpen = await (await handler(post({ action: "open" }))).json();
  assertEquals(timedOutOpen.attempts.map((a: { bookingId: string }) => a.bookingId), [BOOKING]);
  assertEquals(timedOutOpen.attempts[0].cancelReason, "TIMED_OUT");
  assertEquals(timedOutOpen.attempts[0].expired, false);

  // Ten minutes on it is still listed, so a reloaded screen asks staff to check...
  world.rows.get(ATTEMPT)!.created_at = new Date(Date.now() - 11 * 60_000).toISOString();
  assertEquals((await (await handler(post({ action: "open" }))).json()).attempts.length, 1);
  // ...until somebody confirms.
  world.rows.get(ATTEMPT)!.staff_checked_at = new Date().toISOString();
  assertEquals((await (await handler(post({ action: "open" }))).json()).attempts, []);

  // BUYER_CANCELED and SELLER_CANCELED release immediately.
  world.rows.get(ATTEMPT)!.staff_checked_at = null;
  world.rows.get(ATTEMPT)!.created_at = new Date().toISOString();
  world.rows.get(ATTEMPT)!.error = "cancelled: BUYER_CANCELED";
  assertEquals((await (await handler(post({ action: "open" }))).json()).attempts, []);
  world.rows.get(ATTEMPT)!.error = "cancelled: SELLER_CANCELED";
  assertEquals((await (await handler(post({ action: "open" }))).json()).attempts, []);
  world.rows.get(ATTEMPT)!.error = null;
  assertEquals((await (await handler(post({ action: "open" }))).json()).attempts, []);
});

Deno.test("status re-queries Square for TIMED_OUT and expired FAILED rows, while cancel does not call Square", async () => {
  const world = fakeWorld();
  const handler = createSquareTerminalHandler(world.deps);
  await handler(post({ action: "start", bookingId: BOOKING, amountPence: 4700 }));

  const row = world.rows.get(ATTEMPT)!;
  row.status = "CANCELED";
  row.error = "cancelled: TIMED_OUT";

  // Cancel on TIMED_OUT must not call Square cancel.
  const beforeCancel = world.calls.length;
  const cancelBody = await (await handler(post({ action: "cancel", checkoutId: ATTEMPT }))).json();
  assertEquals(world.calls.length, beforeCancel);
  assertEquals(cancelBody.cancelReason, "TIMED_OUT");

  // Status (Check again) re-queries Square and settles late COMPLETED, clearing cancelReason.
  world.squareResults.push({ status: "COMPLETED", id: "sq_checkout", paymentId: "pay_late", amountPence: 4700, error: null });
  const settled = await (await handler(post({ action: "status", checkoutId: ATTEMPT }))).json();
  assertEquals(world.calls.includes("get:sq_checkout"), true);
  assertEquals(settled.paid, true);
  assertEquals(settled.outcome, "settled");
  assertEquals(settled.cancelReason, null);
  assertEquals(settled.expired, false);
  assertEquals(world.booking.payment, "Paid in Full");

  // Expired FAILED row also reports expired: true and allows status re-check without calling cancel.
  const expiredWorld = fakeWorld();
  const expiredHandler = createSquareTerminalHandler(expiredWorld.deps);
  await expiredHandler(post({ action: "start", bookingId: BOOKING, amountPence: 4700 }));
  const expRow = expiredWorld.rows.get(ATTEMPT)!;
  expRow.status = "FAILED";
  expRow.error = "expired: hold exceeded 10 minutes";
  expRow.created_at = new Date(Date.now() - 11 * 60_000).toISOString();

  const beforeExpCancel = expiredWorld.calls.length;
  const expCancel = await (await expiredHandler(post({ action: "cancel", checkoutId: ATTEMPT }))).json();
  assertEquals(expiredWorld.calls.length, beforeExpCancel);
  assertEquals(expCancel.expired, true);

  expiredWorld.squareResults.push({ status: null, id: null, paymentId: null, amountPence: null, error: "square_unreachable" });
  const expStatus = await (await expiredHandler(post({ action: "status", checkoutId: ATTEMPT }))).json();
  assertEquals(expiredWorld.calls.includes("get:sq_checkout"), true);
  assertEquals(expStatus.status, "FAILED");
  assertEquals(expStatus.expired, true);
});

/** A world with one attempt sent `minutes` ago. */
async function agedWorld(minutes: number, patch: Partial<AttemptRow> = {}) {
  const world = fakeWorld();
  const handler = createSquareTerminalHandler(world.deps);
  await handler(post({ action: "start", bookingId: BOOKING, amountPence: 4700 }));
  const row = world.rows.get(ATTEMPT)!;
  Object.assign(row, { created_at: new Date(Date.now() - minutes * 60_000).toISOString() }, patch);
  world.calls.length = 0;
  const checked = async () => {
    const res = await handler(post({ action: "checked", checkoutId: ATTEMPT }));
    return { status: res.status, body: await res.json() };
  };
  return { ...world, handler, row, checked };
}
const NO_ANSWER: TerminalCheckoutResult = { status: null, id: null, paymentId: null, amountPence: null, error: "square_unreachable" };

const TIMED_OUT = { status: "CANCELED", id: "sq_checkout", paymentId: null, amountPence: null, error: "cancelled: TIMED_OUT" };

Deno.test("checked is refused in the first ten minutes", async () => {
  const world = await agedWorld(9);
  assertEquals((await world.checked()).status, 409);
  assertEquals(world.calls, []);
  assertEquals(world.row.staff_checked_at, null);
});

Deno.test("checked leaves an outage, a pending cancellation and an unverified payment on hold", async () => {
  for (const results of [
    [NO_ANSWER, NO_ANSWER],
    [{ ...NO_ANSWER, status: "CANCEL_REQUESTED", id: "sq_checkout", error: null }],
    [{ ...NO_ANSWER, error: "payment_unverified" }, TIMED_OUT],
  ]) {
    const world = await agedWorld(11);
    world.squareResults.push(...results);
    const { status, body } = await world.checked();
    assertEquals([status, body.cleared], [409, undefined]);
    assertEquals(world.calls.includes("cancel:sq_checkout"), true);
    assertEquals(world.calls.includes("confirm_square_terminal_checked"), false);
    assertEquals(world.row.staff_checked_at, null);
    assertEquals((await (await world.handler(post({ action: "open" }))).json()).attempts.length, 1);
  }
});

Deno.test("checked clears a confirmed timeout after ten minutes and a fresh read", async () => {
  const world = await agedWorld(11, { status: TIMED_OUT.status, error: TIMED_OUT.error });
  world.squareResults.push(TIMED_OUT);
  const { status, body } = await world.checked();
  assertEquals([status, body.cleared], [200, true]);
  assertEquals(world.calls.includes("get:sq_checkout"), true);
  assertEquals(typeof world.row.staff_checked_at, "string");
  // Every other screen lets go, and a new payment is not mistaken for this one.
  assertEquals((await (await world.handler(post({ action: "open" }))).json()).attempts, []);
  assertEquals((await (await world.handler(post({ action: "find", bookingId: BOOKING }))).json()).attempt, null);
  // A second screen pressing it asks nobody anything.
  world.calls.length = 0;
  assertEquals((await world.checked()).body.cleared, true);
  assertEquals(world.calls, []);
});

Deno.test("checked never clears a card Square says it took", async () => {
  const world = await agedWorld(11, { status: "CANCELED", error: "cancelled: TIMED_OUT" });
  world.squareResults.push({ status: "COMPLETED", id: "sq_checkout", paymentId: "pay_late", amountPence: 4700, error: null });
  const { body } = await world.checked();
  assertEquals([body.paid, body.cleared], [true, undefined]);
  assertEquals(world.booking.payment, "Paid in Full");
  assertEquals(world.row.staff_checked_at, null);
});

Deno.test("checked never sends a payment Square has no id for to the Terminal again", async () => {
  const world = await agedWorld(11, { square_checkout_id: null });
  assertEquals((await world.checked()).status, 409);
  assertEquals(world.row.staff_checked_at, null);
  assertEquals(world.calls, []);
});

Deno.test("a customer cannot look payments up", async () => {
  const world = fakeWorld({ staff: false });
  const handler = createSquareTerminalHandler(world.deps);
  assertEquals((await handler(post({ action: "find", bookingId: BOOKING }))).status, 403);
  assertEquals((await handler(post({ action: "open" }))).status, 403);
  assertEquals((await handler(post({ action: "checked", checkoutId: ATTEMPT }))).status, 403);
});

Deno.test("£46 and £48 for £47 persist as review outcomes after reload without another tender", async () => {
  for (const amountPence of [4600, 4800]) {
    const world = await agedWorld(1);
    world.squareResults.push({ status: "COMPLETED", id: "sq_checkout", paymentId: "pay", amountPence, error: null });
    const answer = await (await world.handler(post({ action: "status", checkoutId: ATTEMPT }))).json();
    assertEquals([answer.status, answer.paid, answer.outcome], ["COMPLETED", false, "amount_mismatch"]);
    assertEquals([answer.amountPence, answer.takenPence], [4700, amountPence]);
    assertEquals(world.booking, { payment: "Due at Pick-up", status: "Ready for collection", paidAmount: null });
    world.calls.length = 0;
    const reloaded = createSquareTerminalHandler(world.deps);
    const found = await (await reloaded(post({ action: "find", bookingId: BOOKING }))).json();
    assertEquals(found.attempt, answer);
    assertEquals((await world.checked()).body, answer);
    assertEquals(world.calls, []);
  }
});

Deno.test("a verified late card after cash preserves both amounts and stays visible on replay", async () => {
  const world = await agedWorld(11, { status: TIMED_OUT.status, error: TIMED_OUT.error });
  world.squareResults.push(TIMED_OUT);
  assertEquals((await world.checked()).body.cleared, true);
  const cash = { status: "Completed", payment: "Paid in Full", paidAmount: 47 };
  Object.assign(world.booking, cash);
  world.squareResults.push({ status: "COMPLETED", id: "sq_checkout", paymentId: "pay", amountPence: 4700, error: null });
  const poll = async () => (await world.handler(post({ action: "status", checkoutId: ATTEMPT }))).json();
  const answer = await poll();
  assertEquals([answer.status, answer.outcome, answer.paid], ["COMPLETED", "already_paid", false]);
  assertEquals([answer.amountPence, answer.takenPence], [4700, 4700]);
  world.calls.length = 0;
  assertEquals(await poll(), answer);
  assertEquals((await world.checked()).body, answer);
  assertEquals(world.calls, []);
  assertEquals(world.booking, cash);
});

Deno.test("review refusal stops the Terminal before sending any money request", async () => {
  const world = fakeWorld({ beginError: "terminal_review_required" });
  const result = await createSquareTerminalHandler(world.deps)(post({ action: "start", bookingId: BOOKING, amountPence: 4700 }));
  assertEquals([result.status, (await result.json()).code], [409, "terminal_review_required"]);
  assertEquals(world.calls, ["begin_square_terminal_checkout"]);
});

Deno.test("a recorded timeout does not clear on an unverified late payment", async () => {
  const world = await agedWorld(11, { status: TIMED_OUT.status, error: TIMED_OUT.error });
  world.squareResults.push({ ...NO_ANSWER, id: "sq_checkout", error: "payment_unverified" });
  assertEquals((await world.checked()).status, 409);
  assertEquals(world.row.staff_checked_at, null);
  assertEquals(world.booking.payment, "Due at Pick-up");
});

Deno.test("a delayed Create failure cannot override a verified webhook result", async () => {
  const world = fakeWorld();
  world.deps.create = async () => {
    await world.deps.makeAdminClient().rpc("record_square_terminal_checkout", {
      p_checkout_id: ATTEMPT, p_square_checkout_id: "sq_checkout",
      p_status: "COMPLETED", p_square_payment_id: "pay_webhook", p_taken_pence: 4800,
    });
    return { ...NO_ANSWER, status: "FAILED" };
  };
  const response = await createSquareTerminalHandler(world.deps)(post({
    action: "start", bookingId: BOOKING, amountPence: 4700,
  }));
  const answer = await response.json();
  assertEquals([response.status, answer.outcome, answer.takenPence, answer.paid], [200, "amount_mismatch", 4800, false]);
  assertEquals(world.booking.payment, "Due at Pick-up");
});
