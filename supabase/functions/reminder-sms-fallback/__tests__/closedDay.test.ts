// A closed day moves nothing, so its bookings stay live. The SMS safety net
// must not chase a failed day-before reminder for a closed day (it would send
// the customer to a closed salon), but must still chase a confirmation or a
// cancellation notice.
import { assertEquals } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import { booking, inWorld, isoAgo, META_FAILED, notice, world } from "./fakeDatabase.ts";

for (const [key, value] of Object.entries({
  SUPABASE_URL: "http://supabase.test",
  SUPABASE_SERVICE_ROLE_KEY: "test-key",
  WEBHOOK_SECRET: "test-webhook",
  SEND_INTERNAL_SECRET: "test-send",
})) Deno.env.set(key, value);
const { handleSmsFallback } = await import("../handler.ts?closedday");

async function sweep(trigger_type: string, bookingStatus: string, dayIsOpen: boolean | null) {
  const visit = booking({ status: bookingStatus, cancellation_event_id: "event-1" });
  const w = world({
    bookings: [visit],
    notification_log: [notice({
      trigger_type, status: "failed", error_message: META_FAILED, created_at: isoAgo(2),
      cancellation_event_id: trigger_type === "cancelled" ? "event-1" : null,
    })],
    day_settings: dayIsOpen === null ? [] : [{ setting_date: visit.booking_date, is_open: dayIsOpen }],
  });
  const response = await inWorld(w, () => handleSmsFallback(new Request("http://fallback.test", { method: "POST", headers: { Authorization: "Bearer test-webhook" } })));
  assertEquals(response.status, 200);
  return w.sms.length;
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
