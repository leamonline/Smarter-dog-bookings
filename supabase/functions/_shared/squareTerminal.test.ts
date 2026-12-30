import { assertEquals } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import { cancelTerminalCheckout, getTerminalCheckout } from "./squareTerminal.ts";

Deno.env.set("SQUARE_ACCESS_TOKEN", "fixture");
const checkout = { id: "sq", status: "COMPLETED", payment_ids: ["pay"], amount_money: { amount: 4700, currency: "GBP" } };
const payment = { id: "pay", terminal_checkout_id: "sq", status: "COMPLETED", total_money: { amount: 4650, currency: "GBP" } };

Deno.test("use the linked Payment's GBP total, never the requested checkout amount", async () => {
  const result = await getTerminalCheckout("sq", (url) =>
    Promise.resolve(Response.json(String(url).endsWith("/v2/payments/pay") ? { payment } : { checkout })));
  assertEquals(result.status, "COMPLETED");
  assertEquals(result.amountPence, 4650);
});

Deno.test("unverified payments never settle a booking", async () => {
  for (const change of [
    { id: "other" }, { terminal_checkout_id: "other" }, { status: "APPROVED" },
    { total_money: { currency: "USD", amount: 4700 } }, { total_money: null },
    { total_money: { currency: "GBP", amount: 0 } },
  ]) {
    const result = await getTerminalCheckout("sq", (url) =>
      Promise.resolve(Response.json(String(url).endsWith("/payments/pay") ? { payment: { ...payment, ...change } } : { checkout })));
    assertEquals(result.status, null);
    assertEquals(result.amountPence, null);
  }
});

Deno.test("a refused read or cancel is not a refused charge", async () => {
  for (const read of [getTerminalCheckout, cancelTerminalCheckout]) {
    const result = await read("sq", () => Promise.resolve(Response.json({}, { status: 404 })));
    assertEquals(result.status, null);
  }
});

Deno.test("staging cannot contact the live Square API even with a misconfigured environment", async () => {
  const previous = Deno.env.get("SQUARE_ENVIRONMENT");
  const url = Deno.env.get("SUPABASE_URL");
  try {
    Deno.env.set("SUPABASE_URL", "https://btjnxvgkpdbfrrqxvkfj.supabase.co");
    Deno.env.set("SQUARE_ENVIRONMENT", "production");
    let calls = 0;
    const result = await getTerminalCheckout("sq", () => {
      calls++;
      return Promise.resolve(Response.json({ checkout }));
    });
    assertEquals(calls, 0);
    assertEquals(result.status, null);
  } finally {
    if (previous === undefined) Deno.env.delete("SQUARE_ENVIRONMENT");
    else Deno.env.set("SQUARE_ENVIRONMENT", previous);
    if (url === undefined) Deno.env.delete("SUPABASE_URL");
    else Deno.env.set("SUPABASE_URL", url);
  }
});

Deno.test("cancel_reason is normalised and helpers recognise TIMED_OUT and expired rows", async () => {
  const { cancelReasonFromError, isExpiredAttempt, isTimedOutAttempt } = await import("./squareTerminal.ts");
  const timedOut = await getTerminalCheckout("sq", () =>
    Promise.resolve(Response.json({ checkout: { id: "sq", status: "CANCELED", cancel_reason: " timed_out " } })));
  assertEquals(timedOut.status, "CANCELED");
  assertEquals(timedOut.error, "cancelled: TIMED_OUT");
  assertEquals(cancelReasonFromError(timedOut.error), "TIMED_OUT");
  assertEquals(isTimedOutAttempt({ status: "CANCELED", error: timedOut.error }), true);
  assertEquals(isTimedOutAttempt({ status: "CANCELED", error: "cancelled: BUYER_CANCELED" }), false);
  assertEquals(isTimedOutAttempt({ status: "COMPLETED", error: "cancelled: TIMED_OUT" }), false);

  const buyer = await getTerminalCheckout("sq", () =>
    Promise.resolve(Response.json({ checkout: { id: "sq", status: "CANCELED", cancel_reason: "BUYER_CANCELED" } })));
  assertEquals(buyer.error, "cancelled: BUYER_CANCELED");
  assertEquals(isExpiredAttempt({ status: "FAILED", error: "expired: hold exceeded 10 minutes" }), true);
  assertEquals(isExpiredAttempt({ status: "FAILED", error: "expired: hold exceeded 10 minutes (square_unreachable)" }), true);
  assertEquals(isExpiredAttempt({ status: "FAILED", error: "declined" }), false);
  assertEquals(isExpiredAttempt({ status: "COMPLETED", error: "expired: hold exceeded 10 minutes" }), false);
});

Deno.test("a stale cancellation with a linked payment can never prove non-payment", async () => {
  const cancelled = { ...checkout, status: "CANCELED", cancel_reason: "TIMED_OUT" };
  const read = (status: string) => getTerminalCheckout("sq", (url) =>
    Promise.resolve(Response.json(String(url).endsWith("/payments/pay")
      ? { payment: { ...payment, status } }
      : { checkout: cancelled })));
  const pending = await read("APPROVED");
  assertEquals([pending.status, pending.error], [null, "payment_unverified"]);
  const paid = await read("COMPLETED");
  assertEquals([paid.status, paid.amountPence, paid.paymentId], ["COMPLETED", 4650, "pay"]);
});
