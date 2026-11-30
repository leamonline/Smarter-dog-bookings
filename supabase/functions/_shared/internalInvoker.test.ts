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
