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
    if (body.action === "open" && !queue.length) return { status: 200, body: { ok: true, attempts: [] } };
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

  it("holds a previously paid booking and does not poll", async () => {
    const { invoke, calls } = scripted({
      config: [ENABLED],
      start: [{ status: 409, body: { ok: false, reason: "this booking is already paid" } }],
    });
    const onSettled = vi.fn();
    const { result } = renderHook(() => useSquareTerminal({ invoke, sleep: noWait, onSettled }));
    await waitFor(() => expect(result.current.enabled).toBe(true));

    await act(async () => {
      await result.current.start(BOOKING, 47);
    });

    expect(result.current.attemptFor(BOOKING)?.phase)
      .toEqual({ kind: "reviewRequired" });
    expect(calls.some((c) => c.action === "status")).toBe(false);
    expect(onSettled).toHaveBeenCalledWith(expect.anything(), expect.stringContaining("Check the recorded payment"));

    act(() => result.current.dismiss(BOOKING));
    expect(result.current.attemptFor(BOOKING)?.phase.kind).toBe("reviewRequired");
    await act(async () => { await result.current.start(BOOKING, 47); });
    expect(calls.filter(c => c.action === "start")).toHaveLength(1);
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

  const LOST: TerminalAnswer = { status: null, body: null };
  const lookup = (answer: TerminalAnswer | null): TerminalAnswer =>
    ({ status: 200, body: { ok: true, attempt: answer?.body ?? null } });
  const open = (...answers: TerminalAnswer[]): TerminalAnswer =>
    ({ status: 200, body: { ok: true, attempts: answers.map((a) => a.body) } });

  it("shows a payment another screen sent, as soon as the page opens", async () => {
    const { invoke } = scripted({
      config: [ENABLED],
      open: [open(view("PENDING"))],
      status: [view("COMPLETED", { outcome: "settled", takenPence: 4700 })],
    });
    let release: () => void = () => {};
    const sleep = () => new Promise<void>((resolve) => { release = resolve; });
    const { result } = renderHook(() => useSquareTerminal({ invoke, sleep }));
    await waitFor(() => expect(result.current.attemptFor(BOOKING)?.phase).toEqual({ kind: "waiting" }));
    expect(result.current.attemptFor(BOOKING)?.amount).toBe(47);

    // And follows it to the end, like the screen that sent it.
    await act(async () => release());
    await waitFor(() => expect(result.current.attemptFor(BOOKING)?.phase).toEqual({ kind: "paid" }));
  });

  it("looks again when staff come back to the page", async () => {
    const { invoke } = scripted({
      config: [ENABLED],
      open: [open(), open(view("PENDING"))],
      status: [view("CANCELED")],
    });
    const { result } = renderHook(() => useSquareTerminal({ invoke, sleep: () => new Promise(() => {}) }));
    await waitFor(() => expect(invoke).toHaveBeenCalledWith({ action: "open" }));
    expect(result.current.attemptFor(BOOKING)).toBeNull();
    act(() => void window.dispatchEvent(new Event("focus")));
    await waitFor(() => expect(result.current.attemptFor(BOOKING)?.phase).toEqual({ kind: "waiting" }));
  });

  it("joins the wait when Card is pressed for a dog another screen already sent", async () => {
    const { invoke } = scripted({
      config: [ENABLED],
      start: [{ status: 409, body: { ok: false, reason: "this booking is already waiting on the Terminal" } }],
      find: [lookup(view("PENDING"))],
      status: [view("CANCELED")],
    });
    const { result } = renderHook(() => useSquareTerminal({ invoke, sleep: () => new Promise(() => {}) }));
    await waitFor(() => expect(result.current.enabled).toBe(true));
    act(() => void result.current.start(BOOKING, 52));
    await waitFor(() => expect(result.current.attemptFor(BOOKING)?.checkoutId).toBe(CHECKOUT));
    expect(result.current.attemptFor(BOOKING)).toMatchObject({ amount: 47, phase: { kind: "waiting" } });
  });

  it("asks the server what happened when the answer to start is lost", async () => {
    const { invoke } = scripted({
      config: [ENABLED],
      start: [LOST],
      find: [lookup(view("COMPLETED", { outcome: "settled", takenPence: 4700 }))],
    });
    const { result } = renderHook(() => useSquareTerminal({ invoke, sleep: noWait }));
    await waitFor(() => expect(result.current.enabled).toBe(true));
    await act(async () => { await result.current.start(BOOKING, 47); });
    expect(result.current.attemptFor(BOOKING)?.phase).toEqual({ kind: "paid" });
  });

  it("keeps a lost start unresolved even when the lookup has no payment yet", async () => {
    const { invoke } = scripted({ config: [ENABLED], start: [LOST], find: [lookup(null)] });
    const { result } = renderHook(() => useSquareTerminal({ invoke, sleep: noWait }));
    await waitFor(() => expect(result.current.enabled).toBe(true));
    await act(async () => { await result.current.start(BOOKING, 47); });
    expect(result.current.attemptFor(BOOKING)?.phase)
      .toEqual({ kind: "unknown" });
  });

  it("never claims nothing was taken when Cancel cannot find out", async () => {
    const { invoke } = scripted({ config: [ENABLED], start: [LOST], find: [LOST] });
    const { result } = renderHook(() => useSquareTerminal({ invoke, sleep: noWait }));
    await waitFor(() => expect(result.current.enabled).toBe(true));
    await act(async () => { await result.current.start(BOOKING, 47); });
    await act(async () => { await result.current.cancel(BOOKING); });
    expect(result.current.attemptFor(BOOKING)?.phase).toEqual({ kind: "unknown" });
  });

  it("Cancel after a lost answer finds the payment and takes it off", async () => {
    const { invoke, calls } = scripted({
      config: [ENABLED], start: [LOST], find: [LOST, lookup(view("PENDING"))], cancel: [view("CANCELED")],
    });
    const { result } = renderHook(() => useSquareTerminal({ invoke, sleep: noWait }));
    await waitFor(() => expect(result.current.enabled).toBe(true));
    await act(async () => { await result.current.start(BOOKING, 47); });
    await act(async () => { await result.current.cancel(BOOKING); });
    expect(calls).toContainEqual({ action: "cancel", checkoutId: CHECKOUT });
    expect(result.current.attemptFor(BOOKING)?.phase)
      .toEqual({ kind: "notTaken", reason: "Cancelled. Nothing was taken." });
  });

  it("Check again works even when the first answer was lost", async () => {
    const { invoke } = scripted({
      config: [ENABLED], start: [LOST],
      find: [LOST, lookup(view("COMPLETED", { outcome: "settled", takenPence: 4700 }))],
    });
    const { result } = renderHook(() => useSquareTerminal({ invoke, sleep: noWait }));
    await waitFor(() => expect(result.current.enabled).toBe(true));
    await act(async () => { await result.current.start(BOOKING, 47); });
    await act(async () => { await result.current.checkAgain(BOOKING); });
    expect(result.current.attemptFor(BOOKING)?.phase).toEqual({ kind: "paid" });
  });

  it("stops and says so when Square has not confirmed a cancel, rather than sending it again", async () => {
    const { invoke, calls } = scripted({
      config: [ENABLED], start: [view("PENDING")],
      status: [{ status: 500, body: null }], cancel: [view("PENDING")],
    });
    const { result } = renderHook(() => useSquareTerminal({ invoke, sleep: noWait }));
    await waitFor(() => expect(result.current.enabled).toBe(true));
    await act(async () => { await result.current.start(BOOKING, 47); });
    const before = calls.length;
    await act(async () => { await result.current.cancel(BOOKING); });
    expect(result.current.attemptFor(BOOKING)?.phase).toEqual({ kind: "unknown" });
    expect(calls.slice(before).map((c) => c.action)).toEqual(["cancel"]);
  });

  it("stops polling, notifies, and recovers late COMPLETED via Check again on TIMED_OUT", async () => {
    const expires = new Date(Date.now() + 5 * 60_000).toISOString();
    const { invoke, calls } = scripted({
      config: [ENABLED],
      start: [view("PENDING", { holdExpiresAt: expires })],
      status: [
        view("CANCELED", { cancelReason: "TIMED_OUT", holdExpiresAt: expires }),
        view("COMPLETED", { outcome: "settled", takenPence: 4700 }),
      ],
    });
    const onNotice = vi.fn();
    const onSettled = vi.fn();
    const { result } = renderHook(() => useSquareTerminal({ invoke, sleep: noWait, onNotice, onSettled }));
    await waitFor(() => expect(result.current.enabled).toBe(true));

    await act(async () => { await result.current.start(BOOKING, 47); });
    expect(result.current.attemptFor(BOOKING)?.phase)
      .toEqual({ kind: "timedOut", holdExpiresAt: expires, expired: false });
    expect(calls.filter((c) => c.action === "status")).toHaveLength(1);
    expect(onNotice).toHaveBeenCalledTimes(1);
    expect(onNotice.mock.calls[0][1]).not.toMatch(/Nothing was taken/i);

    // Programmatic cancel on timedOut does nothing.
    await act(async () => { await result.current.cancel(BOOKING); });
    expect(calls.some((c) => c.action === "cancel")).toBe(false);

    // Check again recovers a late COMPLETED from Square.
    await act(async () => { await result.current.checkAgain(BOOKING); });
    expect(result.current.attemptFor(BOOKING)?.phase).toEqual({ kind: "paid" });
    expect(onSettled).toHaveBeenCalledTimes(1);
  });

  it("loads an active TIMED_OUT attempt from open without starting polling", async () => {
    const expires = new Date(Date.now() + 5 * 60_000).toISOString();
    const { invoke, calls } = scripted({
      config: [ENABLED],
      open: [open(view("CANCELED", { cancelReason: "TIMED_OUT", holdExpiresAt: expires }))],
    });
    const { result } = renderHook(() => useSquareTerminal({ invoke, sleep: noWait }));
    await waitFor(() => expect(result.current.attemptFor(BOOKING)?.phase)
      .toEqual({ kind: "timedOut", holdExpiresAt: expires, expired: false }));
    expect(calls.some((c) => c.action === "status")).toBe(false);
  });

  it("stops polling when IN_PROGRESS is returned past holdExpiresAt", async () => {
    const past = new Date(Date.now() - 60_000).toISOString();
    const { invoke, calls } = scripted({
      config: [ENABLED],
      start: [view("PENDING")],
      status: [view("IN_PROGRESS", { holdExpiresAt: past })],
    });
    const { result } = renderHook(() => useSquareTerminal({ invoke, sleep: noWait }));
    await waitFor(() => expect(result.current.enabled).toBe(true));

    await act(async () => { await result.current.start(BOOKING, 47); });
    expect(result.current.attemptFor(BOOKING)?.phase)
      .toEqual({ kind: "timedOut", holdExpiresAt: past, expired: true });
    expect(calls.filter((c) => c.action === "status")).toHaveLength(1);
  });

  /** A screen opened eleven minutes after another one sent the card. */
  const agedOpen = () => open(view("PENDING", { holdExpiresAt: new Date(Date.now() - 60_000).toISOString() }));

  it("brings the pay buttons back only once the server has saved the check", async () => {
    const { invoke, calls } = scripted({
      config: [ENABLED],
      open: [agedOpen()],
      checked: [{ status: 500, body: { ok: false } }, view("PENDING", { cleared: true })],
    });
    const { result } = renderHook(() => useSquareTerminal({ invoke, sleep: noWait }));
    await waitFor(() => expect(result.current.attemptFor(BOOKING)?.phase.kind).toBe("timedOut"));

    let saved: boolean | undefined;
    await act(async () => { saved = await result.current.confirmChecked(BOOKING); });
    expect(saved).toBe(false);
    expect(result.current.attemptFor(BOOKING)?.phase.kind).toBe("timedOut");

    await act(async () => { saved = await result.current.confirmChecked(BOOKING); });
    expect(saved).toBe(true);
    expect(calls).toContainEqual({ action: "checked", checkoutId: CHECKOUT });
    expect(result.current.attemptFor(BOOKING)?.phase)
      .toEqual({ kind: "notTaken", reason: "Terminal checked. You can take the payment now." });
  });

  it("does not let a delayed staff clearance erase the verified receipt", async () => {
    let clear!: (answer: TerminalAnswer) => void;
    const invoke = async ({ action }: Record<string, unknown>) => {
      if (action === "open") return agedOpen();
      if (action === "checked") return new Promise<TerminalAnswer>(resolve => { clear = resolve; });
      if (action === "status") return view("COMPLETED", { outcome: "amount_mismatch", paid: false, takenPence: 4800 });
      return ENABLED;
    };
    const { result } = renderHook(() => useSquareTerminal({ invoke, sleep: noWait }));
    await waitFor(() => expect(result.current.attemptFor(BOOKING)?.phase.kind).toBe("timedOut"));
    const pending = result.current.confirmChecked(BOOKING);
    await act(async () => { await result.current.checkAgain(BOOKING); });
    clear(view("PENDING", { cleared: true }));
    expect(await pending).toBe(false);
    expect(result.current.attemptFor(BOOKING)).toMatchObject({ taken: 48, phase: { kind: "amountMismatch" } });
  });

  it("blocks a new payment while the hold check has failed and retries only the read", async () => {
    const { invoke, calls } = scripted({ config: [ENABLED], open: [LOST, open()] });
    const { result } = renderHook(() => useSquareTerminal({ invoke, sleep: noWait }));
    await waitFor(() => expect(result.current.holdCheck).toBe("failed"));
    await act(async () => { await result.current.start(BOOKING, 47); });
    await act(async () => { await result.current.refresh(); });
    expect(result.current.holdCheck).toBe("ready");
    expect(calls.some(c => c.action === "start")).toBe(false);
  });

  it("shows the payment when Square answers the check with one", async () => {
    const { invoke } = scripted({
      config: [ENABLED],
      open: [agedOpen()],
      checked: [view("COMPLETED", { outcome: "settled", takenPence: 4700 })],
    });
    const onSettled = vi.fn();
    const { result } = renderHook(() => useSquareTerminal({ invoke, sleep: noWait, onSettled }));
    await waitFor(() => expect(result.current.attemptFor(BOOKING)?.phase.kind).toBe("timedOut"));
    await act(async () => { await result.current.confirmChecked(BOOKING); });
    expect(result.current.attemptFor(BOOKING)?.phase).toEqual({ kind: "paid" });
    expect(onSettled).toHaveBeenCalledTimes(1);
  });

  it("can still find what holds a booking after the Terminal is switched off", async () => {
    const { invoke } = scripted({ config: [{ status: 200, body: { ok: true, enabled: false } }], open: [agedOpen()] });
    const { result } = renderHook(() => useSquareTerminal({ invoke, sleep: noWait }));
    await waitFor(() => expect(invoke).toHaveBeenCalledWith({ action: "config" }));
    await waitFor(() => expect(invoke).toHaveBeenCalledWith({ action: "open" }));
    expect(result.current.attemptFor(BOOKING)?.phase.kind).toBe("timedOut");
  });
});
