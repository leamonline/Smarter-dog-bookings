import { assert, assertEquals } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import { createInternalInvoker } from "./internalInvoker.ts";

Deno.test("internal invoker preserves the request and fail-closed response contract", async () => {
  const invoke = createInternalInvoker({
    supabaseUrl: "https://example.invalid",
    serviceRoleKey: "test-key",
    internalSecret: "test-secret",
  });
  const originalFetch = globalThis.fetch;
  try {
    globalThis.fetch = async (input, init) => {
      assertEquals(input, "https://example.invalid/functions/v1/sms-send");
      assertEquals(init?.method, "POST");
      assertEquals(init?.headers, {
        "Content-Type": "application/json",
        "x-internal-secret": "test-secret",
        Authorization: "Bearer test-key",
      });
      assertEquals(init?.body, '{"text":"hello"}');
      assert(init?.signal instanceof AbortSignal);
      return Response.json({ ok: true }, { status: 201 });
    };
    assertEquals(await invoke("sms-send", { text: "hello" }), {
      ok: true,
      status: 201,
      body: { ok: true },
    });

    globalThis.fetch = async () => new Response("Bad gateway", { status: 502 });
    assertEquals(await invoke("sms-send", {}), { ok: false, status: 502, body: {} });

    const connectionError = new TypeError("connection failed");
    globalThis.fetch = async () => { throw connectionError; };
    assertEquals(await invoke("sms-send", {}), {
      ok: false,
      status: 599,
      body: {
        error: "network_error",
        outcome: "unknown",
        detail: "connection failed",
      },
    });
  } finally {
    globalThis.fetch = originalFetch;
  }
});

Deno.test("internal invoker forwards only a valid UUID request id", async () => {
  const invoke = createInternalInvoker({
    supabaseUrl: "https://example.invalid",
    serviceRoleKey: "test-key",
    internalSecret: "test-secret",
  });
  const originalFetch = globalThis.fetch;
  const seen: Array<Record<string, string>> = [];
  try {
    globalThis.fetch = async (_input, init) => {
      seen.push(init?.headers as Record<string, string>);
      return Response.json({ ok: true });
    };
    const id = "123E4567-E89B-42D3-A456-426614174000";
    await invoke("sms-send", {}, { requestId: id });
    await invoke("sms-send", {}, { requestId: "x\nforged: header" });
    await invoke("sms-send", {});
    assertEquals(seen[0]["x-request-id"], id.toLowerCase());
    assertEquals("x-request-id" in seen[1], false);
    assertEquals("x-request-id" in seen[2], false);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
