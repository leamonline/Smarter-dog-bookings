import { assertEquals } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import { computeSquareSignature } from "../_shared/squareSignature.ts";
import { createSquareDepositWebhookHandler, handleSquareDepositWebhook, type WebhookDeps } from "./handler.ts";

const KEY = "square-webhook-test-key";
const URL = "https://example.test/functions/v1/square-deposit-webhook";

Deno.env.set("SUPABASE_URL", "http://localhost:54321");
Deno.env.set("SUPABASE_SERVICE_ROLE_KEY", "test-service");
Deno.env.set("SQUARE_WEBHOOK_SIGNATURE_KEY", KEY);
Deno.env.set("SQUARE_WEBHOOK_NOTIFICATION_URL", URL);

function post(body: string, signature: string | null): Request {
  const headers = new Headers({ "content-type": "application/json" });
  if (signature) headers.set("x-square-hmacsha256-signature", signature);
  return new Request(URL, { method: "POST", headers, body });
}

Deno.test("a missing Square signature is refused before a client is built", async () => {
  const res = await handleSquareDepositWebhook(post("{}", null));
  assertEquals(res.status, 403);
});

Deno.test("an unset signature key fails closed", async () => {
  const previous = Deno.env.get("SQUARE_WEBHOOK_SIGNATURE_KEY");
  Deno.env.delete("SQUARE_WEBHOOK_SIGNATURE_KEY");
  const res = await handleSquareDepositWebhook(post("{}", "anything"));
  assertEquals(res.status, 500);
  if (previous) Deno.env.set("SQUARE_WEBHOOK_SIGNATURE_KEY", previous);
});

Deno.test("a signed payment.updated completes a pending £10 deposit", async () => {
  const body = JSON.stringify({
    type: "payment.updated",
    data: {
      object: {
        payment: {
          id: "sq_pay",
          status: "COMPLETED",
          amount_money: { amount: 1000, currency: "GBP" },
        },
      },
    },
  });
  const signature = await computeSquareSignature(KEY, URL, body);
  const row = { status: "pending", squarePaymentId: "sq_pay", amountPence: 1000, currency: "GBP" };
  const deps: WebhookDeps = {
    makeAdminClient: () => ({
      rpc: (fn, args) => {
        if (fn === "deposit_payment_for_square_event") {
          return Promise.resolve({
            data: { deposit_payment_id: "row-1", status: row.status, square_payment_id: row.squarePaymentId },
            error: null,
          });
        }
        if (fn === "settle_square_deposit_charge" && args.p_square_status === "COMPLETED" && args.p_amount_pence === 1000) {
          row.status = "completed";
          return Promise.resolve({ data: { ok: true, status: "completed" }, error: null });
        }
        return Promise.resolve({ data: null, error: { message: "unexpected" } });
      },
    }),
  };
  const res = await createSquareDepositWebhookHandler(deps)(post(body, signature));
  assertEquals(res.status, 200);
  assertEquals(row.status, "completed");
  assertEquals(row.amountPence, 1000);
});

Deno.test("a signed refund.updated records the refund id", async () => {
  const body = JSON.stringify({
    type: "refund.updated",
    data: { object: { refund: { id: "sq_refund", payment_id: "sq_pay", status: "COMPLETED" } } },
  });
  const signature = await computeSquareSignature(KEY, URL, body);
  const row = { status: "refund_pending", squareRefundId: null as string | null };
  const deps: WebhookDeps = {
    makeAdminClient: () => ({
      rpc: (fn, args) => {
        if (fn === "deposit_payment_for_square_event") {
          return Promise.resolve({
            data: { deposit_payment_id: "row-1", status: row.status },
            error: null,
          });
        }
        if (fn === "settle_square_deposit_refund" && args.p_square_status === "COMPLETED") {
          row.status = "refunded";
          row.squareRefundId = String(args.p_square_refund_id);
          return Promise.resolve({ data: { ok: true, status: "refunded" }, error: null });
        }
        return Promise.resolve({ data: null, error: { message: "unexpected" } });
      },
    }),
  };
  const res = await createSquareDepositWebhookHandler(deps)(post(body, signature));
  assertEquals(res.status, 200);
  assertEquals(row, { status: "refunded", squareRefundId: "sq_refund" });
});

Deno.test("a refund Square completes for less than the deposit is passed on with its amount", async () => {
  const body = JSON.stringify({
    type: "refund.updated",
    data: {
      object: {
        refund: {
          id: "sq_refund",
          payment_id: "sq_pay",
          status: "COMPLETED",
          amount_money: { amount: 400, currency: "GBP" },
        },
      },
    },
  });
  const signature = await computeSquareSignature(KEY, URL, body);
  let sentAmount: unknown = "not sent";
  const deps: WebhookDeps = {
    makeAdminClient: () => ({
      rpc: (fn, args) => {
        if (fn === "deposit_payment_for_square_event") {
          return Promise.resolve({
            data: { deposit_payment_id: "row-1", status: "refund_pending" },
            error: null,
          });
        }
        if (fn === "settle_square_deposit_refund") {
          sentAmount = args.p_amount_pence;
          return Promise.resolve({ data: { ok: false, status: "refund_due" }, error: null });
        }
        return Promise.resolve({ data: null, error: { message: "unexpected" } });
      },
    }),
  };
  const res = await createSquareDepositWebhookHandler(deps)(post(body, signature));
  assertEquals(res.status, 200);
  assertEquals(sentAmount, 400);
});

Deno.test("a signed terminal.checkout.updated settles the staff card payment by its reference", async () => {
  const attempt = "22222222-2222-4222-8222-222222222222";
  const body = JSON.stringify({
    type: "terminal.checkout.updated",
    data: {
      object: {
        checkout: {
          id: "sq_checkout",
          reference_id: attempt,
          status: "COMPLETED",
          payment_ids: ["pay_1"],
          amount_money: { amount: 4700, currency: "GBP" },
        },
      },
    },
  });
  const signature = await computeSquareSignature(KEY, URL, body);
  const seen: Record<string, unknown>[] = [];
  const deps: WebhookDeps = {
    fetchImpl: () => Promise.resolve(Response.json({ payment: {
      id: "pay_1", terminal_checkout_id: "sq_checkout", status: "COMPLETED",
      total_money: { amount: 4610, currency: "GBP" },
    } })),
    makeAdminClient: () => ({
      rpc: (fn, args) => {
        if (fn === "record_square_terminal_checkout") {
          seen.push(args);
          return Promise.resolve({ data: { found: true, status: "COMPLETED", outcome: "settled" }, error: null });
        }
        return Promise.resolve({ data: null, error: { message: "unexpected" } });
      },
    }),
  };
  Deno.env.set("SQUARE_ACCESS_TOKEN", "sandbox-fixture");
  const retry = await createSquareDepositWebhookHandler({
    ...deps, fetchImpl: () => Promise.resolve(new Response(null, { status: 503 })),
  })(post(body, signature));
  assertEquals(retry.status, 503);
  assertEquals(seen.length, 0);
  const res = await createSquareDepositWebhookHandler(deps)(post(body, signature));
  assertEquals(res.status, 200);
  assertEquals(seen.length, 1);
  assertEquals(seen[0].p_checkout_id, attempt);
  assertEquals(seen[0].p_status, "COMPLETED");
  assertEquals(seen[0].p_square_payment_id, "pay_1");
  assertEquals(seen[0].p_taken_pence, 4610);
});

Deno.test("a terminal checkout that is not ours is acknowledged and ignored", async () => {
  const body = JSON.stringify({
    type: "terminal.checkout.updated",
    data: { object: { checkout: { id: "sq_other", reference_id: "till-7", status: "COMPLETED" } } },
  });
  const signature = await computeSquareSignature(KEY, URL, body);
  let called = false;
  const deps: WebhookDeps = {
    makeAdminClient: () => ({
      rpc: () => {
        called = true;
        return Promise.resolve({ data: null, error: null });
      },
    }),
  };
  const res = await createSquareDepositWebhookHandler(deps)(post(body, signature));
  assertEquals(res.status, 200);
  assertEquals((await res.json()).ignored, true);
  assertEquals(called, false);
});

Deno.test("a signed terminal.checkout.updated normalises cancel_reason to uppercase", async () => {
  const attempt = "33333333-3333-4333-8333-333333333333";
  const body = JSON.stringify({
    type: "terminal.checkout.updated",
    data: {
      object: {
        checkout: {
          id: "sq_timed_out",
          reference_id: attempt,
          status: "CANCELED",
          cancel_reason: " timed_out ",
        },
      },
    },
  });
  const signature = await computeSquareSignature(KEY, URL, body);
  const seen: Record<string, unknown>[] = [];
  const deps: WebhookDeps = {
    makeAdminClient: () => ({
      rpc: (fn, args) => {
        if (fn === "record_square_terminal_checkout") {
          seen.push(args);
          return Promise.resolve({ data: { found: true, status: "CANCELED" }, error: null });
        }
        return Promise.resolve({ data: null, error: { message: "unexpected" } });
      },
    }),
  };
  const res = await createSquareDepositWebhookHandler(deps)(post(body, signature));
  assertEquals(res.status, 200);
  assertEquals(seen.length, 1);
  assertEquals(seen[0].p_status, "CANCELED");
  assertEquals(seen[0].p_error, "cancelled: TIMED_OUT");
});

Deno.test("a payment Square completes after the attempt was recorded as failed is settled, not ignored", async () => {
  for (const [status, expected] of [["failed", 1], ["completed", 0], ["refunded", 0]] as [string, number][]) {
    const body = JSON.stringify({
      type: "payment.updated",
      data: { object: { payment: { id: "sq_late", reference_id: "row-1", status: "COMPLETED", amount_money: { amount: 1000, currency: "GBP" } } } },
    });
    const settled: Record<string, unknown>[] = [];
    const res = await createSquareDepositWebhookHandler({
      makeAdminClient: () => ({
        rpc: (fn, args) => {
          if (fn === "deposit_payment_for_square_event") {
            return Promise.resolve({ data: { deposit_payment_id: "row-1", status }, error: null });
          }
          settled.push(args);
          return Promise.resolve({ data: { ok: true, status: "completed" }, error: null });
        },
      }),
    })(post(body, await computeSquareSignature(KEY, URL, body)));
    assertEquals(res.status, 200);
    assertEquals(settled.length, expected);
    if (expected) assertEquals([settled[0].p_payment_id, settled[0].p_square_payment_id], ["row-1", "sq_late"]);
  }
});
