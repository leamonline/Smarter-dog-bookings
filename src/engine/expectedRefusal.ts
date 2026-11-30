// Which database errors are the system working as designed?
//
// A booking gate or cancellation rule that says "no" is an ordinary outcome:
// the person is shown specific copy and carries on. Reporting it to Sentry as
// an error buries real faults (outages, RLS mistakes, bad payloads) under
// noise. This module is the single place that decides which errors are
// refusals, so logging sites stop growing their own partial lists.
//
// Deliberately conservative: anything not positively recognised stays an
// error. A refusal wrongly reported is noise; a fault wrongly hidden is an
// outage nobody sees.
import { mapDenialReason } from "./denials";
import { isCapacityRejection } from "./capacity";

export interface RefusalCandidate {
  code?: string | null;
  message?: string | null;
  /** PostgREST passes a raised DETAIL through here (gate reason codes). */
  details?: string | null;
}

// Application error codes the customer and staff screens already turn into
// specific copy (see BookingCard and BookingWizard). SDR03/SDR04 are left out
// on purpose: a stale or unknown reschedule request is not yet handled with
// its own copy, so it should still be visible.
const REFUSAL_SQLSTATES: ReadonlySet<string> = new Set([
  "SDC01", // online cancellation switched off
  "SDC02", // inside the change deadline
  "SDC03", // booking_not_cancellable / appointment_already_started
  "SDC04", // reschedule must keep the same dogs
  "SDR01", // change needs staff approval
  "SDR02", // a change request is already waiting
  "SDR05", // online moving switched off
]);

// Named exceptions raised with errcode SDC03. Matched by message too because
// a wrapped client can lose the code.
const REFUSAL_MESSAGES: ReadonlySet<string> = new Set([
  "booking_not_cancellable",
  "appointment_already_started",
]);

// Unique indexes whose violation means "this dog already holds this slot".
// SQLSTATE 23505 alone is NOT enough: any unique violation shares it, and an
// unexpected one (a duplicate row from a bug or a retry loop) must stay
// visible. PostgREST names the index in the message.
const DUPLICATE_SLOT_CONSTRAINTS: readonly string[] = [
  "bookings_no_duplicate_dog_per_slot",
  "bookings_one_active_per_dog_slot",
];

function isDuplicateSlotViolation(code: string, text: string): boolean {
  return (
    code === "23505" &&
    DUPLICATE_SLOT_CONSTRAINTS.some((name) => text.includes(`"${name}"`))
  );
}

export function isExpectedRefusal(
  err: RefusalCandidate | null | undefined,
): boolean {
  if (!err) return false;
  const code = err.code ?? "";
  const message = (err.message ?? "").trim();

  if (REFUSAL_SQLSTATES.has(code)) return true;
  if (REFUSAL_MESSAGES.has(message)) return true;
  // Same dog, same slot: only the named unique indexes doing their job.
  if (isDuplicateSlotViolation(code, `${message} ${err.details ?? ""}`)) return true;
  // The browser engine's own wording for a capacity rule.
  if (isCapacityRejection(message)) return true;
  // A booking gate (calendar, capacity, pregnancy) raises P0001. Only a
  // refusal we can name counts: a bare P0001 that maps to "unknown" is not
  // classified, so it keeps reporting.
  if (code === "P0001") {
    return mapDenialReason(message, err.details ?? null) !== "unknown";
  }
  return false;
}
