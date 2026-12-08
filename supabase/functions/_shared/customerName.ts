// ============================================================
// supabase/functions/_shared/customerName.ts
//
// The one rule for "what do we call this customer in a greeting".
//
// A Join the Pack signup starts life as a placeholder humans row
// (create_pending_customer: name "New member", surname "Pending 07…") so the
// NOT NULL / unique(name, surname) constraints hold before the customer has
// typed anything. submit_customer_signup replaces it with the real name —
// except when the typed name matches a customer already on the books, where it
// deliberately KEEPS the placeholder and sets claims_human_id so staff link the
// two records instead. Splitting "New member" on a space gave every message
// "Hi New, …" (December 2026: the Welcome to the Pack template went out that
// way).
//
// So: greet by first name only when we hold a real one, and say "Hi there"
// otherwise. Used by every notify-* function and by the staff/customer UI
// (imported from src/, like channelPolicy.ts), so the rule lives in one place.
// Approved WhatsApp templates keep their fixed {{1}} slot — we pass "there"
// into it, which reads "Hi there, …".
// ============================================================

/** What goes after "Hi" when we have no real first name. */
export const GREETING_FALLBACK = "there";

/** The placeholder first name create_pending_customer seeds. */
const PLACEHOLDER_FIRST_NAME = "new member";

/**
 * True when `name` (the humans.name column, or a full "name surname" string)
 * is not a real name: empty, the signup placeholder, or something with no
 * letters at all (a phone number pasted into the name box, stray punctuation).
 */
export function isPlaceholderName(name: string | null | undefined): boolean {
  const v = String(name ?? "").replace(/\s+/g, " ").trim();
  if (v === "") return true;
  const lower = v.toLowerCase();
  // The first-name column alone ("New member"), or a full name built from the
  // placeholder pair ("New member Pending 07…").
  if (lower === PLACEHOLDER_FIRST_NAME || lower.startsWith(`${PLACEHOLDER_FIRST_NAME} pending`)) {
    return true;
  }
  return !/\p{L}/u.test(v);
}

/**
 * The customer's first name for a greeting, or "" when we don't hold a real
 * one. Takes the first word of humans.name, as every sender always has.
 */
export function realFirstName(name: string | null | undefined): string {
  if (isPlaceholderName(name)) return "";
  const first = String(name).trim().split(/\s+/)[0] ?? "";
  return /\p{L}/u.test(first) ? first : "";
}

/** What follows "Hi": the real first name, or "there". */
export function greetingName(name: string | null | undefined): string {
  return realFirstName(name) || GREETING_FALLBACK;
}
