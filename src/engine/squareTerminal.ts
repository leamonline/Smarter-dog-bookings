// Staff card payment on the counter Square Terminal — the website's half
// (Dec 2026, sandbox first). Mirrors ios/SmarterDog/StaffTerminal.swift.
//
// When the Terminal is switched on, "Card £47" sends £47 to the Terminal via
// the `square-terminal` Edge Function instead of writing the booking from the
// browser. The server settles the booking (Paid in Full, card, the figure
// Square took, Ready -> Completed) in ONE write once Square says the card went
// through for exactly the requested amount. A discrepancy or additional
// receipt stays on hold for staff review, whichever callback arrives
// first. The browser only shows the wait and reads the result; Realtime then
// moves the card to Collected.
//
// Pure: no React, no Supabase, so every state is unit-tested.
import { money } from "./dayStack";

export type TerminalPhase =
  /** On the Terminal, waiting for the card. Cancel is offered. */
  | { kind: "waiting" }
  /** Asked Square to take it off the Terminal; waiting for it to confirm. */
  | { kind: "cancelling" }
  /** Square took the money and the booking is paid. */
  | { kind: "paid" }
  /** Square took the money, but the booking had already been paid another way. */
  | { kind: "paidTwice" }
  | { kind: "amountMismatch" }
  | { kind: "reviewRequired" }
  /** Timed out, or no answer for ten minutes; may still complete. Staff check the Terminal and confirm. */
  | { kind: "timedOut"; holdExpiresAt: string | null; expired: boolean }
  /** Not taken (cancelled, declined or refused). The pay buttons return. */
  | { kind: "notTaken"; reason: string }
  /** We could not find out. Staff check the Terminal and press "Check again". */
  | { kind: "unknown" };

/** One card payment sent to the Terminal, as the page shows it. */
export interface TerminalAttempt {
  checkoutId: string | null;
  bookingId: string;
  /** What was sent, in pounds. */
  amount: number;
  phase: TerminalPhase;
  /** What Square took, in pounds, once paid. */
  taken: number | null;
}

/** What one call to `square-terminal` answered. */
export type TerminalReply =
  /** The attempt as the server now records it. */
  | {
      kind: "attempt";
      checkoutId: string;
      status: string;
      outcome: string | null;
      amountPence: number | null;
      takenPence: number | null;
      cancelReason?: string | null;
      expired?: boolean;
      holdExpiresAt?: string | null;
    }
  /** Another screen (or this page before a reload) already sent this booking. */
  | { kind: "inProgress" }
  | { kind: "reviewRequired" }
  /** Refused before anything reached the Terminal (switched off, not ready, already paid…). */
  | { kind: "refused"; message: string }
  /** Offline, timed out or the server failed: the Terminal may or may not have it. */
  | { kind: "unknown" };

type AttemptReply = Extract<TerminalReply, { kind: "attempt" }>;

/** What the server holds for one booking, when this page does not know. */
export type TerminalLookup =
  | { kind: "found"; reply: AttemptReply }
  /** No record yet. A lost request may still be in flight. */
  | { kind: "none" }
  | { kind: "unknown" };

/** How often the page asks while the card is on the Terminal, in ms. */
export const TERMINAL_POLL_MS = 2000;
/** Square times a Terminal checkout out after five minutes; stop asking a little after. */
export const TERMINAL_MAX_POLLS = 160;

export function newTerminalAttempt(bookingId: string, amount: number): TerminalAttempt {
  return { checkoutId: null, bookingId, amount, phase: { kind: "waiting" }, taken: null };
}

export function isTerminalAttemptOpen(attempt: TerminalAttempt | null | undefined): boolean {
  if (!attempt) return false;
  const { kind } = attempt.phase;
  return kind === "waiting" || kind === "cancelling" || kind === "timedOut" || kind === "unknown";
}

/** Whether the page should keep asking Square about this attempt. */
export function shouldPollTerminal(attempt: TerminalAttempt | null | undefined): boolean {
  if (!attempt?.checkoutId) return false;
  return attempt.phase.kind === "waiting" || attempt.phase.kind === "cancelling";
}

/** Whether staff can now confirm they checked the Terminal (ten minutes after it was sent). */
export function canConfirmTerminalChecked(
  phase: Extract<TerminalPhase, { kind: "timedOut" }>,
  nowMs: number = Date.now(),
): boolean {
  if (phase.expired || !phase.holdExpiresAt) return true;
  const expiresAt = Date.parse(phase.holdExpiresAt);
  return !Number.isFinite(expiresAt) || nowMs >= expiresAt;
}

function isPastHold(holdExpiresAt: string | null | undefined, nowMs: number): boolean {
  if (!holdExpiresAt) return false;
  const expiresAt = Date.parse(holdExpiresAt);
  return Number.isFinite(expiresAt) && nowMs >= expiresAt;
}

/** The one line on the card while this attempt is on screen. */
export function terminalHeadline(attempt: TerminalAttempt): string {
  const phase = attempt.phase;
  switch (phase.kind) {
    case "waiting":
      return `Waiting for card on the Terminal… ${money(attempt.amount)}`;
    case "cancelling":
      return "Taking it off the Terminal…";
    case "paid":
      return `Paid ${money(attempt.taken ?? attempt.amount)} by card on the Terminal`;
    case "paidTwice":
      return `The Terminal took ${money(attempt.taken ?? attempt.amount)}, but this booking was already paid. Check both receipts in Needs Attention.`;
    case "amountMismatch":
      return `Requested ${money(attempt.amount)} · Card taken ${money(attempt.taken!)}. Review before checkout.`;
    case "reviewRequired":
      return "Check the recorded payment in Booking Detail before proceeding.";
    case "timedOut":
      return phase.expired
        ? "We still don't know if the card went through. Check the Terminal."
        : "The Terminal timed out — the payment may still go through.";
    case "notTaken":
      return phase.reason;
    case "unknown":
      return "We can't tell whether the Terminal took the card. Check the Terminal, then check again.";
  }
}

/**
 * What a card in the stack says about its payment while it is not open, or null
 * when there is nothing to say. `check` marks the ones staff must act on.
 */
export function terminalStripNote(
  attempt: TerminalAttempt | null | undefined,
): { text: string; check: boolean } | null {
  switch (attempt?.phase.kind) {
    case "waiting":
    case "cancelling":
      return { text: "Card on the Terminal", check: false };
    case "timedOut":
    case "unknown":
      return { text: "Check the Terminal", check: true };
    case "paidTwice":
      return { text: "Check both receipts", check: true };
    case "amountMismatch":
    case "reviewRequired":
      return { text: "Review payment", check: true };
    default:
      return null;
  }
}

export function terminalRefusalText(reason: string | null | undefined, status: number | null | undefined): string {
  switch (reason) {
    case "the card Terminal is switched off":
    case "the card Terminal is not set up":
      return "The card Terminal isn't set up. Take the card another way.";
    case "this booking is already paid":
      return "This booking is already paid.";
    case "only a dog that is ready to go home can be checked out":
      return "Only a dog that's ready to go home can be checked out.";
    case "that amount cannot be taken":
      return "That amount can't be taken.";
    default:
      return status === 401 ? "Sign in again to take a card payment." : "The card Terminal couldn't take this payment.";
  }
}

const ALREADY_WAITING = "this booking is already waiting on the Terminal";
const REFUSAL_STATUSES = new Set([400, 401, 403, 404, 409, 503]);

function stringOrNull(value: unknown): string | null {
  return typeof value === "string" ? value : null;
}

function intOrNull(value: unknown): number | null {
  return typeof value === "number" && Number.isSafeInteger(value) ? value : null;
}

/**
 * Read one answer from `square-terminal`. `status` is the HTTP status, or
 * null when the request never got an answer (offline, timed out).
 */
export function readTerminalReply(status: number | null, body: unknown): TerminalReply {
  const record = body && typeof body === "object" ? (body as Record<string, unknown>) : null;
  const checkoutId = stringOrNull(record?.checkoutId);
  const state = stringOrNull(record?.status);
  if (checkoutId && state) {
    if (state === "COMPLETED" && (status !== 200 || record?.ok !== true ||
      (record.outcome === "settled" && record.paid === false))) return { kind: "unknown" };
    const rawCancelReason = stringOrNull(record?.cancelReason)?.trim();
    // 200, or 502 when Square refused: either way the server recorded it.
    return {
      kind: "attempt",
      checkoutId,
      status: state,
      outcome: stringOrNull(record?.outcome),
      amountPence: intOrNull(record?.amountPence),
      takenPence: intOrNull(record?.takenPence),
      cancelReason: rawCancelReason ? rawCancelReason.toUpperCase() : null,
      expired: record?.expired === true,
      holdExpiresAt: stringOrNull(record?.holdExpiresAt),
    };
  }
  if (status === 409 && (record?.code === "terminal_review_required" ||
    record?.code === "terminal_already_paid" || record?.reason === "this booking is already paid")) {
    return { kind: "reviewRequired" };
  }
  if (status === 409 && record?.reason === ALREADY_WAITING) return { kind: "inProgress" };
  if (status != null && REFUSAL_STATUSES.has(status)) {
    return { kind: "refused", message: terminalRefusalText(stringOrNull(record?.reason), status) };
  }
  return { kind: "unknown" };
}

/** Read the answer to `find`. A refusal to answer is unknown, never "none". */
export function readTerminalLookup(status: number | null, body: unknown): TerminalLookup {
  const record = body && typeof body === "object" ? (body as Record<string, unknown>) : null;
  if (status !== 200 || record?.ok !== true || record.attempt === undefined) return { kind: "unknown" };
  if (record.attempt === null) return { kind: "none" };
  const reply = readTerminalReply(200, record.attempt);
  return reply.kind === "attempt" ? { kind: "found", reply } : { kind: "unknown" };
}

/** Read the answer to `open`: the payments still holding a booking. */
export function readOpenTerminalAttempts(
  status: number | null,
  body: unknown,
): { bookingId: string; reply: AttemptReply }[] {
  const record = body && typeof body === "object" ? (body as Record<string, unknown>) : null;
  if (status !== 200 || !Array.isArray(record?.attempts)) return [];
  return record.attempts.flatMap((row: unknown) => {
    const bookingId = stringOrNull((row as Record<string, unknown> | null)?.bookingId);
    const reply = readTerminalReply(200, row);
    return bookingId && reply.kind === "attempt" ? [{ bookingId, reply }] : [];
  });
}

/** What the server made of "Not paid on the Terminal". */
export type TerminalCheck =
  /** Saved: the pay buttons can come back on every screen. */
  | { kind: "cleared"; checkoutId: string }
  /** Square answered after all, so its answer is shown instead. */
  | { kind: "answered"; reply: AttemptReply }
  /** Not saved, so the database still holds the booking. */
  | { kind: "failed" };

export function readTerminalCheck(status: number | null, body: unknown): TerminalCheck {
  const record = body && typeof body === "object" ? (body as Record<string, unknown>) : null;
  if (status !== 200 || record?.ok !== true) return { kind: "failed" };
  if (record.cleared === true && record.status !== "COMPLETED" && typeof record.checkoutId === "string") {
    return { kind: "cleared", checkoutId: record.checkoutId };
  }
  const reply = readTerminalReply(200, record);
  return reply.kind === "attempt" ? { kind: "answered", reply } : { kind: "failed" };
}

export const TERMINAL_CHECKED = "Terminal checked. You can take the payment now.";

/**
 * A refusal to read or cancel a payment that was already sent says nothing
 * about the card, so it is unknown. Only a refused `start` means not taken.
 */
export function asFollowUp(reply: TerminalReply): TerminalReply {
  return reply.kind === "refused" ? { kind: "unknown" } : reply;
}

/**
 * Fold in the answer to `cancel`. Anything that does not say the payment is
 * finished or being cancelled means it may still be live, so staff are told.
 */
export function applyTerminalCancelReply(attempt: TerminalAttempt, reply: TerminalReply): TerminalAttempt {
  const next = applyTerminalReply(attempt, asFollowUp(reply));
  const confirmed = reply.kind === "attempt" && reply.status === "CANCEL_REQUESTED";
  return next.phase.kind === "cancelling" && !confirmed ? { ...next, phase: { kind: "unknown" } } : next;
}

export function toPence(pounds: number): number {
  return Math.round(pounds * 100);
}

/** Fold a server reply into the attempt on screen. */
export function applyTerminalReply(
  attempt: TerminalAttempt,
  reply: TerminalReply,
  nowMs: number = Date.now(),
): TerminalAttempt {
  if (["paid", "paidTwice", "amountMismatch", "reviewRequired"].includes(attempt.phase.kind)) return attempt;
  switch (reply.kind) {
    case "reviewRequired":
      return { ...attempt, phase: { kind: "reviewRequired" } };
    case "refused":
      return { ...attempt, phase: { kind: "notTaken", reason: reply.message } };
    case "inProgress":
    case "unknown":
      return attempt.phase.kind === "cancelling" || attempt.phase.kind === "timedOut"
        ? attempt
        : { ...attempt, phase: { kind: "unknown" } };
    case "attempt": {
      const next: TerminalAttempt = {
        ...attempt,
        checkoutId: reply.checkoutId,
        // Another screen may have sent a different figure: show the real one.
        amount: reply.amountPence != null ? reply.amountPence / 100 : attempt.amount,
        taken: reply.takenPence != null ? reply.takenPence / 100 : attempt.taken,
      };
      const holdExpiresAt = reply.holdExpiresAt ?? null;
      switch (reply.status) {
        case "COMPLETED":
          if (!reply.takenPence || reply.takenPence < 0) return { ...next, phase: { kind: "unknown" } };
          if (reply.outcome === "already_paid") return { ...next, phase: { kind: "paidTwice" } };
          if (reply.outcome === "amount_mismatch" || reply.takenPence !== toPence(next.amount)) {
            return { ...next, phase: { kind: "amountMismatch" } };
          }
          return { ...next, phase: { kind: reply.outcome === "settled" ? "paid" : "unknown" } };
        case "CANCELED":
          if ((reply.cancelReason ?? "").trim().toUpperCase() === "TIMED_OUT") {
            return { ...next, phase: { kind: "timedOut", holdExpiresAt, expired: false } };
          }
          return { ...next, phase: { kind: "notTaken", reason: "Cancelled. Nothing was taken." } };
        case "FAILED":
          if (reply.expired === true) {
            return { ...next, phase: { kind: "timedOut", holdExpiresAt, expired: true } };
          }
          return {
            ...next,
            phase: { kind: "notTaken", reason: "The Terminal didn't take the card. Nothing was taken." },
          };
        case "CANCEL_REQUESTED":
          if (reply.expired === true || isPastHold(holdExpiresAt, nowMs)) {
            return { ...next, phase: { kind: "timedOut", holdExpiresAt, expired: true } };
          }
          return { ...next, phase: { kind: "cancelling" } };
        default:
          if (reply.expired === true || isPastHold(holdExpiresAt, nowMs)) {
            return { ...next, phase: { kind: "timedOut", holdExpiresAt, expired: true } };
          }
          return attempt.phase.kind === "cancelling" ? next : { ...next, phase: { kind: "waiting" } };
      }
    }
  }
}
