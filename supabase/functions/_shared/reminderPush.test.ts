import { assertEquals } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import {
  BOOKING_REMINDER_CATEGORY,
  interpretApnsSend,
  postApnsSend,
  reminderPushBody,
  reminderPushBookingId,
  reminderPushConfirmTarget,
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

Deno.test("reminderPushConfirmTarget offers Confirm only for a single visit", () => {
  const a = "27300000-0000-4000-8000-000000000101";
  const b = "27300000-0000-4000-8000-000000000102";
  const v1 = "27300000-0000-4000-8000-0000000000a1";
  const v2 = "27300000-0000-4000-8000-0000000000a2";
  // One visit, two dogs: the earliest booking confirms the whole visit.
  assertEquals(reminderPushConfirmTarget([
    { id: b, slot: "10:00", visit_id: v1, status: "Booked" },
    { id: a, slot: "09:00", visit_id: v1, status: "Booked" },
  ]), a);
  // A single booking is confirmable even without a visit id.
  assertEquals(reminderPushConfirmTarget([{ id: a, slot: "09:00", visit_id: null, status: "Booked" }]), a);
  // Two visits booked separately for the same day: no Confirm action.
  assertEquals(reminderPushConfirmTarget([
    { id: a, slot: "09:00", visit_id: v1, status: "Booked" },
    { id: b, slot: "10:00", visit_id: v2, status: "Booked" },
  ]), null);
  // Several bookings with an unknown visit cannot be proven to be one visit.
  assertEquals(reminderPushConfirmTarget([
    { id: a, slot: "09:00", visit_id: null, status: "Booked" },
    { id: b, slot: "10:00", visit_id: null, status: "Booked" },
  ]), null);
  assertEquals(reminderPushConfirmTarget([]), null);
});

Deno.test("reminderPushConfirmTarget skips bookings the confirm would refuse", () => {
  const a = "27300000-0000-4000-8000-000000000101";
  const b = "27300000-0000-4000-8000-000000000102";
  const v1 = "27300000-0000-4000-8000-0000000000a1";
  // The earliest dog has Arrived: the Booked sibling carries the action.
  assertEquals(reminderPushConfirmTarget([
    { id: a, slot: "09:00", visit_id: v1, status: "Arrived" },
    { id: b, slot: "10:00", visit_id: v1, status: "Booked" },
  ]), b);
  // An already Reconfirmed booking is still a valid target.
  assertEquals(reminderPushConfirmTarget([
    { id: a, slot: "09:00", visit_id: v1, status: "Reconfirmed" },
  ]), a);
  // Nothing left to confirm: no action.
  assertEquals(reminderPushConfirmTarget([
    { id: a, slot: "09:00", visit_id: v1, status: "Arrived" },
    { id: b, slot: "10:00", visit_id: v1, status: "Completed" },
  ]), null);
  assertEquals(reminderPushConfirmTarget([{ id: a, slot: "09:00", visit_id: null, status: null }]), null);
});

Deno.test("postApnsSend without a booking id sends a plain reminder with no Confirm category", async () => {
  const captured: { body: Record<string, unknown> | null } = { body: null };
  const fetchImpl: typeof fetch = (_input, init) => {
    captured.body = JSON.parse(String(init?.body));
    return Promise.resolve(new Response(JSON.stringify({ sent: 1, apns_id: "apple-2" }), { status: 200 }));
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
    bookingId: null,
  }, fetchImpl);
  assertEquals(result.sent, true);
  assertEquals("category" in (captured.body ?? {}), false);
  assertEquals("booking_id" in (captured.body ?? {}), false);
  assertEquals(captured.body?.body, "See you tomorrow");
});
