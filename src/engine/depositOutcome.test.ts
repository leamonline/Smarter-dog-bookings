import { describe, expect, it } from "vitest";
import {
  SQUARE_DEPOSIT_PENCE,
  squareDepositOutcome,
} from "./depositOutcome";

const APPOINTMENT = { bookingDate: "2026-12-01", slot: "09:00" };
// 1 December 2026 09:00 London is GMT, so the 24-hour deadline is
// 30 November 2026 09:00 UTC.
const ON_DEADLINE = new Date("2026-11-30T09:00:00.000Z");
const AFTER_DEADLINE = new Date("2026-11-30T09:00:01.000Z");
const WELL_BEFORE = new Date("2026-11-28T09:00:00.000Z");

describe("square deposit refund and forfeit", () => {
  it("holds £10", () => {
    expect(SQUARE_DEPOSIT_PENCE).toBe(1000);
  });

  it("refunds a customer cancellation more than 24 hours before", () => {
    expect(
      squareDepositOutcome({
        status: "Cancelled",
        cancellationCause: "customer",
        decidedAt: WELL_BEFORE,
        ...APPOINTMENT,
      }),
    ).toBe("refund_due");
  });

  it("refunds a customer cancellation the day before", () => {
    expect(
      squareDepositOutcome({
        status: "Cancelled",
        cancellationCause: "customer",
        decidedAt: ON_DEADLINE,
        ...APPOINTMENT,
      }),
    ).toBe("refund_due");
  });

  it("refunds a customer cancellation inside 24 hours: only a same-day cancel is a no-show", () => {
    // ADR 015: the notice window no longer decides the money. A same-day
    // cancellation reaches this rule as No-show, not as Cancelled.
    expect(
      squareDepositOutcome({
        status: "Cancelled",
        cancellationCause: "customer",
        decidedAt: AFTER_DEADLINE,
        ...APPOINTMENT,
      }),
    ).toBe("refund_due");
  });

  it("keeps the deposit on a no-show even when the slot is days away", () => {
    expect(
      squareDepositOutcome({
        status: "No-show",
        cancellationCause: "customer",
        decidedAt: WELL_BEFORE,
        ...APPOINTMENT,
      }),
    ).toBe("forfeited");
  });

  it("carries the deposit on a reschedule, including a late one", () => {
    expect(
      squareDepositOutcome({
        status: "Cancelled",
        cancellationCause: "reschedule",
        decidedAt: AFTER_DEADLINE,
        ...APPOINTMENT,
      }),
    ).toBe("carry_pending");
  });

  it("refunds a salon cancellation", () => {
    expect(
      squareDepositOutcome({
        status: "Cancelled",
        cancellationCause: "salon",
        decidedAt: AFTER_DEADLINE,
        ...APPOINTMENT,
      }),
    ).toBe("refund_due");
  });

  it("refunds when the cancellation has no customer cause", () => {
    expect(
      squareDepositOutcome({
        status: "Cancelled",
        cancellationCause: null,
        decidedAt: AFTER_DEADLINE,
        ...APPOINTMENT,
      }),
    ).toBe("refund_due");
  });

  it("does not decide the money while the booking is still going ahead", () => {
    expect(
      squareDepositOutcome({
        status: "Booked",
        cancellationCause: "customer",
        decidedAt: AFTER_DEADLINE,
        ...APPOINTMENT,
      }),
    ).toBeNull();
  });

  it("refunds a customer cancellation whose date cannot be read", () => {
    expect(
      squareDepositOutcome({
        status: "Cancelled",
        cancellationCause: "customer",
        bookingDate: "soon",
        slot: "09:00",
        decidedAt: AFTER_DEADLINE,
      }),
    ).toBe("refund_due");
  });

  it("refunds a customer cancellation whose slot cannot be read", () => {
    expect(
      squareDepositOutcome({
        status: "Cancelled",
        cancellationCause: "customer",
        bookingDate: "2026-12-01",
        slot: "morning",
        decidedAt: AFTER_DEADLINE,
      }),
    ).toBe("refund_due");
  });
});
