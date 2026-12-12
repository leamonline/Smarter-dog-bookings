import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { createSquarePayment, refundSquarePayment, squareApiBase } from "./squareClient.ts";

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

Deno.test("Square stays on the sandbox unless production is named", () => {
  const previous = Deno.env.get("SQUARE_ENVIRONMENT");
  try {
    Deno.env.delete("SQUARE_ENVIRONMENT");
    assertEquals(squareApiBase(), "https://connect.squareupsandbox.com");
    Deno.env.set("SQUARE_ENVIRONMENT", "sandbox");
    assertEquals(squareApiBase(), "https://connect.squareupsandbox.com");
    Deno.env.set("SQUARE_ENVIRONMENT", "production");
    assertEquals(squareApiBase(), "https://connect.squareup.com");
  } finally {
    if (previous === undefined) Deno.env.delete("SQUARE_ENVIRONMENT");
    else Deno.env.set("SQUARE_ENVIRONMENT", previous);
  }
});

Deno.test("a charge asks Square for £10 and does not run without a token", async () => {
  const token = Deno.env.get("SQUARE_ACCESS_TOKEN");
  const location = Deno.env.get("SQUARE_LOCATION_ID");
  Deno.env.delete("SQUARE_ACCESS_TOKEN");
  Deno.env.delete("SQUARE_LOCATION_ID");
  let called = false;
  const blocked = await createSquarePayment(
    { sourceId: "cnon:card-nonce-ok", idempotencyKey: "key-1", bookingId: "booking-1" },
    () => {
      called = true;
      return Promise.resolve(jsonResponse({}));
    },
  );
  assertEquals(called, false);
  assertEquals(blocked.status, null);
  assertEquals(blocked.error, "square_not_configured");

  Deno.env.set("SQUARE_ACCESS_TOKEN", token ?? "sandbox-token");
  if (location) Deno.env.set("SQUARE_LOCATION_ID", location);
  Deno.env.set("SQUARE_ACCESS_TOKEN", "sandbox-token");
  Deno.env.set("SQUARE_LOCATION_ID", "location-1");
  Deno.env.set("SQUARE_ENVIRONMENT", "sandbox");
  let sentUrl = "";
  let sentBody = "";
  const charged = await createSquarePayment(
    {
      sourceId: "cnon:card-nonce-ok",
      idempotencyKey: "key-1",
      bookingId: "11111111-1111-4111-8111-111111111111",
    },
    (url, init) => {
      sentUrl = String(url);
      sentBody = String(init?.body ?? "");
      return Promise.resolve(jsonResponse({
        payment: {
          id: "pay_1",
          status: "COMPLETED",
          amount_money: { amount: 1000, currency: "GBP" },
        },
      }));
    },
  );
  assertEquals(sentUrl, "https://connect.squareupsandbox.com/v2/payments");
  const parsed = JSON.parse(sentBody);
  assertEquals(parsed.amount_money, { amount: 1000, currency: "GBP" });
  assertEquals(parsed.source_id, "cnon:card-nonce-ok");
  assertEquals(parsed.idempotency_key, "key-1");
  assertEquals(parsed.note, "Smarter Dog grooming deposit");
  assertEquals(charged, {
    status: "COMPLETED",
    id: "pay_1",
    amountPence: 1000,
    currency: "GBP",
    error: null,
  });
});

Deno.test("a refund sends the stored idempotency key and the £10", async () => {
  Deno.env.set("SQUARE_ACCESS_TOKEN", "sandbox-token");
  Deno.env.set("SQUARE_LOCATION_ID", "location-1");
  let sentBody = "";
  const result = await refundSquarePayment(
    {
      paymentId: "pay_1",
      idempotencyKey: "refund-key",
      amountPence: 1000,
      reason: "cancelled_with_notice",
    },
    (_url, init) => {
      sentBody = String(init?.body ?? "");
      return Promise.resolve(jsonResponse({
        refund: { id: "ref_1", status: "COMPLETED", amount_money: { amount: 1000, currency: "GBP" } },
      }));
    },
  );
  assertEquals(JSON.parse(sentBody).idempotency_key, "refund-key");
  assertEquals(JSON.parse(sentBody).payment_id, "pay_1");
  assertEquals(result.id, "ref_1");
  assertEquals(result.status, "COMPLETED");
});

Deno.test("repeated Square server errors leave the charge unresolved, not failed", async () => {
  const token = Deno.env.get("SQUARE_ACCESS_TOKEN");
  const location = Deno.env.get("SQUARE_LOCATION_ID");
  Deno.env.set("SQUARE_ACCESS_TOKEN", "test-token");
  Deno.env.set("SQUARE_LOCATION_ID", "LOC");
  try {
    let calls = 0;
    const fetchImpl = (() => {
      calls++;
      return Promise.resolve(jsonResponse({ errors: [{ code: "INTERNAL_SERVER_ERROR" }] }, 503));
    }) as unknown as typeof fetch;
    const charge = await createSquarePayment(
      { sourceId: "cnon:x", idempotencyKey: "k", bookingId: "b" },
      fetchImpl,
    );
    assertEquals(calls, 2);
    assertEquals(charge.status, null);
    const refused = await createSquarePayment(
      { sourceId: "cnon:x", idempotencyKey: "k", bookingId: "b" },
      (() => Promise.resolve(jsonResponse({ errors: [{ code: "CARD_DECLINED" }] }, 402))) as unknown as typeof fetch,
    );
    assertEquals(refused.status, "FAILED");
  } finally {
    if (token === undefined) Deno.env.delete("SQUARE_ACCESS_TOKEN"); else Deno.env.set("SQUARE_ACCESS_TOKEN", token);
    if (location === undefined) Deno.env.delete("SQUARE_LOCATION_ID"); else Deno.env.set("SQUARE_LOCATION_ID", location);
  }
});

Deno.test("only the staging sandbox uses its designated GBP location", async () => {
  const keys = ["SUPABASE_URL", "SQUARE_ENVIRONMENT", "SQUARE_ACCESS_TOKEN", "SQUARE_LOCATION_ID"];
  const saved = keys.map((key) => Deno.env.get(key));
  const staging = "https://btjnxvgkpdbfrrqxvkfj.supabase.co";
  try {
    Deno.env.set("SQUARE_ACCESS_TOKEN", "fake-token");
    Deno.env.set("SQUARE_LOCATION_ID", "configured-location");
    for (const [project, environment, expected] of [
      [staging, "sandbox", "L9A40WJ4F3B3N"],
      [staging, "production", "configured-location"],
      ["https://example.supabase.co", "sandbox", "configured-location"],
      ["https://example.supabase.co", "production", "configured-location"],
    ]) {
      Deno.env.set("SUPABASE_URL", project);
      Deno.env.set("SQUARE_ENVIRONMENT", environment);
      let sent = "";
      await createSquarePayment(
        { sourceId: "cnon:card-nonce-ok", idempotencyKey: "test", bookingId: "test" },
        (_, init) => {
          sent = JSON.parse(String(init?.body)).location_id;
          return Promise.resolve(jsonResponse({}));
        },
      );
      assertEquals(sent, expected);
    }
  } finally {
    keys.forEach((key, i) => {
      const value = saved[i];
      if (value === undefined) Deno.env.delete(key);
      else Deno.env.set(key, value);
    });
  }
});
