import { terminalHeadline } from "../../engine/squareTerminal";
import { describe, expect, it, vi } from "vitest";
import { act, renderHook, waitFor } from "@testing-library/react";
import { useSquareTerminal, type TerminalAnswer } from "./useSquareTerminal";

const BOOKING = "11111111-1111-4111-8111-111111111111";
const CHECKOUT = "22222222-2222-4222-8222-222222222222";
const OTHER = "33333333-3333-4333-8333-333333333333";
const LOST: TerminalAnswer = { status: null, body: null };
const FAIL: TerminalAnswer = { status: 500, body: { ok: false } };

// During containment an already admitted payment is a hold, not a reason
// to auto-start, retry Create, poll indefinitely, or allow another tender.
function scripted(script: Record<string, TerminalAnswer[]>) {
  const calls: Record<string, unknown>[] = [];
  const invoke = vi.fn(async (body: Record<string, unknown>) => {
    calls.push(body);
    const queue = script[String(body.action)] ?? [];
    return queue.length > 1 ? queue.shift()! : queue[0] ?? LOST;
  });
  return { invoke, calls };
}
const held = (providerStatus = "PENDING", extra: Record<string, unknown> = {}): TerminalAnswer => ({
  status: 200,
  body: { ok: true, checkoutId: CHECKOUT, bookingId: BOOKING,
    amountPence: 4700, status: "UNRESOLVED", providerStatus,
    holding: true, paid: false, finished: false, expired: true,
    canCancel: ["PENDING", "IN_PROGRESS"].includes(providerStatus), ...extra },
});
const paid = (extra: Record<string, unknown> = {}): TerminalAnswer => ({
  status: 200,
  body: { ok: true, checkoutId: CHECKOUT, bookingId: BOOKING,
    amountPence: 4700, status: "COMPLETED", providerStatus: "COMPLETED",
    holding: false, paid: true, finished: true, takenPence: 4800,
    outcome: "settled", canCancel: false, ...extra },
});
const lookup = (answer: TerminalAnswer | null, extra: Record<string, unknown> = {}): TerminalAnswer =>
  ({ status: 200, body: { ok: true, containment: true, bookingId: BOOKING, attempt: answer?.body ?? null, ...extra } });
const open = (...answers: TerminalAnswer[]): TerminalAnswer =>
  ({ status: 200, body: { ok: true, attempts: answers.map((a) => a.body) } });
const PHASE_HELD = { kind: "timedOut", holdExpiresAt: null, expired: true };

describe("useSquareTerminal temporary containment", () => {
  it("stays switched off without a Supabase client, so sample Card is recorded by hand", async () => {
    const { result } = renderHook(() => useSquareTerminal({ invoke: null }));
    expect(result.current.enabled).toBe(false);
    expect(result.current.requiresPaymentCheck).toBe(false);
    expect(await result.current.checkPayment(BOOKING)).toBe("clear");
  });

  it("stays switched off, but looks up existing payments with a real connection", async () => {
    const { invoke } = scripted({ config: [{ status: 200, body: { ok: true, enabled: true } }], open: [open()] });
    const { result } = renderHook(() => useSquareTerminal({ invoke }));
    await waitFor(() => expect(invoke).toHaveBeenCalledWith({ action: "open" }));
    expect(result.current.enabled).toBe(false);
    expect(result.current.requiresPaymentCheck).toBe(true);
    expect(invoke).not.toHaveBeenCalledWith({ action: "config" });
  });

  it("does not ask while offline and cannot clear a real booking while offline", async () => {
    const { invoke } = scripted({ find: [lookup(null)] });
    const { result } = renderHook(() => useSquareTerminal({ invoke, active: false }));
    expect(await result.current.checkPayment(BOOKING)).toBe("unknown");
    expect(invoke).not.toHaveBeenCalled();
    expect(result.current.enabled).toBe(false);
  });

  it("never sends a new automatic amount, even if the previous server enabled it", async () => {
    const { invoke, calls } = scripted({ open: [open()], config: [{ status: 200, body: { ok: true, enabled: true } }] });
    const { result } = renderHook(() => useSquareTerminal({ invoke }));
    await act(async () => { await result.current.start(BOOKING, 47); await result.current.start(BOOKING, 52); });
    expect(calls.some((c) => ["start", "status"].includes(String(c.action)))).toBe(false);
    expect(result.current.attemptFor(BOOKING)).toBeNull();
  });

  it("a refused lookup is unknown rather than a false refusal or a cleared booking", async () => {
    const { invoke } = scripted({ find: [{ status: 409, body: { ok: false, reason: "this booking is already paid" } }] });
    const { result } = renderHook(() => useSquareTerminal({ invoke }));
    expect(await result.current.checkPayment(BOOKING)).toBe("unknown");
    expect(result.current.attemptFor(BOOKING)).toBeNull();
  });

  it("cancels a bound existing checkout, but does not release a generic cancellation", async () => {
    const { invoke, calls } = scripted({
      open: [open(held())], cancel: [held("CANCELED")], find: [lookup(held("CANCELED"))],
    });
    const { result } = renderHook(() => useSquareTerminal({ invoke }));
    await waitFor(() => expect(result.current.attemptFor(BOOKING)?.canCancel).toBe(true));
    await act(async () => { await result.current.cancel(BOOKING); });
    expect(calls).toContainEqual({ action: "cancel", checkoutId: CHECKOUT });
    expect(result.current.attemptFor(BOOKING)?.phase).toEqual(PHASE_HELD);
    expect(result.current.attemptFor(BOOKING)?.canCancel).toBe(false);
    expect(calls.some((c) => c.action === "start")).toBe(false);
  });

  it("retains the known hold if an answer to status is lost", async () => {
    const { invoke } = scripted({ open: [open(held())], status: [FAIL], find: [LOST] });
    const { result } = renderHook(() => useSquareTerminal({ invoke }));
    await waitFor(() => expect(result.current.attemptFor(BOOKING)?.checkoutId).toBe(CHECKOUT));
    await act(async () => { await result.current.checkAgain(BOOKING); });
    expect(result.current.attemptFor(BOOKING)?.phase).toEqual(PHASE_HELD);
  });

  it("refuses any automatic payment while an existing checkout is unresolved", async () => {
    const { invoke, calls } = scripted({ open: [open(held())] });
    const { result } = renderHook(() => useSquareTerminal({ invoke }));
    await waitFor(() => expect(result.current.attemptFor(BOOKING)?.checkoutId).toBe(CHECKOUT));
    await act(async () => { await result.current.start(BOOKING, 47); await result.current.start(BOOKING, 47); });
    expect(calls.filter((c) => c.action === "start")).toHaveLength(0);
    expect(result.current.attemptFor(BOOKING)?.phase).toEqual(PHASE_HELD);
  });

  it("shows a payment another screen sent, then reads the verified total on Check again", async () => {
    const { invoke, calls } = scripted({ open: [open(held())], status: [paid()], find: [lookup(paid())] });
    const onSettled = vi.fn();
    const { result } = renderHook(() => useSquareTerminal({ invoke, onSettled }));
    await waitFor(() => expect(result.current.attemptFor(BOOKING)?.phase).toEqual(PHASE_HELD));
    expect(result.current.attemptFor(BOOKING)?.amount).toBe(47);
    expect(calls.filter((c) => c.action === "status")).toHaveLength(0);
    await act(async () => { await result.current.checkAgain(BOOKING); });
    expect(result.current.attemptFor(BOOKING)).toMatchObject({ phase: { kind: "paid" }, taken: 48 });
    expect(onSettled).toHaveBeenCalledTimes(1);
    expect(onSettled.mock.calls[0][1]).toBe("Paid £48 by card on the Terminal");
  });

  it("looks again when staff come back to the page", async () => {
    const { invoke } = scripted({ open: [open(), open(held())] });
    const { result } = renderHook(() => useSquareTerminal({ invoke }));
    await waitFor(() => expect(invoke).toHaveBeenCalledWith({ action: "open" }));
    expect(result.current.attemptFor(BOOKING)).toBeNull();
    act(() => void window.dispatchEvent(new Event("focus")));
    await waitFor(() => expect(result.current.attemptFor(BOOKING)?.phase).toEqual(PHASE_HELD));
  });

  it("joins a payment another screen sent only via the exact booking lookup", async () => {
    const { invoke } = scripted({ open: [open()], find: [lookup(held())] });
    const { result } = renderHook(() => useSquareTerminal({ invoke }));
    let checked;
    await act(async () => { checked = await result.current.checkPayment(BOOKING); });
    expect(checked).toBe("held");
    expect(result.current.attemptFor(BOOKING)).toMatchObject({ checkoutId: CHECKOUT, amount: 47, phase: PHASE_HELD });
  });

  it("recovers the paid result after a lost lookup", async () => {
    const { invoke } = scripted({ find: [LOST, lookup(paid())] });
    const { result } = renderHook(() => useSquareTerminal({ invoke }));
    expect(await result.current.checkPayment(BOOKING)).toBe("unknown");
    await act(async () => { await result.current.checkAgain(BOOKING); });
    expect(result.current.attemptFor(BOOKING)).toMatchObject({ phase: { kind: "paid" }, taken: 48 });
  });

  it("allows a fresh exact absent attempt only; a legacy null or wrong booking cannot clear", async () => {
    const { invoke } = scripted({ find: [
      { status: 200, body: { ok: true, attempt: null } }, lookup(null, { bookingId: OTHER }), lookup(null),
    ] });
    const { result } = renderHook(() => useSquareTerminal({ invoke }));
    expect(await result.current.checkPayment(BOOKING)).toBe("unknown");
    expect(await result.current.checkPayment(BOOKING)).toBe("unknown");
    expect(await result.current.checkPayment(BOOKING)).toBe("clear");
    expect(result.current.attemptFor(BOOKING)).toBeNull();
  });

  it("does not claim nothing taken when Cancel lacks a bound provider checkout", async () => {
    const { invoke, calls } = scripted({ open: [open(held("PENDING", { canCancel: false }))], find: [LOST] });
    const { result } = renderHook(() => useSquareTerminal({ invoke }));
    await waitFor(() => expect(result.current.attemptFor(BOOKING)?.phase).toEqual(PHASE_HELD));
    await act(async () => { await result.current.cancel(BOOKING); });
    expect(calls.some((c) => c.action === "cancel")).toBe(false);
    expect(result.current.attemptFor(BOOKING)?.phase).toEqual(PHASE_HELD);
  });

  it("uses a fresh exact find before a previously lost payment can be cancelled", async () => {
    const { invoke, calls } = scripted({ find: [LOST, lookup(held()), lookup(held("CANCELED"))], cancel: [held("CANCELED")] });
    const { result } = renderHook(() => useSquareTerminal({ invoke }));
    expect(await result.current.checkPayment(BOOKING)).toBe("unknown");
    await act(async () => { await result.current.cancel(BOOKING); });
    expect(calls.some((c) => c.action === "cancel")).toBe(false);
    await act(async () => { await result.current.checkAgain(BOOKING); });
    await act(async () => { await result.current.cancel(BOOKING); });
    expect(calls).toContainEqual({ action: "cancel", checkoutId: CHECKOUT });
    expect(result.current.attemptFor(BOOKING)?.phase).toEqual(PHASE_HELD);
  });

  it("Check again works when the payment id was never discovered", async () => {
    const { invoke, calls } = scripted({ find: [LOST, lookup(paid())] });
    const { result } = renderHook(() => useSquareTerminal({ invoke }));
    expect(await result.current.checkPayment(BOOKING)).toBe("unknown");
    await act(async () => { await result.current.checkAgain(BOOKING); });
    expect(result.current.attemptFor(BOOKING)?.phase).toEqual({ kind: "paid" });
    expect(calls.filter((c) => c.action === "status")).toHaveLength(0);
  });

  it("does not resend a cancel or create automatically when Square cannot confirm cancellation", async () => {
    const { invoke, calls } = scripted({ open: [open(held())], cancel: [FAIL], find: [LOST] });
    const { result } = renderHook(() => useSquareTerminal({ invoke }));
    await waitFor(() => expect(result.current.attemptFor(BOOKING)?.canCancel).toBe(true));
    const before = calls.length;
    await act(async () => { await result.current.cancel(BOOKING); });
    expect(result.current.attemptFor(BOOKING)?.phase).toEqual(PHASE_HELD);
    expect(calls.slice(before).map((c) => c.action)).toEqual(["cancel", "find"]);
  });

  it("notifies on a timeout and recovers late COMPLETED only via a status recheck", async () => {
    const timeout = held("CANCELED", { providerCancelReason: "TIMED_OUT" });
    const { invoke, calls } = scripted({ open: [open(timeout)], status: [paid()], find: [lookup(paid())] });
    const onNotice = vi.fn(); const onSettled = vi.fn();
    const { result } = renderHook(() => useSquareTerminal({ invoke, onNotice, onSettled }));
    await waitFor(() => expect(result.current.attemptFor(BOOKING)?.phase).toEqual(PHASE_HELD));
    expect(onNotice).toHaveBeenCalledTimes(1);
    expect(onNotice.mock.calls[0][1]).not.toMatch(/Nothing was taken/i);
    await act(async () => { await result.current.cancel(BOOKING); });
    expect(calls.some((c) => c.action === "cancel")).toBe(false);
    await act(async () => { await result.current.checkAgain(BOOKING); });
    expect(result.current.attemptFor(BOOKING)?.phase).toEqual({ kind: "paid" });
    expect(onSettled).toHaveBeenCalledTimes(1);
  });

  it("loads a timeout from open without poll or time-based clearance", async () => {
    const { invoke, calls } = scripted({ open: [open(held("CANCELED", { providerCancelReason: "TIMED_OUT" }))], find: [lookup(held("CANCELED"))] });
    const { result } = renderHook(() => useSquareTerminal({ invoke }));
    await waitFor(() => expect(result.current.attemptFor(BOOKING)?.phase).toEqual(PHASE_HELD));
    expect(calls.some((c) => c.action === "status")).toBe(false);
    let checked;
    await act(async () => { checked = await result.current.checkPayment(BOOKING); });
    expect(checked).toBe("held");
  });

  it("keeps aged in-progress attempts unresolved and does not poll", async () => {
    const { invoke, calls } = scripted({ open: [open(held("IN_PROGRESS", { holdExpiresAt: "2020-01-01T00:00:00Z" }))] });
    const { result } = renderHook(() => useSquareTerminal({ invoke }));
    await waitFor(() => expect(result.current.attemptFor(BOOKING)?.phase.kind).toBe("timedOut"));
    expect(result.current.attemptFor(BOOKING)?.canCancel).toBe(true);
    expect(calls.filter((c) => c.action === "status")).toHaveLength(0);
  });

  it("never releases on staff acknowledgement, even after a lookup returns absent", async () => {
    const { invoke, calls } = scripted({ open: [open(held())], status: [FAIL], find: [lookup(null)] });
    const { result } = renderHook(() => useSquareTerminal({ invoke }));
    await waitFor(() => expect(result.current.attemptFor(BOOKING)?.phase).toEqual(PHASE_HELD));
    let saved;
    await act(async () => { saved = await result.current.confirmChecked(BOOKING); });
    expect(saved).toBe(false);
    expect(calls.some((c) => c.action === "checked")).toBe(false);
    act(() => result.current.dismiss(BOOKING));
    expect(result.current.attemptFor(BOOKING)?.phase).toEqual(PHASE_HELD);
    expect(await result.current.checkPayment(BOOKING)).toBe("unknown");
  });

  it("cancels only the live replacement and checks older linked attempts for duplicate payments", async () => {
    const live = held("IN_PROGRESS", { otherCheckoutIds: [OTHER] });
    const { invoke, calls } = scripted({
      open: [open(live)], cancel: [held("CANCELED")],
      status: [paid({ checkoutId: OTHER, outcome: "already_paid" })], find: [lookup(held("CANCELED"))],
    });
    const { result } = renderHook(() => useSquareTerminal({ invoke }));
    await waitFor(() => expect(result.current.attemptFor(BOOKING)?.canCancel).toBe(true));
    await act(async () => { await result.current.cancel(BOOKING); });
    expect(calls.filter(c => c.checkoutId)).toEqual([
      { action: "cancel", checkoutId: CHECKOUT }, { action: "status", checkoutId: OTHER },
    ]);
    const attempt = result.current.attemptFor(BOOKING)!;
    expect(attempt.phase).toEqual(PHASE_HELD);
    expect(terminalHeadline(attempt)).toMatch(/Refund one/);
  });

  it("preserves a duplicate warning across a different completed checkout", async () => {
    const { invoke } = scripted({ find: [
      lookup(paid({ outcome: "already_paid" })), lookup(paid({ checkoutId: OTHER })),
    ] });
    const { result } = renderHook(() => useSquareTerminal({ invoke }));
    await act(async () => {
      await result.current.checkPayment(BOOKING);
      await result.current.checkPayment(BOOKING);
    });
    expect(result.current.attemptFor(BOOKING)?.phase.kind).toBe("paidTwice");
  });

  it("shows verified paid-twice outcome when Square answers a recheck", async () => {
    const resultAnswer = paid({ outcome: "already_paid" });
    const { invoke } = scripted({ open: [open(held())], status: [resultAnswer], find: [lookup(resultAnswer)] });
    const onSettled = vi.fn();
    const { result } = renderHook(() => useSquareTerminal({ invoke, onSettled }));
    await waitFor(() => expect(result.current.attemptFor(BOOKING)?.phase).toEqual(PHASE_HELD));
    await act(async () => { await result.current.confirmChecked(BOOKING); });
    expect(result.current.attemptFor(BOOKING)?.phase).toEqual({ kind: "paidTwice" });
    expect(onSettled).toHaveBeenCalledTimes(1);
    expect(onSettled.mock.calls[0][1]).toMatch(/Refund one/);
  });

  it("can still discover a hold with automatic Terminal starts off", async () => {
    const { invoke } = scripted({ open: [open(held("FAILED"))] });
    const { result } = renderHook(() => useSquareTerminal({ invoke }));
    await waitFor(() => expect(result.current.attemptFor(BOOKING)?.phase).toEqual(PHASE_HELD));
    expect(result.current.enabled).toBe(false);
    expect(result.current.attemptFor(BOOKING)?.canCancel).toBe(false);
  });

  it("does not accept an incomplete or wrong-binding completed payment", async () => {
    const { invoke } = scripted({ find: [lookup(paid({ takenPence: null })), lookup(paid({ bookingId: OTHER }))] });
    const { result } = renderHook(() => useSquareTerminal({ invoke }));
    expect(await result.current.checkPayment(BOOKING)).toBe("unknown");
    expect(await result.current.checkPayment(BOOKING)).toBe("unknown");
    expect(result.current.attemptFor(BOOKING)).toBeNull();
  });
});

it("rediscovers completed-only refunds on reopen and refresh and confirms one charge at a time", async () => {
  const refund = { checkoutId: CHECKOUT, bookingId: BOOKING, takenPence: 4800, paymentId: "sq1", createdAt: "2026-12-25T12:00:00Z" };
  const second = { ...refund, checkoutId: OTHER, paymentId: "sq2" };
  const snapshot = (refunds: unknown[]) => ({ status: 200, body: { ok: true, attempts: [], refunds } });
  const { invoke } = scripted({
    open: [snapshot([refund]), snapshot([refund]), snapshot([refund, second]), LOST],
    confirmRefund: [FAIL, { status: 200, body: { ok: true, checkoutId: CHECKOUT, refundConfirmed: true } }],
  });
  const first = renderHook(() => useSquareTerminal({ invoke }));
  await waitFor(() => expect(first.result.current.refunds).toEqual([refund]));
  first.unmount();
  const { result } = renderHook(() => useSquareTerminal({ invoke }));
  await waitFor(() => expect(result.current.refunds).toEqual([refund]));
  expect(result.current.attemptFor(BOOKING)).toBeNull();
  await act(async () => { await result.current.refresh(); });
  expect(result.current.refunds).toEqual([refund, second]);
  await act(async () => { await result.current.refresh(); });
  expect(await result.current.confirmRefund(CHECKOUT)).toBe(false);
  expect(result.current.refunds).toEqual([refund, second]);
  await act(async () => { expect(await result.current.confirmRefund(CHECKOUT)).toBe(true); });
  expect(result.current.refunds).toEqual([second]);
});
