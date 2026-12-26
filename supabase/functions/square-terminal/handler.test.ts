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
function fakeWorld(options: { staff?: boolean; lookupError?: boolean; recordError?: boolean } = {}) {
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
        if (fn === "confirm_square_terminal_refund") {
          const row = rows.get(String(args.p_checkout_id));
          assertEquals(args.p_staff_user_id, "staff-1");
          if (row?.outcome !== "already_paid") return Promise.resolve({ data: false, error: null });
          row.refund_confirmed_at = new Date().toISOString();
          return Promise.resolve({ data: true, error: null });
        }
        if (fn !== "record_square_terminal_checkout") {
          return Promise.resolve({ data: null, error: { message: "automatic admission and staff release are disabled" } });
        }
        if (options.recordError) return Promise.resolve({ data: null, error: { message: "record unavailable" } });
        const row = rows.get(String(args.p_checkout_id));
        if (!row) return Promise.resolve({ data: { found: false }, error: null });
        const status = String(args.p_status || row.status);
        const finished = ["CANCELED", "COMPLETED", "FAILED"].includes(row.status);
        if (!finished || (status === "COMPLETED" && row.status !== "COMPLETED")) row.status = status;
        row.square_checkout_id ||= String(args.p_square_checkout_id || "") || null;
        if (row.status === "COMPLETED" && !row.outcome) {
          if (typeof args.p_taken_pence !== "number" || args.p_taken_pence <= 0 || !args.p_square_payment_id) {
            throw new Error("test fixture received unverified settlement");
          }
          row.taken_pence = args.p_taken_pence;
          if (booking.payment === "Paid in Full") {
            row.outcome = "already_paid";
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
      bookingAttempts: (bookingId) =>
        Promise.resolve({ data: [...rows.values()].filter((row) => row.booking_id === bookingId), error: options.lookupError ? { message: "lookup unavailable" } : null }),
      openAttempts: () =>
        Promise.resolve({
          data: [...rows.values()].filter((row) =>
            row.status !== "COMPLETED" || row.outcome === "already_paid"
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
  // Synthetic pre-containment checkout: the new start RPC must never create it.
  const seed = (patch: Partial<AttemptRow> = {}) => {
    const row: AttemptRow = {
      id: ATTEMPT, booking_id: BOOKING, square_checkout_id: "sq_checkout",
      device_id: "test-reader", amount_pence: 4700, status: "PENDING",
      taken_pence: null, outcome: null, error: null,
      created_at: new Date().toISOString(), staff_checked_at: null, ...patch,
    };
    rows.set(row.id, row);
    return row;
  };
  return { deps, rows, booking, calls, squareResults, seed };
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

const LOST: TerminalCheckoutResult = { status: null, id: null, paymentId: null, amountPence: null, error: "square_unreachable" };
const OPEN: TerminalCheckoutResult = { status: "IN_PROGRESS", id: "sq_checkout", paymentId: null, amountPence: null, error: null };
const CANCELLED: TerminalCheckoutResult = { status: "CANCELED", id: "sq_checkout", paymentId: null, amountPence: null, error: "cancelled: SELLER_CANCELED" };
const PAID: TerminalCheckoutResult = { status: "COMPLETED", id: "sq_checkout", paymentId: "pay_1", amountPence: 4800, error: null };

Deno.test("new automatic starts are disabled even when previous configuration is enabled", async () => {
  const world = fakeWorld();
  const handler = createSquareTerminalHandler(world.deps);
  assertEquals((await (await handler(post({ action: "config" }))).json()).enabled, false);
  const res = await handler(post({ action: "start", bookingId: BOOKING, amountPence: 4700 }));
  assertEquals(res.status, 403);
  assertEquals(world.calls, []);
  assertEquals(world.rows.size, 0);
  assertEquals(world.booking.payment, "Due at Pick-up");
});

Deno.test("start cannot dispatch a second payment on an already held booking", async () => {
  const world = fakeWorld(); world.seed();
  const res = await createSquareTerminalHandler(world.deps)(post({ action: "start", bookingId: BOOKING, amountPence: 5200 }));
  const body = await res.json();
  assertEquals([res.status, body.checkoutId, body.amountPence, body.holding], [200, ATTEMPT, 4700, true]);
  assertEquals(world.calls, []);
  assertEquals(world.rows.size, 1);
  assertEquals(world.booking.payment, "Due at Pick-up");
});

Deno.test("status settles a historical booking at verified Square total, not requested amount", async () => {
  const world = fakeWorld(); world.seed();
  const handler = createSquareTerminalHandler(world.deps);
  world.squareResults.push(PAID);
  const body = await (await handler(post({ action: "status", checkoutId: ATTEMPT }))).json();
  assertEquals([body.paid, body.takenPence, body.holding, body.outcome], [true, 4800, false, "settled"]);
  assertEquals(world.booking, { payment: "Paid in Full", status: "Completed", paidAmount: 48 });
  assertEquals(world.rows.get(ATTEMPT)?.taken_pence, 4800);
  const before = world.calls.length;
  await handler(post({ action: "status", checkoutId: ATTEMPT }));
  assertEquals(world.calls.length, before);
});

Deno.test("lost checkout id never replays Create or changes the existing booking", async () => {
  const world = fakeWorld(); world.seed({ square_checkout_id: null });
  const handler = createSquareTerminalHandler(world.deps);
  for (const action of ["status", "checked", "cancel"]) {
    const body = await (await handler(post({ action, checkoutId: ATTEMPT }))).json();
    assertEquals([body.status, body.holding, body.canCancel, body.finished], ["UNRESOLVED", true, false, false]);
  }
  assertEquals(world.calls, []);
  assertEquals(world.booking.payment, "Due at Pick-up");
});

Deno.test("bound cancel reads first, asks Square, then verifies late completion", async () => {
  const world = fakeWorld(); world.seed();
  const handler = createSquareTerminalHandler(world.deps);
  world.squareResults.push(OPEN, LOST, PAID);
  const body = await (await handler(post({ action: "cancel", checkoutId: ATTEMPT }))).json();
  assertEquals(world.calls, ["get:sq_checkout", "cancel:sq_checkout", "get:sq_checkout", "record_square_terminal_checkout"]);
  assertEquals([body.paid, body.takenPence, world.booking.paidAmount], [true, 4800, 48]);
});

Deno.test("bound status and cancel work with switch off, but settled cancellation remains a hold", async () => {
  const world = fakeWorld(); world.seed();
  const handler = createSquareTerminalHandler(world.deps);
  Deno.env.set("SQUARE_TERMINAL_ENABLED", "false");
  try {
    world.squareResults.push(OPEN, CANCELLED);
    const res = await handler(post({ action: "cancel", checkoutId: ATTEMPT }));
    const body = await res.json();
    assertEquals([res.status, body.status, body.providerStatus, body.canCancel, body.holding], [200, "UNRESOLVED", "CANCELED", false, true]);
    assertEquals(world.rows.get(ATTEMPT)?.status, "CANCELED");
    assertEquals(world.booking.payment, "Due at Pick-up");
    world.squareResults.push(PAID);
    assertEquals((await (await handler(post({ action: "status", checkoutId: ATTEMPT }))).json()).paid, true);
    assertEquals(world.booking.paidAmount, 48);
  } finally { Deno.env.set("SQUARE_TERMINAL_ENABLED", "true"); }
});

Deno.test("cancel with unbound lost answer never generates a checkout even long after timeout", async () => {
  const world = fakeWorld(); world.seed({ square_checkout_id: null, created_at: new Date(Date.now() - 11 * 60_000).toISOString() });
  const body = await (await createSquareTerminalHandler(world.deps)(post({ action: "cancel", checkoutId: ATTEMPT }))).json();
  assertEquals([body.holding, body.canCancel, body.expired], [true, false, true]);
  assertEquals(world.calls, []);
});

Deno.test("cancel stays unresolved when first Square read is unreachable", async () => {
  const world = fakeWorld(); world.seed();
  world.squareResults.push(LOST);
  const body = await (await createSquareTerminalHandler(world.deps)(post({ action: "cancel", checkoutId: ATTEMPT }))).json();
  assertEquals([body.holding, body.finished], [true, false]);
  assertEquals(world.rows.get(ATTEMPT)?.status, "PENDING");
  assertEquals(world.calls, ["get:sq_checkout"]);
});

Deno.test("cancel does not cancel a card Square already paid", async () => {
  const world = fakeWorld(); world.seed();
  world.squareResults.push(PAID);
  const body = await (await createSquareTerminalHandler(world.deps)(post({ action: "cancel", checkoutId: ATTEMPT }))).json();
  assertEquals(body.paid, true);
  assertEquals(world.calls, ["get:sq_checkout", "record_square_terminal_checkout"]);
  assertEquals(world.booking.paidAmount, 48);
});

Deno.test("aged bound attempt stays discoverable and a status read cannot send or cancel a new checkout", async () => {
  const world = fakeWorld();
  world.seed({ created_at: new Date(Date.now() - 11 * 60_000).toISOString() });
  world.squareResults.push(OPEN);
  const body = await (await createSquareTerminalHandler(world.deps)(post({ action: "status", checkoutId: ATTEMPT }))).json();
  assertEquals([body.status, body.holding, body.canCancel], ["UNRESOLVED", true, true]);
  assertEquals(world.calls, ["get:sq_checkout", "record_square_terminal_checkout"]);
});

Deno.test("find tells a screen the exact booking binding and empty result without creating anything", async () => {
  const world = fakeWorld();
  const handler = createSquareTerminalHandler(world.deps);
  assertEquals(await (await handler(post({ action: "find", bookingId: BOOKING }))).json(),
    { ok: true, containment: true, bookingId: BOOKING, attempt: null });
  world.seed();
  const found = await (await handler(post({ action: "find", bookingId: BOOKING }))).json();
  assertEquals([found.attempt.checkoutId, found.attempt.bookingId, found.attempt.status, found.attempt.amountPence, found.attempt.canCancel],
    [ATTEMPT, BOOKING, "UNRESOLVED", 4700, true]);
  assertEquals((await handler(post({ action: "find", bookingId: "nope" }))).status, 400);
  assertEquals(world.calls, []);
});

Deno.test("open lists timeout, aged staff-checked, generic cancelled and failed attempts; only completed is excluded", async () => {
  const world = fakeWorld();
  const handler = createSquareTerminalHandler(world.deps);
  const row = world.seed();
  for (const [status, error] of [
    ["PENDING", null], ["CANCELED", "cancelled: TIMED_OUT"], ["CANCELED", "cancelled: BUYER_CANCELED"],
    ["CANCELED", "cancelled: SELLER_CANCELED"], ["CANCELED", null], ["FAILED", "expired: hold exceeded 10 minutes"],
  ] as const) {
    row.status = status; row.error = error;
    row.created_at = new Date(Date.now() - 11 * 60_000).toISOString();
    row.staff_checked_at = new Date().toISOString();
    const result = await (await handler(post({ action: "open" }))).json();
    assertEquals(result.attempts.length, 1);
    assertEquals([result.attempts[0].bookingId, result.attempts[0].holding, result.attempts[0].expired], [BOOKING, true, true]);
    if (error?.includes("TIMED_OUT")) assertEquals(result.attempts[0].providerCancelReason, "TIMED_OUT");
  }
  row.status = "COMPLETED";
  assertEquals((await (await handler(post({ action: "open" }))).json()).attempts, []);
});

Deno.test("status can settle a late completed timeout or failed payment; cancel never assumes the stored cancellation is final", async () => {
  for (const status of ["CANCELED", "FAILED"]) {
    const world = fakeWorld(); world.seed({ status, error: status === "CANCELED" ? "cancelled: TIMED_OUT" : "expired: hold exceeded 10 minutes" });
    const handler = createSquareTerminalHandler(world.deps);
    world.squareResults.push(LOST);
    const cancelled = await (await handler(post({ action: "cancel", checkoutId: ATTEMPT }))).json();
    assertEquals([cancelled.holding, cancelled.canCancel], [true, false]);
    assertEquals(world.calls, ["get:sq_checkout"]);
    world.squareResults.push(PAID);
    const paid = await (await handler(post({ action: "status", checkoutId: ATTEMPT }))).json();
    assertEquals([paid.paid, paid.holding, paid.takenPence], [true, false, 4800]);
    assertEquals(world.booking.paidAmount, 48);
  }
});

Deno.test("legacy checked is only a status read even before ten minutes", async () => {
  const world = fakeWorld(); const row = world.seed();
  const body = await (await createSquareTerminalHandler(world.deps)(post({ action: "checked", checkoutId: ATTEMPT }))).json();
  assertEquals([body.holding, body.cleared], [true, undefined]);
  assertEquals(world.calls, ["get:sq_checkout", "record_square_terminal_checkout"]);
  assertEquals(row.staff_checked_at, null);
});

Deno.test("legacy checked cannot clear an aged checkout even with Square unavailable", async () => {
  const world = fakeWorld(); const row = world.seed({ created_at: new Date(Date.now() - 11 * 60_000).toISOString() });
  world.squareResults.push(LOST, LOST);
  const handler = createSquareTerminalHandler(world.deps);
  for (let i = 0; i < 2; i++) {
    const body = await (await handler(post({ action: "checked", checkoutId: ATTEMPT }))).json();
    assertEquals([body.holding, body.cleared], [true, undefined]);
  }
  assertEquals(world.calls, ["get:sq_checkout", "get:sq_checkout"]);
  assertEquals(row.staff_checked_at, null);
  assertEquals((await (await handler(post({ action: "open" }))).json()).attempts.length, 1);
  assertEquals((await (await handler(post({ action: "find", bookingId: BOOKING }))).json()).attempt.holding, true);
});

Deno.test("legacy checked reconciles verified late payment without marking staff clearance", async () => {
  const world = fakeWorld(); const row = world.seed({ status: "CANCELED", error: "cancelled: TIMED_OUT" });
  world.squareResults.push(PAID);
  const body = await (await createSquareTerminalHandler(world.deps)(post({ action: "checked", checkoutId: ATTEMPT }))).json();
  assertEquals([body.paid, body.cleared], [true, undefined]);
  assertEquals(world.booking.paidAmount, 48);
  assertEquals(row.staff_checked_at, null);
});

Deno.test("legacy checked without provider id cannot release or redispatch", async () => {
  const world = fakeWorld(); world.seed({ square_checkout_id: null });
  const body = await (await createSquareTerminalHandler(world.deps)(post({ action: "checked", checkoutId: ATTEMPT }))).json();
  assertEquals([body.holding, body.cleared, body.canCancel], [true, undefined, false]);
  assertEquals(world.calls, []);
});

Deno.test("a customer cannot look payments up", async () => {
  const world = fakeWorld({ staff: false });
  const handler = createSquareTerminalHandler(world.deps);
  assertEquals((await handler(post({ action: "find", bookingId: BOOKING }))).status, 403);
  assertEquals((await handler(post({ action: "open" }))).status, 403);
  assertEquals((await handler(post({ action: "checked", checkoutId: ATTEMPT }))).status, 403);
});

Deno.test("provider checkout mismatch, missing payment id, missing or zero total cannot settle", async () => {
  for (const reply of [{ ...PAID, id: "wrong" }, { ...PAID, paymentId: null }, { ...PAID, amountPence: null }, { ...PAID, amountPence: 0 }]) {
    const world = fakeWorld(); world.seed();
    world.squareResults.push(reply);
    const body = await (await createSquareTerminalHandler(world.deps)(post({ action: "status", checkoutId: ATTEMPT }))).json();
    assertEquals([body.holding, body.paid], [true, false]);
    assertEquals(world.calls, ["get:sq_checkout"]);
    assertEquals(world.booking.payment, "Due at Pick-up");
    assertEquals(world.rows.get(ATTEMPT)?.status, "PENDING");
  }
});

Deno.test("record failure cannot publish a verified paid result", async () => {
  const world = fakeWorld({ recordError: true }); world.seed();
  world.squareResults.push(PAID);
  const res = await createSquareTerminalHandler(world.deps)(post({ action: "status", checkoutId: ATTEMPT }));
  assertEquals(res.status, 500);
  assertEquals(world.booking.payment, "Due at Pick-up");
});

Deno.test("lookup failure is not an empty result or new-payment permission", async () => {
  const world = fakeWorld({ lookupError: true });
  const handler = createSquareTerminalHandler(world.deps);
  assertEquals((await handler(post({ action: "find", bookingId: BOOKING }))).status, 500);
  assertEquals((await handler(post({ action: "start", bookingId: BOOKING, amountPence: 4700 }))).status, 500);
  assertEquals(world.calls, []);
});

Deno.test("late completion on previously paid booking flags already_paid and keeps the earlier amount", async () => {
  const world = fakeWorld(); world.seed();
  world.booking.payment = "Paid in Full"; world.booking.status = "Completed"; world.booking.paidAmount = 47;
  world.squareResults.push(PAID);
  const body = await (await createSquareTerminalHandler(world.deps)(post({ action: "status", checkoutId: ATTEMPT }))).json();
  assertEquals([body.paid, body.outcome, body.takenPence], [true, "already_paid", 4800]);
  assertEquals(world.booking.paidAmount, 47);
});

Deno.test("a known open provider checkout offers cancel; unbound or closed attempts do not", async () => {
  const world = fakeWorld(); const row = world.seed();
  const handler = createSquareTerminalHandler(world.deps);
  const find = async () => (await (await handler(post({ action: "find", bookingId: BOOKING }))).json()).attempt;
  assertEquals((await find()).canCancel, true);
  row.square_checkout_id = null;
  assertEquals((await find()).canCancel, false);
  row.square_checkout_id = "sq_checkout"; row.status = "CANCEL_REQUESTED";
  assertEquals((await find()).canCancel, false);
  row.status = "CANCELED";
  assertEquals((await find()).canCancel, false);
  assertEquals(world.calls, []);
});

Deno.test("a stale cancel action on CANCEL_REQUESTED only reads and does not cancel again", async () => {
  const world = fakeWorld(); world.seed({ status: "CANCEL_REQUESTED" });
  world.squareResults.push({ ...OPEN, status: "CANCEL_REQUESTED" });
  const body = await (await createSquareTerminalHandler(world.deps)(post({ action: "cancel", checkoutId: ATTEMPT }))).json();
  assertEquals([body.holding, body.canCancel, body.providerStatus], [true, false, "CANCEL_REQUESTED"]);
  assertEquals(world.calls, ["get:sq_checkout", "record_square_terminal_checkout"]);
});

Deno.test("find and open recover a live replacement without dropping older holds or refund warnings", async () => {
  const world = fakeWorld();
  world.seed({ status: "FAILED", square_checkout_id: null });
  const old = world.seed({ id: crypto.randomUUID(), status: "CANCELED", square_checkout_id: "old" });
  const live = world.seed({ id: crypto.randomUUID(), square_checkout_id: "live" });
  world.seed({ id: crypto.randomUUID(), status: "COMPLETED", outcome: "already_paid", taken_pence: 4700 });
  const handler = createSquareTerminalHandler(world.deps);
  const found = await (await handler(post({ action: "find", bookingId: BOOKING }))).json();
  const open = await (await handler(post({ action: "open" }))).json();
  assertEquals(open.attempts, [found.attempt]);
  const { checkoutId, canCancel, otherCheckoutIds, refundRequired } = found.attempt;
  assertEquals([checkoutId, canCancel, otherCheckoutIds, refundRequired], [live.id, true, [old.id], true]);
});

Deno.test("late completion of an older checkout survives find after its replacement settled", async () => {
  const world = fakeWorld();
  world.seed({ id: crypto.randomUUID(), status: "COMPLETED", outcome: "settled", taken_pence: 4700 });
  world.booking.payment = "Paid in Full";
  world.seed({ status: "FAILED", created_at: "2026-01-01T00:00:00Z" });
  world.squareResults.push(PAID);
  const handler = createSquareTerminalHandler(world.deps);
  await handler(post({ action: "status", checkoutId: ATTEMPT }));
  const { attempt } = await (await handler(post({ action: "find", bookingId: BOOKING }))).json();
  assertEquals([attempt.checkoutId, attempt.outcome, attempt.takenPence], [ATTEMPT, "already_paid", 4800]);
});

Deno.test("a verified cancel response survives a subsequent Square outage", async () => {
  for (const answer of [CANCELLED, PAID]) {
    const world = fakeWorld();
    const row = world.seed();
    world.squareResults.push(OPEN, answer, LOST);
    const handler = createSquareTerminalHandler(world.deps);
    const body = await (await handler(post({ action: "cancel", checkoutId: ATTEMPT }))).json();
    assertEquals(world.calls, ["get:sq_checkout", "cancel:sq_checkout", "record_square_terminal_checkout"]);
    assertEquals([row.status, body.holding, world.booking.paidAmount],
      [answer.status, answer === CANCELLED, answer === PAID ? 48 : null]);
  }
});

Deno.test("a confirmed cancel request cannot be repeated when the follow-up read fails", async () => {
  const world = fakeWorld();
  world.seed();
  world.squareResults.push(OPEN, { ...OPEN, status: "CANCEL_REQUESTED" }, LOST);
  const handler = createSquareTerminalHandler(world.deps);
  const body = await (await handler(post({ action: "cancel", checkoutId: ATTEMPT }))).json();
  assertEquals([body.providerStatus, body.canCancel, body.holding], ["CANCEL_REQUESTED", false, true]);
});

Deno.test("open returns each completed duplicate independently of holds and confirms only the selected charge", async () => {
  const world = fakeWorld();
  const duplicate = { status: "COMPLETED", outcome: "already_paid", taken_pence: 4700 };
  world.seed({ ...duplicate, square_payment_id: "payment1" });
  const other = world.seed({ ...duplicate, id: crypto.randomUUID(), square_payment_id: "payment2" });
  const original = world.seed({ id: crypto.randomUUID(), status: "COMPLETED", outcome: "settled" });
  const handle = createSquareTerminalHandler(world.deps);
  const open = async () => (await handle(post({ action: "open" }))).json();
  const snapshot = await open();
  assertEquals(snapshot.attempts, []);
  assertEquals(snapshot.refunds.map((item: { paymentId: string }) => item.paymentId), ["payment1", "payment2"]);
  const confirm = (checkoutId: string) => post({ action: "confirmRefund", checkoutId, staffUserId: "spoof" });
  assertEquals((await createSquareTerminalHandler(fakeWorld({ staff: false }).deps)(confirm(ATTEMPT))).status, 403);
  assertEquals((await handle(confirm(original.id))).status, 409);
  assertEquals((await (await handle(confirm(ATTEMPT))).json()).refundConfirmed, true);
  assertEquals((await open()).refunds, [snapshot.refunds[1]]);
  assertEquals((await handle(confirm(other.id))).status, 200);
  assertEquals((await open()).refunds, []);
  assertEquals((await (await handle(post({ action: "find", bookingId: BOOKING }))).json()).attempt.refundRequired, false);
});

Deno.test("a stale successful GET cannot reverse CANCEL_REQUESTED or permit another cancel", async () => {
  for (const status of ["PENDING", "IN_PROGRESS"]) {
    const world = fakeWorld();
    const row = world.seed();
    const handler = createSquareTerminalHandler(world.deps);
    const stale = { ...OPEN, status };
    world.squareResults.push(OPEN, { ...OPEN, status: "CANCEL_REQUESTED" }, stale, stale, stale, PAID);
    for (const action of ["cancel", "status", "cancel"]) {
      const body = await (await handler(post({ action, checkoutId: ATTEMPT }))).json();
      assertEquals([row.status, body.providerStatus, body.canCancel, body.holding],
        ["CANCEL_REQUESTED", "CANCEL_REQUESTED", false, true]);
    }
    assertEquals(world.calls.filter(call => call.startsWith("cancel:")).length, 1);
    assertEquals(world.calls.slice(0, 4), ["get:sq_checkout", "cancel:sq_checkout", "record_square_terminal_checkout", "get:sq_checkout"]);
    assertEquals((await (await handler(post({ action: "status", checkoutId: ATTEMPT }))).json()).paid, true);
  }
});

Deno.test("a bound FAILED cancel response is persisted directly and remains a hold", async () => {
  const world = fakeWorld();
  const row = world.seed();
  world.squareResults.push(OPEN, { ...OPEN, status: "FAILED" }, LOST);
  const handler = createSquareTerminalHandler(world.deps);
  const body = await (await handler(post({ action: "cancel", checkoutId: ATTEMPT }))).json();
  assertEquals(world.calls, ["get:sq_checkout", "cancel:sq_checkout", "record_square_terminal_checkout"]);
  assertEquals([row.status, body.providerStatus, body.canCancel, body.holding], ["FAILED", "FAILED", false, true]);
});
