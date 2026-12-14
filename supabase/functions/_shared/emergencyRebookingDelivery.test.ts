import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import {
  emergencyStatusAction,
  isValidEmergencyAttempt,
  isValidEmergencySmsAttempt,
  redactInvitationLinks,
} from "./emergencyRebookingDelivery.ts";

const attempt = {
  closureId: "29000000-0000-4000-8000-000000000001",
  attemptId: "29000000-0000-4000-8000-000000000002",
  invitationId: "29000000-0000-4000-8000-000000000003",
};
const token = "synthetic_token_0123456789abcdefghijklmnopq";
const whatsapp = {
  mode: "template", template_name: "emergency_rebooking_invite_v1", language: "en_GB",
  emergency_attempt: attempt, button_url_param: token,
};
const sms = {
  mode: "template", template_name: "emergency_rebooking_invite_sms", emergency_attempt: attempt,
  text: `Smarter Dog: choose here: https://smarterdog.co.uk/book/rebook/${token}`,
};

Deno.test("ordinary sends are untouched by the emergency gate", () => {
  assertEquals(isValidEmergencyAttempt({ mode: "template", template_name: "booking_changed_v1", language: "en" }, false), true);
  assertEquals(isValidEmergencySmsAttempt({ mode: "manual", text: "hello" }, false), true);
});

Deno.test("an invitation can only be sent by an internal caller with the exact template and a real token", () => {
  assertEquals(isValidEmergencyAttempt(whatsapp, true), true);
  assertEquals(isValidEmergencyAttempt(whatsapp, false), false);
  assertEquals(isValidEmergencyAttempt({ ...whatsapp, language: "en" }, true), false);
  assertEquals(isValidEmergencyAttempt({ ...whatsapp, button_url_param: "short" }, true), false);
  assertEquals(isValidEmergencyAttempt({ ...whatsapp, emergency_attempt: { ...attempt, attemptId: "x" } }, true), false);
  // A button parameter, or the template itself, without an attempt is refused.
  const { emergency_attempt: _a, ...noAttempt } = whatsapp;
  assertEquals(isValidEmergencyAttempt(noAttempt, true), false);
  assertEquals(isValidEmergencyAttempt({ mode: "template", template_name: "booking_changed_v1", language: "en", button_url_param: token }, true), false);
});

Deno.test("an invitation SMS is internal-only and carries exactly one link", () => {
  assertEquals(isValidEmergencySmsAttempt(sms, true), true);
  assertEquals(isValidEmergencySmsAttempt(sms, false), false);
  assertEquals(isValidEmergencySmsAttempt({ ...sms, text: "no link" }, true), false);
  assertEquals(isValidEmergencySmsAttempt({ ...sms, text: `${sms.text} ${sms.text}` }, true), false);
  const { emergency_attempt: _a, ...noAttempt } = sms;
  assertEquals(isValidEmergencySmsAttempt(noAttempt, true), false);
});

Deno.test("the stored copy of an invitation never holds the token", () => {
  const stored = redactInvitationLinks(sms.text);
  assertEquals(stored, "Smarter Dog: choose here: https://smarterdog.co.uk/book/rebook/[link]");
  assertEquals(stored.includes(token), false);
});

Deno.test("emergencyStatusAction: any failed status before delivery falls back, whatever the code", () => {
  // The code is deliberately not an argument: 131026, a paused template
  // (132015), a rate limit (130429) and an unknown code all mean the same.
  assertEquals(emergencyStatusAction("failed", null), "whatsapp_undelivered");
  assertEquals(emergencyStatusAction("failed", { status: "sent" }), "whatsapp_undelivered");
  assertEquals(emergencyStatusAction("failed", { status: "failed" }), "whatsapp_undelivered");
});

Deno.test("emergencyStatusAction: a failure after delivery or reading is ignored", () => {
  assertEquals(emergencyStatusAction("failed", { status: "delivered" }), null);
  assertEquals(emergencyStatusAction("failed", { status: "read" }), null);
  assertEquals(emergencyStatusAction("failed", { status: "sent", delivered_at: "2026-12-14T10:00:00Z" }), null);
  assertEquals(emergencyStatusAction("failed", { status: "sent", read_at: "2026-12-14T10:00:00Z" }), null);
});

Deno.test("emergencyStatusAction: delivered and read record delivery; other statuses do nothing", () => {
  assertEquals(emergencyStatusAction("delivered", null), "whatsapp_delivered");
  assertEquals(emergencyStatusAction("read", { status: "delivered" }), "whatsapp_delivered");
  assertEquals(emergencyStatusAction("sent", null), null);
  assertEquals(emergencyStatusAction(undefined, null), null);
});
