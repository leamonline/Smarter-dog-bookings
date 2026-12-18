import { describe, expect, it, vi } from "vitest";
import { act, renderHook, waitFor } from "@testing-library/react";
import { useSquareTerminal, type TerminalAnswer } from "./useSquareTerminal";

const BOOKING = "11111111-1111-4111-8111-111111111111";
const CHECKOUT = "22222222-2222-4222-8222-222222222222";

/** A stand-in for `square-terminal` that answers from a script, in order, per action. */
function scripted(script: Record<string, TerminalAnswer[]>) {
  const calls: Record<string, unknown>[] = [];
  const invoke = vi.fn(async (body: Record<string, unknown>) => {
    calls.push(body);
    const queue = script[String(body.action)] ?? [];
    return queue.length > 1 ? queue.shift()! : queue[0] ?? { status: null, body: null };
  });
  return { invoke, calls };
}

const view = (status: string, extra: Record<string, unknown> = {}): TerminalAnswer => ({
  status: 200,
  body: { ok: true, checkoutId: CHECKOUT, bookingId: BOOKING, status, amountPence: 4700, ...extra },
});

const ENABLED: TerminalAnswer = { status: 200, body: { ok: true, enabled: true } };
const noWait = () => Promise.resolve();

describe("useSquareTerminal", () => {
  it("stays switched off without a Supabase client, so Card is recorded by hand", () => {
    const { result } = renderHook(() => useSquareTerminal({ invoke: null }));
    expect(result.current.enabled).toBe(false);
  });

  it("stays switched off when the server says so", async () => {
    const { invoke } = scripted({ config: [{ status: 200, body: { ok: true, enabled: false } }] });
    const { result } = renderHook(() => useSquareTerminal({ invoke, sleep: noWait }));
    await waitFor(() => expect(invoke).toHaveBeenCalledWith({ action: "config" }));
    expect(result.current.enabled).toBe(false);
  });

  it("does not ask while the app is offline", () => {
    const { invoke } = scripted({ config: [ENABLED] });
    const { result } = renderHook(() => useSquareTerminal({ invoke, active: false }));
    expect(invoke).not.toHaveBeenCalled();
    expect(result.current.enabled).toBe(false);
  });

  it("sends the amount in pence, waits, and reports the payment once Square confirms", async () => {
    const { invoke, calls } = scripted({
      config: [ENABLED],
      start: [view("PENDING")],
      status: [view("IN_PROGRESS"), view("COMPLETED", { outcome: "settled", takenPence: 4700 })],
    });
    const onSettled = vi.fn();
    const { result } = renderHook(() => useSquareTerminal({ invoke, sleep: noWait, onSettled }));
    await waitFor(() => expect(result.current.enabled).toBe(true));

    await act(async () => {
      await result.current.start(BOOKING, 47);
    });

    expect(calls).toContainEqual({ action: "start", bookingId: BOOKING, amountPence: 4700 });
    expect(calls.filter((c) => c.action === "status")).toHaveLength(2);
    expect(result.current.attemptFor(BOOKING)?.phase).toEqual({ kind: "paid" });
    expect(onSettled).toHaveBeenCalledTimes(1);
    expect(onSettled.mock.calls[0][1]).toBe("Paid £47 by card on the Terminal");
  });

  it("shows a refusal and does not poll", async () => {
    const { invoke, calls } = scripted({
      config: [ENABLED],
      start: [{ status: 409, body: { ok: false, reason: "this booking is already paid" } }],
    });
    const onNotice = vi.fn();
    const { result } = renderHook(() => useSquareTerminal({ invoke, sleep: noWait, onNotice }));
    await waitFor(() => expect(result.current.enabled).toBe(true));

    await act(async () => {
      await result.current.start(BOOKING, 47);
    });

    expect(result.current.attemptFor(BOOKING)?.phase)
      .toEqual({ kind: "notTaken", reason: "This booking is already paid." });
    expect(calls.some((c) => c.action === "status")).toBe(false);
    expect(onNotice).toHaveBeenCalledWith(expect.anything(), "This booking is already paid.");

    act(() => result.current.dismiss(BOOKING));
    expect(result.current.attemptFor(BOOKING)).toBeNull();
  });

  it("cancels the card on the Terminal", async () => {
    let release: () => void = () => {};
    const held = new Promise<void>((resolve) => {
      release = resolve;
    });
    let firstSleep = true;
    const sleep = () => {
      if (!firstSleep) return Promise.resolve();
      firstSleep = false;
      return held;
    };
    const { invoke, calls } = scripted({
      config: [ENABLED],
      start: [view("PENDING")],
      cancel: [view("CANCEL_REQUESTED")],
      status: [view("CANCELED")],
    });
    const { result } = renderHook(() => useSquareTerminal({ invoke, sleep }));
    await waitFor(() => expect(result.current.enabled).toBe(true));

    let started: Promise<void> = Promise.resolve();
    act(() => {
      started = result.current.start(BOOKING, 47);
    });
    await waitFor(() => expect(result.current.attemptFor(BOOKING)?.checkoutId).toBe(CHECKOUT));
    expect(result.current.attemptFor(BOOKING)?.phase).toEqual({ kind: "waiting" });

    await act(async () => {
      await result.current.cancel(BOOKING);
    });
    expect(calls).toContainEqual({ action: "cancel", checkoutId: CHECKOUT });
    expect(result.current.attemptFor(BOOKING)?.phase).toEqual({ kind: "cancelling" });

    // The one poller already running picks the cancel up on its next read.
    await act(async () => {
      release();
      await started;
    });
    expect(result.current.attemptFor(BOOKING)?.phase)
      .toEqual({ kind: "notTaken", reason: "Cancelled. Nothing was taken." });
  });

  it("says it cannot tell, rather than failing, when the answer is lost", async () => {
    const { invoke } = scripted({
      config: [ENABLED],
      start: [view("PENDING")],
      status: [{ status: 500, body: { ok: false, reason: "could not read the card payment" } }],
    });
    const { result } = renderHook(() => useSquareTerminal({ invoke, sleep: noWait }));
    await waitFor(() => expect(result.current.enabled).toBe(true));

    await act(async () => {
      await result.current.start(BOOKING, 47);
    });
    expect(result.current.attemptFor(BOOKING)?.phase).toEqual({ kind: "unknown" });
  });

  it("refuses a second card payment while one is on the Terminal", async () => {
    const { invoke, calls } = scripted({
      config: [ENABLED],
      start: [view("PENDING")],
      status: [{ status: 500, body: null }],
    });
    const { result } = renderHook(() => useSquareTerminal({ invoke, sleep: noWait }));
    await waitFor(() => expect(result.current.enabled).toBe(true));

    await act(async () => {
      await result.current.start(BOOKING, 47);
    });
    // Unknown is still open: staff must check the Terminal first.
    await act(async () => {
      await result.current.start(BOOKING, 47);
    });
    expect(calls.filter((c) => c.action === "start")).toHaveLength(1);
  });
});
