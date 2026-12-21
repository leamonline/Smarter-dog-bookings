// The shared email sender talks to Resend. These tests pin the request Resend
// receives and how each kind of answer maps to an outcome, because callers and
// notification_log rely on that contract: 2xx accepted, 4xx rejected with the
// provider's reason, 5xx or a network failure unknown (the email may have gone).
import { assert, assertEquals, assertStringIncludes } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import { PORTAL_BUTTON_LABEL } from "./emailHtml.ts";

Deno.env.set("RESEND_API_KEY", "re_test");
Deno.env.set("EMAIL_FROM", "salon@example.test");
const { RESEND_ENDPOINT, sendEmailDetailed } = await import("./email.ts?unit");

interface Call { url: string; method: string; headers: Headers; body: Record<string, unknown> }

async function send(
  answer: Response | Error,
  options?: { portalButton?: boolean },
) {
  const calls: Call[] = [];
  const oldFetch = globalThis.fetch;
  globalThis.fetch = async (input, init) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    calls.push({
      url,
      method: init?.method ?? "GET",
      headers: new Headers(init?.headers),
      body: JSON.parse(String(init?.body ?? "{}")),
    });
    if (answer instanceof Error) throw answer;
    return answer;
  };
  try {
    const result = await sendEmailDetailed(
      "customer@example.test",
      "Booking confirmed",
      "Hi Synthetic, Bella is booked in.",
      options,
    );
    return { result, calls };
  } finally {
    globalThis.fetch = oldFetch;
  }
}

Deno.test("an accepted email posts the text and branded HTML to Resend", async () => {
  const { result, calls } = await send(Response.json({ id: "email-1" }, { status: 200 }));
  assertEquals(result, { ok: true, status: 200, errorMessage: null, outcome: "accepted" });
  assertEquals(calls.length, 1);
  const [call] = calls;
  assertEquals(call.url, RESEND_ENDPOINT);
  assertEquals(new URL(call.url).hostname, "api.resend.com");
  assertEquals(call.method, "POST");
  assertEquals(call.headers.get("Authorization"), "Bearer re_test");
  assertEquals(call.body.from, "Smarter Dog Grooming <salon@example.test>");
  assertEquals(call.body.to, ["customer@example.test"]);
  assertEquals(call.body.subject, "Booking confirmed");
  assertEquals(call.body.text, "Hi Synthetic, Bella is booked in.");
  assertStringIncludes(String(call.body.html), "Bella is booked in.");
  assertStringIncludes(String(call.body.html), PORTAL_BUTTON_LABEL, "customer emails carry the portal button");
});

Deno.test("a staff email leaves out the portal button", async () => {
  const { calls } = await send(Response.json({ id: "email-2" }), { portalButton: false });
  assert(!String(calls[0].body.html).includes(PORTAL_BUTTON_LABEL));
});

Deno.test("a 4xx is a rejection that records Resend's reason", async () => {
  const { result } = await send(Response.json(
    { name: "validation_error", statusCode: 422, message: "Invalid `to` field." },
    { status: 422 },
  ));
  assertEquals(result.ok, false);
  assertEquals(result.status, 422);
  assertEquals(result.outcome, "rejected");
  assertEquals(result.errorMessage, "Resend HTTP 422: Invalid `to` field.");
});

Deno.test("a 4xx without a JSON body still records the status", async () => {
  const { result } = await send(new Response("Forbidden", { status: 403 }));
  assertEquals(result.outcome, "rejected");
  assertEquals(result.errorMessage, "Resend HTTP 403");
});

Deno.test("a 5xx is unknown, because the email may have gone", async () => {
  const { result } = await send(Response.json({ message: "Internal error" }, { status: 503 }));
  assertEquals(result.ok, false);
  assertEquals(result.outcome, "unknown");
  assertStringIncludes(String(result.errorMessage), "Resend HTTP 503");
});

Deno.test("a network failure is unknown and keeps its reason", async () => {
  const { result } = await send(new TypeError("connection reset"));
  assertEquals(result.ok, false);
  assertEquals(result.status, 0);
  assertEquals(result.outcome, "unknown");
  assertEquals(result.errorMessage, "connection reset");
});

Deno.test("without RESEND_API_KEY and EMAIL_FROM nothing is sent", async () => {
  const savedKey = Deno.env.get("RESEND_API_KEY");
  const savedFrom = Deno.env.get("EMAIL_FROM");
  Deno.env.delete("RESEND_API_KEY");
  Deno.env.delete("EMAIL_FROM");
  let unconfigured: typeof import("./email.ts");
  try {
    unconfigured = await import("./email.ts?unconfigured");
  } finally {
    if (savedKey !== undefined) Deno.env.set("RESEND_API_KEY", savedKey);
    if (savedFrom !== undefined) Deno.env.set("EMAIL_FROM", savedFrom);
  }
  let fetched = false;
  const oldFetch = globalThis.fetch;
  globalThis.fetch = () => {
    fetched = true;
    return Promise.resolve(new Response(null, { status: 200 }));
  };
  try {
    const result = await unconfigured.sendEmailDetailed("customer@example.test", "Subject", "Text");
    assertEquals(result.ok, false);
    assertEquals(result.outcome, "not_configured");
    assertStringIncludes(String(result.errorMessage), "RESEND_API_KEY");
    assertEquals(fetched, false);
  } finally {
    globalThis.fetch = oldFetch;
  }
});
