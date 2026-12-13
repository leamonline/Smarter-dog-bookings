// A closed day moves nothing, so its bookings stay live. The SMS safety net
// must not chase a failed day-before reminder for a closed day (it would send
// the customer to a closed salon), but must still chase a confirmation or a
// cancellation notice.
import { assertEquals } from "https://deno.land/std@0.168.0/testing/asserts.ts";

for (const [key, value] of Object.entries({
  SUPABASE_URL: "http://supabase.test",
  SUPABASE_SERVICE_ROLE_KEY: "test-key",
  WEBHOOK_SECRET: "test-webhook",
  SEND_INTERNAL_SECRET: "test-send",
})) Deno.env.set(key, value);
const { handleSmsFallback } = await import("../handler.ts?closedday");

const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString();

const CUSTOMER = {
  id: "human-1", name: "Synthetic", phone: "+447700900777", email: null,
  whatsapp: true, sms: true, whatsapp_opted_out: false, sms_opted_out: false, email_opted_out: false,
};

function row(trigger_type: string, status: string) {
  return {
    id: `log-${trigger_type}`,
    booking_id: "booking-1", cancellation_event_id: "event-1",
    human_id: "human-1",
    message_text: "Hi Synthetic, a message about Bella.",
    provider_message_id: null,
    status,
    trigger_type,
    created_at: twoHoursAgo,
  };
}

async function sweep(trigger_type: string, bookingStatus: string, dayIsOpen: boolean | null) {
  const smsSends: unknown[] = [];
  const oldFetch = globalThis.fetch;
  globalThis.fetch = async (input, init) => {
    const url = new URL(typeof input === "string" ? input : input instanceof URL ? input.href : input.url);
    const method = init?.method ?? "GET";
    const reply = (value: unknown, status = 200) => Response.json(value, { status });
    if (url.pathname === "/rest/v1/notification_log") {
      if (method === "GET") {
        return reply(url.searchParams.get("trigger_type")?.endsWith("_sms_fallback") ? [] : [row(trigger_type, "failed")]);
      }
      if (method === "POST") return reply([{ id: "claim-0" }], 201);
      return new Response(null, { status: 204 });
    }
    if (url.pathname === "/rest/v1/bookings") {
      return reply([{ id: "booking-1", status: bookingStatus, cancellation_event_id: "event-1", booking_date: "2026-11-30" }]);
    }
    if (url.pathname === "/rest/v1/day_settings") {
      return reply(dayIsOpen === null ? [] : [{ is_open: dayIsOpen }]);
    }
    if (url.pathname === "/rest/v1/humans") return reply([CUSTOMER]);
    if (url.pathname.endsWith("/functions/v1/sms-send")) {
      smsSends.push(init?.body);
      return reply({ ok: true, twilio_sid: "SM-fallback" });
    }
    return reply([]);
  };
  try {
    const response = await handleSmsFallback(
      new Request("http://fallback.test", { method: "POST", headers: { Authorization: "Bearer test-webhook" } }),
    );
    assertEquals(response.status, 200);
    return smsSends.length;
  } finally {
    globalThis.fetch = oldFetch;
  }
}

Deno.test("a failed reminder for a closed day is not texted", async () => {
  assertEquals(await sweep("reminder", "Booked", false), 0);
});

Deno.test("a failed reminder for an open day is still texted", async () => {
  assertEquals(await sweep("reminder", "Booked", true), 1);
});

Deno.test("a day with no day_settings row is not closed, so the reminder is still texted", async () => {
  assertEquals(await sweep("reminder", "Booked", null), 1);
});

Deno.test("a cancellation notice is still texted on a closed day", async () => {
  assertEquals(await sweep("cancelled", "Cancelled", false), 1);
});

Deno.test("a booking confirmation is still texted on a closed day", async () => {
  assertEquals(await sweep("confirmed", "Booked", false), 1);
});
