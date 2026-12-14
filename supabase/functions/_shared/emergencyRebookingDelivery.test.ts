import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import {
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
