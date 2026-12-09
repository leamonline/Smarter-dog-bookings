// Greeting-name rule shared by every notify-* function and the staff UI.
// Run locally:  deno test --node-modules-dir=none supabase/functions/_shared/customerName.test.ts

import { assertEquals } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import {
  GREETING_FALLBACK,
  greetingName,
  isPlaceholderName,
  realFirstName,
} from "./customerName.ts";

Deno.test("the Join the Pack placeholder is never a first name", () => {
  // create_pending_customer seeds name "New member"; splitting it on a space
  // is how "Hi New, you're officially part of the pack!" went out.
  for (const name of ["New member", "new member", "  New   member ", "NEW MEMBER", "New member Pending 7791105686"]) {
    assertEquals(isPlaceholderName(name), true, name);
    assertEquals(realFirstName(name), "", name);
    assertEquals(greetingName(name), "there", name);
  }
});

Deno.test("empty, missing and letterless names fall back to 'there'", () => {
  for (const name of [null, undefined, "", "   ", "07791105686", "+44 7791 105686", "--"]) {
    assertEquals(isPlaceholderName(name), true, String(name));
    assertEquals(greetingName(name), GREETING_FALLBACK, String(name));
  }
});

Deno.test("a real name greets by its first word", () => {
  assertEquals(greetingName("Victoria"), "Victoria");
  assertEquals(greetingName("  Mary Ann "), "Mary");
  assertEquals(greetingName("Zoë"), "Zoë");
  assertEquals(greetingName("Siobhán"), "Siobhán");
  assertEquals(realFirstName("Andy"), "Andy");
  assertEquals(isPlaceholderName("Andy"), false);
});

Deno.test("names that merely contain 'New' are real", () => {
  // Only the exact placeholder is refused; real people keep their names.
  assertEquals(greetingName("Newton"), "Newton");
  assertEquals(greetingName("New"), "New");
  assertEquals(greetingName("New Membership"), "New");
});
