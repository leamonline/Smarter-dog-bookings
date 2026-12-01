import { assertEquals } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import {
  BOOKING_REMINDER_CATEGORY,
  interpretApnsSend,
  postApnsSend,
  reminderPushBody,
  reminderPushBookingId,
} from "./reminderPush.ts";

Deno.test("interpretApnsSend treats a delivered push as final", () => {
  assertEquals(interpretApnsSend({ networkError: false, body: { sent: 1, apns_id: "apple-1", fallback: false, outcome_unknown: false } }), {
    sent: true,
    providerId: "apple-1",
    outcomeUnknown: false,
    fallback: false,
  });
});

Deno.test("interpretApnsSend falls back only when the sender says the push never left", () => {
  assertEquals(interpretApnsSend({ networkError: false, body: { sent: 0, fallback: true, outcome_unknown: false } }), {
    sent: false,
    providerId: null,
    outcomeUnknown: false,
    fallback: true,
  });
});

Deno.test("interpretApnsSend falls back when the token list was refused before Apple", () => {
  assertEquals(
    interpretApnsSend({ networkError: false, body: { error: "invalid_tokens" } }).fallback,
    true,
  );
  assertEquals(
    interpretApnsSend({ networkError: false, body: { error: "invalid_body" } }).outcomeUnknown,
    false,
  );
});

Deno.test("interpretApnsSend does not double-send when the outcome is unknown or the reply is unreadable", () => {
  assertEquals(interpretApnsSend({ networkError: false, body: { sent: 0, outcome_unknown: true, fallback: true } }).fallback, false);
  assertEquals(interpretApnsSend({ networkError: true, body: null }).outcomeUnknown, true);
  assertEquals(interpretApnsSend({ networkError: false, body: null }).fallback, false);
  assertEquals(interpretApnsSend({ networkError: false, body: { error: "nope" } }).fallback, false);
});

Deno.test("reminderPushBody uses an explicit body, then the reminder text, then template params", () => {
  assertEquals(reminderPushBody({ explicit: "  Hello  ", message: "ignored", whatsappParams: ["A", "B", "C"] }), "Hello");
  assertEquals(reminderPushBody({ message: "See you tomorrow" }), "See you tomorrow");
  assertEquals(
    reminderPushBody({ whatsappParams: ["Sam", "Pip", "Tue 9:00"] }),
    "Hi Sam, a reminder that Pip is booked in at Tue 9:00. See you at Smarter Dog Grooming.",
  );
  assertEquals(reminderPushBody({ whatsappParams: ["Sam"] }), null);
  assertEquals(reminderPushBody({}), null);
});

Deno.test("reminderPushBookingId picks the earliest slot, then the id", () => {
  const later = "27300000-0000-4000-8000-000000000202";
  const earlier = "27300000-0000-4000-8000-000000000201";
  const tieLow = "27300000-0000-4000-8000-000000000101";
  const tieHigh = "27300000-0000-4000-8000-000000000102";
  assertEquals(reminderPushBookingId([
    { id: later, slot: "11:00" },
    { id: earlier, slot: "09:00" },
  ]), earlier);
  assertEquals(reminderPushBookingId([
    { id: tieHigh, slot: "09:00" },
    { id: tieLow, slot: "09:00" },
  ]), tieLow);
  assertEquals(reminderPushBookingId([{ id: "not-a-uuid", slot: "08:30" }]), null);
  assertEquals(reminderPushBookingId([]), null);
});

Deno.test("postApnsSend puts the reminder category and booking id on the request", async () => {
  const bookingId = "27300000-0000-4000-8000-000000000101";
  const captured: { body: Record<string, unknown> | null } = { body: null };
  const fetchImpl: typeof fetch = (_input, init) => {
    captured.body = JSON.parse(String(init?.body));
    return Promise.resolve(new Response(JSON.stringify({ sent: 1, apns_id: "apple-1" }), { status: 200 }));
  };
  const result = await postApnsSend({
    supabaseUrl: "http://localhost:54321",
    serviceRoleKey: "service",
    internalSecret: "secret",
    tokens: [{
      id: "token-1",
      apns_token: "ab".repeat(32),
      environment: "sandbox",
      bundle_id: "uk.co.smarterdog.app",
    }],
    body: "See you tomorrow",
    collapseId: "reminder-human-date",
    bookingId,
  }, fetchImpl);
  assertEquals(result.sent, true);
  assertEquals(captured.body?.category, BOOKING_REMINDER_CATEGORY);
  assertEquals(captured.body?.booking_id, bookingId);
  assertEquals(captured.body?.title, "Smarter Dog Grooming");
  assertEquals(captured.body?.body, "See you tomorrow");
});
