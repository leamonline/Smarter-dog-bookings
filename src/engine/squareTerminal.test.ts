import { describe, expect, it } from "vitest";
import {
  applyTerminalCancelReply,
  applyTerminalReply,
  isTerminalAttemptOpen,
  newTerminalAttempt,
  readOpenTerminalAttempts,
  readTerminalLookup,
  readTerminalReply,
  shouldPollTerminal,
  terminalHeadline,
  terminalStripNote,
  type TerminalPhase,
  toPence,
  type TerminalAttempt,
} from "./squareTerminal";

const BOOKING = "11111111-1111-4111-8111-111111111111";
const CHECKOUT = "22222222-2222-4222-8222-222222222222";

function attemptReply(status: string, extra: Record<string, unknown> = {}) {
  return readTerminalReply(200, { ok: true, checkoutId: CHECKOUT, status, ...extra });
}

describe("readTerminalReply", () => {
  it("reads a recorded attempt, whatever the HTTP status", () => {
    expect(attemptReply("PENDING", { amountPence: 4700, takenPence: null, outcome: null })).toEqual({
      kind: "attempt",
      checkoutId: CHECKOUT,
      status: "PENDING",
      outcome: null,
      amountPence: 4700,
      takenPence: null,
      cancelReason: null,
      expired: false,
      holdExpiresAt: null,
    });
    // Square refused: 502, but the server still recorded the attempt.
    expect(readTerminalReply(502, { ok: false, checkoutId: CHECKOUT, status: "FAILED", reason: "x" }).kind)
      .toBe("attempt");
  });

  it("turns a refusal into plain words", () => {
    expect(readTerminalReply(409, { ok: false, reason: "this booking is already paid" }))
      .toEqual({ kind: "reviewRequired" });
    expect(readTerminalReply(403, { ok: false, reason: "the card Terminal is switched off" }))
      .toEqual({ kind: "refused", message: "The card Terminal isn't set up. Take the card another way." });
    expect(readTerminalReply(401, { ok: false, reason: "invalid token" }))
      .toEqual({ kind: "refused", message: "Sign in again to take a card payment." });
  });

  it("treats a server failure or no answer as unknown, never as not taken", () => {
    expect(readTerminalReply(500, { ok: false, reason: "could not record the card payment" })).toEqual({ kind: "unknown" });
    expect(readTerminalReply(null, null)).toEqual({ kind: "unknown" });
    expect(readTerminalReply(200, "not json")).toEqual({ kind: "unknown" });
  });
});

describe("applyTerminalReply", () => {
  const sent = newTerminalAttempt(BOOKING, 47);

  it("waits while Square has it, then marks it paid with what Square took", () => {
    const waiting = applyTerminalReply(sent, attemptReply("PENDING"));
    expect(waiting.phase).toEqual({ kind: "waiting" });
    expect(waiting.checkoutId).toBe(CHECKOUT);
    expect(shouldPollTerminal(waiting)).toBe(true);

    const paid = applyTerminalReply(waiting, attemptReply("COMPLETED", { outcome: "settled", takenPence: 4700 }));
    expect(paid.phase).toEqual({ kind: "paid" });
    expect(paid.taken).toBe(47);
    expect(isTerminalAttemptOpen(paid)).toBe(false);
    expect(terminalHeadline(paid)).toBe("Paid £47 by card on the Terminal");
  });

  it.each([4600, 4800, 4750])("holds a %i pence receipt even with an older server", takenPence => {
    for (const outcome of ["amount_mismatch", "settled"]) {
      const held = applyTerminalReply(sent, attemptReply("COMPLETED", { outcome, takenPence }));
      expect(held.phase.kind).toBe("amountMismatch");
      expect(held.taken).toBe(takenPence / 100);
      expect(terminalHeadline(held)).toContain("Requested £47 · Card taken");
      expect(applyTerminalReply(held, attemptReply("FAILED"))).toBe(held);
      expect(terminalStripNote(held)?.check).toBe(true);
    }
  });

  it("holds an incomplete or unverified result", () => {
    for (const record of [
      { outcome: "settled" }, { outcome: "settled", takenPence: 0 },
      { outcome: "settled", takenPence: 4700, paid: false }, { takenPence: 4700 },
    ]) expect(applyTerminalReply(sent, attemptReply("COMPLETED", record)).phase.kind).toBe("unknown");
    expect(readTerminalReply(409, { code: "terminal_review_required" }).kind).toBe("reviewRequired");
  });

  it("warns when the card went through on a booking that was already paid", () => {
    const twice = applyTerminalReply(sent, attemptReply("COMPLETED", { outcome: "already_paid", takenPence: 4700 }));
    expect(twice.phase).toEqual({ kind: "paidTwice" });
    expect(terminalHeadline(twice)).toMatch(/already paid.*Check both receipts/);
  });

  it("returns the pay buttons when buyer/staff cancelled, generic cancelled, or declined", () => {
    expect(applyTerminalReply(sent, attemptReply("CANCELED")).phase)
      .toEqual({ kind: "notTaken", reason: "Cancelled. Nothing was taken." });
    expect(applyTerminalReply(sent, attemptReply("CANCELED", { cancelReason: "BUYER_CANCELED" })).phase)
      .toEqual({ kind: "notTaken", reason: "Cancelled. Nothing was taken." });
    expect(applyTerminalReply(sent, attemptReply("CANCELED", { cancelReason: "SELLER_CANCELED" })).phase)
      .toEqual({ kind: "notTaken", reason: "Cancelled. Nothing was taken." });
    expect(applyTerminalReply(sent, attemptReply("FAILED", { expired: false })).phase)
      .toEqual({ kind: "notTaken", reason: "The Terminal didn't take the card. Nothing was taken." });
    expect(applyTerminalReply(sent, { kind: "refused", message: "No." }).phase)
      .toEqual({ kind: "notTaken", reason: "No." });
  });

  it("holds TIMED_OUT and expired attempts without claiming nothing was taken", () => {
    const expires = "2026-12-23T14:30:00.000Z";
    const timedOut = applyTerminalReply(sent, attemptReply("CANCELED", {
      cancelReason: "timed_out",
      holdExpiresAt: expires,
    }));
    expect(timedOut.phase).toEqual({ kind: "timedOut", holdExpiresAt: expires, expired: false });
    expect(isTerminalAttemptOpen(timedOut)).toBe(true);
    expect(shouldPollTerminal(timedOut)).toBe(false);
    expect(terminalHeadline(timedOut)).not.toMatch(/Nothing was taken/i);

    // Late COMPLETED resolves timedOut -> paid / paidTwice.
    expect(applyTerminalReply(timedOut, attemptReply("COMPLETED", { outcome: "settled", takenPence: 4700 })).phase)
      .toEqual({ kind: "paid" });
    expect(applyTerminalReply(timedOut, attemptReply("COMPLETED", { outcome: "already_paid", takenPence: 4700 })).phase)
      .toEqual({ kind: "paidTwice" });
    // Transient network error keeps timedOut instead of degrading to unknown.
    expect(applyTerminalReply(timedOut, { kind: "unknown" }).phase).toEqual(timedOut.phase);

    // Expired FAILED attempt uses expired: true and never says "Nothing was taken".
    const expired = applyTerminalReply(sent, attemptReply("FAILED", { expired: true, holdExpiresAt: expires }));
    expect(expired.phase).toEqual({ kind: "timedOut", holdExpiresAt: expires, expired: true });
    expect(shouldPollTerminal(expired)).toBe(false);
    expect(terminalHeadline(expired)).not.toMatch(/Nothing was taken/i);

    // Aged IN_PROGRESS past holdExpiresAt stops polling instead of looping forever.
    const aged = applyTerminalReply(
      sent,
      attemptReply("IN_PROGRESS", { holdExpiresAt: "2026-12-23T14:10:00.000Z" }),
      Date.parse("2026-12-23T14:11:00.000Z"),
    );
    expect(aged.phase).toEqual({ kind: "timedOut", holdExpiresAt: "2026-12-23T14:10:00.000Z", expired: true });
    expect(shouldPollTerminal(aged)).toBe(false);
    expect(terminalHeadline(aged)).not.toMatch(/Nothing was taken/i);
  });

  it("keeps a cancel in progress until Square confirms it", () => {
    const cancelling: TerminalAttempt = { ...sent, checkoutId: CHECKOUT, phase: { kind: "cancelling" } };
    expect(applyTerminalReply(cancelling, attemptReply("IN_PROGRESS")).phase).toEqual({ kind: "cancelling" });
    expect(applyTerminalReply(cancelling, { kind: "unknown" }).phase).toEqual({ kind: "cancelling" });
    expect(applyTerminalReply(cancelling, attemptReply("CANCEL_REQUESTED")).phase).toEqual({ kind: "cancelling" });
    // A late COMPLETED wins: the card went through before the cancel landed.
    expect(applyTerminalReply(cancelling, attemptReply("COMPLETED", { outcome: "settled", takenPence: 4700 })).phase)
      .toEqual({ kind: "paid" });
  });

  it("shows unknown, not a failure, when the answer could not be read", () => {
    const unknown = applyTerminalReply({ ...sent, checkoutId: CHECKOUT }, { kind: "unknown" });
    expect(unknown.phase).toEqual({ kind: "unknown" });
    expect(isTerminalAttemptOpen(unknown)).toBe(true);
    expect(shouldPollTerminal(unknown)).toBe(false);
    // "Check again" then finds it still on the Terminal.
    expect(applyTerminalReply(unknown, attemptReply("IN_PROGRESS")).phase).toEqual({ kind: "waiting" });
  });
});

describe("terminal helpers", () => {
  it("sends whole pence", () => {
    expect(toPence(47)).toBe(4700);
    expect(toPence(0.1 + 0.2)).toBe(30);
  });

  it("headlines the wait with the amount sent", () => {
    expect(terminalHeadline(newTerminalAttempt(BOOKING, 42))).toBe("Waiting for card on the Terminal… £42");
  });

  it("never polls an attempt Square has not answered yet", () => {
    expect(shouldPollTerminal(newTerminalAttempt(BOOKING, 42))).toBe(false);
    expect(shouldPollTerminal(null)).toBe(false);
  });
});

describe("finding a payment this page did not send", () => {
  const row = { ok: true, checkoutId: CHECKOUT, bookingId: BOOKING, status: "PENDING", amountPence: 4700 };

  it("tells found, never sent and unknown apart", () => {
    expect(readTerminalLookup(200, { ok: true, attempt: row }).kind).toBe("found");
    expect(readTerminalLookup(200, { ok: true, attempt: null })).toEqual({ kind: "none" });
    // An older server, a refusal or no answer must never read as "none".
    expect(readTerminalLookup(400, { ok: false, reason: "action must be config, start, status or cancel" }))
      .toEqual({ kind: "unknown" });
    expect(readTerminalLookup(200, { ok: true })).toEqual({ kind: "unknown" });
    expect(readTerminalLookup(null, null)).toEqual({ kind: "unknown" });
  });

  it("reads the open payments and skips any row it cannot", () => {
    expect(readOpenTerminalAttempts(200, { ok: true, attempts: [row, null, { bookingId: BOOKING }] }))
      .toEqual([{ bookingId: BOOKING, reply: expect.objectContaining({ kind: "attempt", checkoutId: CHECKOUT }) }]);
    expect(readOpenTerminalAttempts(400, { ok: false })).toEqual([]);
  });

  it("knows another screen already sent it", () => {
    expect(readTerminalReply(409, { ok: false, reason: "this booking is already waiting on the Terminal" }))
      .toEqual({ kind: "inProgress" });
  });
});

describe("applyTerminalCancelReply", () => {
  const cancelling: TerminalAttempt = {
    ...newTerminalAttempt(BOOKING, 47), checkoutId: CHECKOUT, phase: { kind: "cancelling" },
  };

  it("only believes a cancel Square confirmed", () => {
    expect(applyTerminalCancelReply(cancelling, attemptReply("CANCELED")).phase.kind).toBe("notTaken");
    expect(applyTerminalCancelReply(cancelling, attemptReply("CANCELED", { cancelReason: "TIMED_OUT" })).phase.kind)
      .toBe("timedOut");
    expect(applyTerminalCancelReply(cancelling, attemptReply("CANCEL_REQUESTED")).phase.kind).toBe("cancelling");
    expect(applyTerminalCancelReply(cancelling, attemptReply("COMPLETED", { outcome: "settled", takenPence: 4700 })).phase.kind).toBe("paid");
    expect(applyTerminalCancelReply(cancelling, attemptReply("PENDING")).phase.kind).toBe("unknown");
    expect(applyTerminalCancelReply(cancelling, { kind: "unknown" }).phase.kind).toBe("unknown");
    expect(applyTerminalCancelReply(cancelling, { kind: "refused", message: "Sign in again." }).phase.kind).toBe("unknown");
  });
});

describe("the note on a closed card", () => {
  const at = (phase: TerminalPhase) =>
    terminalStripNote({ ...newTerminalAttempt(BOOKING, 42), phase });

  it("says where the payment is, and marks what staff must act on", () => {
    expect(at({ kind: "waiting" })).toEqual({ text: "Card on the Terminal", check: false });
    expect(at({ kind: "cancelling" })).toEqual({ text: "Card on the Terminal", check: false });
    expect(at({ kind: "timedOut", holdExpiresAt: null, expired: true })?.check).toBe(true);
    expect(at({ kind: "unknown" })).toEqual({ text: "Check the Terminal", check: true });
    expect(at({ kind: "paidTwice" })).toEqual({ text: "Check both receipts", check: true });
  });

  it("says nothing once the payment is over, or when there is none", () => {
    expect(at({ kind: "paid" })).toBeNull();
    expect(at({ kind: "notTaken", reason: "Cancelled. Nothing was taken." })).toBeNull();
    expect(terminalStripNote(null)).toBeNull();
  });
});
