// Staff checkout while new automatic Terminal starts are temporarily disabled.
// Hook/engine tests cover reconciliation; these verify visible actions and
// the exact amount/method passed to manual checkout, never automatic tender.
import { act, render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { CheckoutChain } from "./CheckoutChain.jsx";
import { SquareTerminalContext } from "./terminalContext.js";
import { newTerminalAttempt } from "../../../../engine/squareTerminal";

const BOOKING = "11111111-1111-4111-8111-111111111111";
const CHECKOUT = "22222222-2222-4222-8222-222222222222";
const OTHER = "33333333-3333-4333-8333-333333333333";
const TONE = { ink: "#123", tint: "#fff", meta: "#555" };

function fakeTerminal({ attempt = null, result = "clear" } = {}) {
  return {
    enabled: false,
    requiresPaymentCheck: true,
    checkPayment: vi.fn(async () => result),
    attemptFor: vi.fn(() => attempt),
    start: vi.fn(async () => {}),
    cancel: vi.fn(async () => {}),
    checkAgain: vi.fn(async () => {}),
    confirmChecked: vi.fn(async () => false),
    dismiss: vi.fn(),
  };
}

function renderChain(terminal, props = {}) {
  const onCollect = vi.fn();
  const onStepChange = vi.fn();
  render(
    <SquareTerminalContext.Provider value={terminal}>
      <CheckoutChain bookingId={BOOKING} amountDue={42} tone={TONE} dogName="Biscuit"
        onCollect={onCollect} onStepChange={onStepChange} {...props} />
    </SquareTerminalContext.Provider>,
  );
  return { onCollect, onStepChange };
}

const attempt = (phase, extra = {}) => ({
  ...newTerminalAttempt(BOOKING, 42), checkoutId: CHECKOUT, phase, ...extra,
});
const uncertain = (extra = {}) => attempt({ kind: "timedOut", holdExpiresAt: null, expired: true }, extra);
const posTenderMissing = () => {
  expect(screen.queryByLabelText(/Cash £/)).toBeNull();
  expect(screen.queryByLabelText(/Card £/)).toBeNull();
  expect(screen.queryByLabelText(/Not paid on the Terminal|Take payment another way|Card taken another way/)).toBeNull();
};

describe("check-out with temporary Terminal containment", () => {
  it("uses a fresh payment check and records Card by hand, not sending it to the Terminal", async () => {
    const terminal = fakeTerminal();
    const { onCollect } = renderChain(terminal);
    const card = await screen.findByLabelText("Card £42 — Biscuit");
    fireEvent.click(card);
    await waitFor(() => expect(onCollect).toHaveBeenCalledWith({ method: "card", amountDue: 42 }));
    expect(terminal.checkPayment).toHaveBeenCalledTimes(2);
    expect(terminal.checkPayment).toHaveBeenLastCalledWith(BOOKING);
    expect(terminal.start).not.toHaveBeenCalled();
  });

  it("records Cash only after the per-booking check", async () => {
    const terminal = fakeTerminal();
    const { onCollect } = renderChain(terminal);
    fireEvent.click(await screen.findByLabelText("Cash £42 — Biscuit"));
    await waitFor(() => expect(onCollect).toHaveBeenCalledWith({ method: "cash", amountDue: 42 }));
    expect(terminal.checkPayment).toHaveBeenCalledTimes(2);
    expect(terminal.start).not.toHaveBeenCalled();
  });

  it("records the changed amount when staff changed it first, not dispatching this amount", async () => {
    const terminal = fakeTerminal();
    const { onCollect } = renderChain(terminal);
    fireEvent.click(await screen.findByLabelText("Change amount — Biscuit"));
    fireEvent.click(screen.getByLabelText("+£5 — Biscuit"));
    fireEvent.click(screen.getByLabelText("Card £47 — Biscuit"));
    await waitFor(() => expect(onCollect).toHaveBeenCalledWith({ method: "card", amountDue: 47 }));
    expect(terminal.start).not.toHaveBeenCalled();
  });

  it("shows a hold with Cancel for a bound open payment, rather than the pay buttons", async () => {
    const terminal = fakeTerminal({ attempt: uncertain({ canCancel: true }), result: "held" });
    const { onStepChange, onCollect } = renderChain(terminal);
    expect(screen.getByText(/We still don't know if the card went through/)).toBeTruthy();
    expect(onStepChange).toHaveBeenCalledWith("terminal");
    posTenderMissing();
    fireEvent.click(screen.getByLabelText("Cancel card payment — Biscuit"));
    expect(terminal.cancel).toHaveBeenCalledWith(BOOKING);
    await waitFor(() => expect(terminal.checkPayment).toHaveBeenCalled());
    posTenderMissing();
    expect(onCollect).not.toHaveBeenCalled();
  });

  it("lets the card close freely again once a verified payment completes", async () => {
    const terminal = fakeTerminal({ attempt: uncertain(), result: "held" });
    const onStepChange = vi.fn();
    const chain = (t) => (
      <SquareTerminalContext.Provider value={t}>
        <CheckoutChain bookingId={BOOKING} amountDue={42} tone={TONE} dogName="Biscuit"
          onCollect={vi.fn()} onStepChange={onStepChange} />
      </SquareTerminalContext.Provider>
    );
    const { rerender } = render(chain(terminal));
    expect(onStepChange).toHaveBeenLastCalledWith("terminal");
    rerender(chain(fakeTerminal({ attempt: attempt({ kind: "paid" }, { taken: 42 }), result: "paid" })));
    await waitFor(() => expect(onStepChange).toHaveBeenLastCalledWith(null));
    expect(screen.getByText("Paid £42 by card on the Terminal")).toBeTruthy();
    posTenderMissing();
  });

  it("offers Check again when the answer was lost, but not unbound Cancel", async () => {
    const terminal = fakeTerminal({ attempt: attempt({ kind: "unknown" }), result: "unknown" });
    renderChain(terminal);
    fireEvent.click(screen.getByLabelText("Check again — Biscuit"));
    expect(terminal.checkAgain).toHaveBeenCalledWith(BOOKING);
    expect(screen.queryByLabelText("Cancel card payment — Biscuit")).toBeNull();
    await waitFor(() => expect(terminal.checkPayment).toHaveBeenCalledTimes(2));
    posTenderMissing();
  });

  it("offers Check again even when the page never learned the payment's id", async () => {
    const terminal = fakeTerminal({ attempt: attempt({ kind: "unknown" }, { checkoutId: null }), result: "unknown" });
    renderChain(terminal);
    fireEvent.click(screen.getByLabelText("Check again — Biscuit"));
    expect(terminal.checkAgain).toHaveBeenCalledWith(BOOKING);
    await waitFor(() => expect(terminal.checkPayment).toHaveBeenCalledTimes(2));
    posTenderMissing();
  });

  it("never gives another tender on an unknown booking while unaffected bookings still work", async () => {
    const terminal = fakeTerminal({ result: "unknown" });
    terminal.checkPayment.mockImplementation(async (id) => id === BOOKING ? "unknown" : "clear");
    terminal.attemptFor.mockImplementation((id) => id === BOOKING ? uncertain() : null);
    const onCollect = vi.fn();
    render(<SquareTerminalContext.Provider value={terminal}>
      <CheckoutChain bookingId={BOOKING} amountDue={42} tone={TONE} dogName="Biscuit" onCollect={onCollect}/>
      <CheckoutChain bookingId={OTHER} amountDue={35} tone={TONE} dogName="Pippin" onCollect={onCollect}/>
    </SquareTerminalContext.Provider>);
    expect(screen.queryByLabelText(/Cash £42|Card £42|Take payment another way/)).toBeNull();
    fireEvent.click(await screen.findByLabelText("Cash £35 — Pippin"));
    await waitFor(() => expect(onCollect).toHaveBeenCalledWith({ method: "cash", amountDue: 35 }));
    expect(onCollect).toHaveBeenCalledTimes(1);
  });

  it("does not bring back buttons based on a legacy notTaken result without an exact clear lookup", async () => {
    const terminal = fakeTerminal({ attempt: attempt({ kind: "notTaken", reason: "Cancelled. Nothing was taken." }), result: "unknown" });
    const { onCollect } = renderChain(terminal);
    await screen.findByLabelText("Check payment status — Biscuit");
    posTenderMissing();
    expect(terminal.dismiss).not.toHaveBeenCalled();
    expect(onCollect).not.toHaveBeenCalled();
  });

  it("hides positive tender once the Terminal has taken it", async () => {
    const terminal = fakeTerminal({ attempt: attempt({ kind: "paid" }, { taken: 42 }), result: "paid" });
    renderChain(terminal);
    expect(screen.getByText("Paid £42 by card on the Terminal")).toBeTruthy();
    await waitFor(() => expect(terminal.checkPayment).toHaveBeenCalled());
    posTenderMissing();
  });

  it("allows verified no-money handover without a second tender", async () => {
    const terminal = fakeTerminal({ attempt: attempt({ kind: "paid" }, { taken: 42 }), result: "paid" });
    const { onCollect } = renderChain(terminal, { amountDue: 0 });
    fireEvent.click(await screen.findByLabelText("Collected — Biscuit"));
    await waitFor(() => expect(onCollect).toHaveBeenCalledWith({ method: null, amountDue: 0 }));
    expect(terminal.start).not.toHaveBeenCalled();
  });

  it("records Card by hand with no Terminal at all in sample mode", () => {
    const onCollect = vi.fn();
    render(<CheckoutChain bookingId={BOOKING} amountDue={42} tone={TONE} dogName="Biscuit" onCollect={onCollect} />);
    fireEvent.click(screen.getByLabelText("Card £42 — Biscuit"));
    expect(onCollect).toHaveBeenCalledWith({ method: "card", amountDue: 42 });
  });

  it("holds timed-out payment permanently, including after the old ten-minute deadline", async () => {
    const expires = "2026-12-23T14:21:00.000Z";
    const terminal = fakeTerminal({ attempt: attempt({ kind: "timedOut", holdExpiresAt: expires, expired: false }), result: "held" });
    const { onStepChange, onCollect } = renderChain(terminal);
    expect(screen.getByText("The Terminal timed out — the payment may still go through.")).toBeTruthy();
    expect(onStepChange).toHaveBeenCalledWith("terminal");
    posTenderMissing();
    fireEvent.click(screen.getByLabelText("Check again — Biscuit"));
    await waitFor(() => expect(terminal.checkPayment).toHaveBeenCalledTimes(2));
    vi.useFakeTimers();
    try {
      vi.setSystemTime(new Date(expires));
      act(() => vi.advanceTimersByTime(60_000));
      posTenderMissing();
      expect(terminal.confirmChecked).not.toHaveBeenCalled();
      expect(onCollect).not.toHaveBeenCalled();
    } finally { vi.useRealTimers(); }
  });

  it("asks for a real provider recheck immediately on an old payment, never a staff clearance", async () => {
    const terminal = fakeTerminal({ attempt: uncertain(), result: "held" });
    renderChain(terminal);
    expect(screen.getByText("We still don't know if the card went through. Check the Terminal.")).toBeTruthy();
    expect(screen.queryByLabelText("Cancel card payment — Biscuit")).toBeNull();
    fireEvent.click(screen.getByLabelText("Check again — Biscuit"));
    await waitFor(() => expect(terminal.checkPayment).toHaveBeenCalledTimes(2));
    posTenderMissing();
    expect(terminal.confirmChecked).not.toHaveBeenCalled();
    expect(terminal.dismiss).not.toHaveBeenCalled();
  });

  it("keeps the payment held when recheck cannot confirm it", async () => {
    const terminal = fakeTerminal({ attempt: uncertain(), result: "unknown" });
    const { onCollect } = renderChain(terminal);
    fireEvent.click(screen.getByLabelText("Check again — Biscuit"));
    await waitFor(() => expect(terminal.checkPayment).toHaveBeenCalledTimes(2));
    posTenderMissing();
    expect(screen.getByText(/Do not take another payment until the provider confirms/)).toBeTruthy();
    expect(onCollect).not.toHaveBeenCalled();
  });

  it("blocks a stale manual cash press when the last-moment check finds a hold", async () => {
    const terminal = fakeTerminal();
    terminal.checkPayment.mockResolvedValueOnce("clear").mockResolvedValue("held");
    const { onCollect } = renderChain(terminal);
    fireEvent.click(await screen.findByLabelText("Cash £42 — Biscuit"));
    await screen.findByLabelText("Check payment status — Biscuit");
    posTenderMissing();
    expect(onCollect).not.toHaveBeenCalled();
  });
});
