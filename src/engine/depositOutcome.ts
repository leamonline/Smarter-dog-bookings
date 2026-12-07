// What happens to a £10 app deposit when a booking ends.
//
// This is the same rule as smarter_dog_private.square_deposit_outcome in
// migration 20261208100000. The database is what cancel, reschedule and
// no-show actually run. This copy exists so the rule can be read and tested
// without Postgres. Change one, change the other.
//
// A no-show keeps the £10. A reschedule keeps the payment and carries it onto
// the replacement. Every other cancellation refunds it. The salon's notice
// window no longer decides the money: since the owner's 24 November 2026
// decision (ADR 015) a customer who cancels on the appointment's own day is
// recorded as a no-show, and an earlier-day cancellation has no penalty.

/** £10, in pence. DEFAULT_DEPOSIT_AMOUNT and DEPOSIT_PER_DOG_PENCE. */
export const SQUARE_DEPOSIT_PENCE = 1000;

export type SquareDepositOutcome = "refund_due" | "forfeited" | "carry_pending";

export interface SquareDepositOutcomeInput {
  status: string;
  cancellationCause?: string | null;
  /** London wall-clock date, YYYY-MM-DD, as bookings.booking_date is stored. */
  bookingDate: string;
  /** London wall-clock slot, HH:MM. */
  slot: string;
  /** When the cancellation or no-show was recorded. */
  decidedAt: Date;
}

/**
 * The deposit outcome for this booking change, or null when the change does
 * not decide the money (the booking is still going ahead).
 */
export function squareDepositOutcome(
  input: SquareDepositOutcomeInput,
): SquareDepositOutcome | null {
  if (input.status === "No-show") return "forfeited";
  if (input.status !== "Cancelled") return null;

  if ((input.cancellationCause ?? null) === "reschedule") return "carry_pending";
  // Every other cancellation is refunded. A customer who cancels on the
  // appointment's own day is recorded as No-show before this runs (ADR 015).
  return "refund_due";
}
