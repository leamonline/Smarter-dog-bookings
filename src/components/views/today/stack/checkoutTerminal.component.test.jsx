// The check-out chain when the counter Square Terminal is switched on.
//
// The waiting, polling and Square answers are tested in
// src/engine/squareTerminal.test.ts and useSquareTerminal.component.test.tsx;
// this file is about what staff see and press on the card.
import { act, render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { CheckoutChain } from "./CheckoutChain.jsx";
import { SquareTerminalContext } from "./terminalContext.js";
import { paymentState } from "../../../../engine/today";
import { newTerminalAttempt } from "../../../../engine/squareTerminal";

const BOOKING = "11111111-1111-4111-8111-111111111111";
const CHECKOUT = "22222222-2222-4222-8222-222222222222";
const TONE = { ink: "#123", tint: "#fff", meta: "#555" };

function fakeTerminal({ enabled = true, attempt = null } = {}) {
  return {
    enabled,
    attemptFor: vi.fn(() => attempt),
    start: vi.fn(async () => {}),
    cancel: vi.fn(async () => {}),
    checkAgain: vi.fn(async () => {}),
    confirmChecked: vi.fn(async () => true),
    dismiss: vi.fn(),
  };
}

function renderChain(terminal, props = {}) {
  const onCollect = vi.fn();
  const onStepChange = vi.fn();
  render(
    <SquareTerminalContext.Provider value={terminal}>
      <CheckoutChain
        bookingId={BOOKING}
        amountDue={42}
        tone={TONE}
        dogName="Biscuit"
        onCollect={onCollect}
        onStepChange={onStepChange}
        {...props}
      />
    </SquareTerminalContext.Provider>,
  );
  return { onCollect, onStepChange };
}

const attempt = (phase, extra = {}) => ({
  ...newTerminalAttempt(BOOKING, 42),
  checkoutId: CHECKOUT,
  phase,
  ...extra,
});

describe("check-out with the card Terminal", () => {
  it("sends Card to the Terminal instead of recording it", () => {
    const terminal = fakeTerminal();
    const { onCollect } = renderChain(terminal);
    fireEvent.click(screen.getByLabelText("Card £42 on the Terminal — Biscuit"));
    expect(terminal.start).toHaveBeenCalledWith(BOOKING, 42);
    expect(onCollect).not.toHaveBeenCalled();
  });

  it("sends just £45 after a £15 deposit on a £60 appointment", () => {
    const terminal = fakeTerminal();
    const pricing = paymentState({ priceOverride: 60, payment: "Deposit Paid", depositAmount: 15 });
    const { onCollect } = renderChain(terminal, { amountDue: pricing.amountDue });
    fireEvent.click(screen.getByLabelText("Card £45 on the Terminal — Biscuit"));
    expect(terminal.start).toHaveBeenCalledExactlyOnceWith(BOOKING, 45);
    expect(onCollect).not.toHaveBeenCalled();
  });

  it.each([60, null])("offers no Terminal tender for a covered or unknown deposit (%s)", depositAmount => {
    const terminal = fakeTerminal();
    renderChain(terminal, { amountDue: paymentState({ priceOverride: 60, payment: "Deposit Paid", depositAmount }).amountDue });
    expect(screen.queryByLabelText(/on the Terminal —/)).toBeNull();
    expect(terminal.start).not.toHaveBeenCalled();
  });

  it("still records Cash at once", () => {
    const terminal = fakeTerminal();
    const { onCollect } = renderChain(terminal);
    fireEvent.click(screen.getByLabelText("Cash £42 — Biscuit"));
    expect(onCollect).toHaveBeenCalledWith({ method: "cash", amountDue: 42 });
    expect(terminal.start).not.toHaveBeenCalled();
  });

  it("sends the changed amount when staff changed it first", () => {
    const terminal = fakeTerminal();
    renderChain(terminal);
    fireEvent.click(screen.getByLabelText("Change amount — Biscuit"));
    fireEvent.click(screen.getByLabelText("+£5 — Biscuit"));
    fireEvent.click(screen.getByLabelText("Card £47 on the Terminal — Biscuit"));
    expect(terminal.start).toHaveBeenCalledWith(BOOKING, 47);
  });

  it("shows the wait with Cancel instead of the pay buttons", () => {
    const terminal = fakeTerminal({ attempt: attempt({ kind: "waiting" }) });
    const { onStepChange } = renderChain(terminal);
    expect(screen.getByRole("status").textContent).toBe("Waiting for card on the Terminal… £42");
    expect(screen.queryByLabelText(/Card £42/)).toBeNull();
    expect(onStepChange).toHaveBeenCalledWith("terminal");
    fireEvent.click(screen.getByLabelText("Cancel card payment — Biscuit"));
    expect(terminal.cancel).toHaveBeenCalledWith(BOOKING);
  });

  it("lets the card close freely again once the Terminal is done with it", () => {
    const terminal = fakeTerminal({ attempt: attempt({ kind: "waiting" }) });
    const onStepChange = vi.fn();
    const chain = (t) => (
      <SquareTerminalContext.Provider value={t}>
        <CheckoutChain bookingId={BOOKING} amountDue={42} tone={TONE} dogName="Biscuit"
          onCollect={vi.fn()} onStepChange={onStepChange} />
      </SquareTerminalContext.Provider>
    );
    const { rerender } = render(chain(terminal));
    expect(onStepChange).toHaveBeenLastCalledWith("terminal");
    rerender(chain(fakeTerminal({ attempt: attempt({ kind: "notTaken", reason: "Cancelled. Nothing was taken." }) })));
    expect(onStepChange).toHaveBeenLastCalledWith(null);
  });

  it("offers Check again when the answer was lost", () => {
    const terminal = fakeTerminal({ attempt: attempt({ kind: "unknown" }) });
    renderChain(terminal);
    fireEvent.click(screen.getByLabelText("Check again — Biscuit"));
    expect(terminal.checkAgain).toHaveBeenCalledWith(BOOKING);
    expect(screen.getByLabelText("Cancel card payment — Biscuit")).toBeTruthy();
  });

  it("offers Check again even when the page never learned the payment's id", () => {
    const terminal = fakeTerminal({ attempt: attempt({ kind: "unknown" }, { checkoutId: null }) });
    renderChain(terminal);
    fireEvent.click(screen.getByLabelText("Check again — Biscuit"));
    expect(terminal.checkAgain).toHaveBeenCalledWith(BOOKING);
  });

  it("lets staff back to the pay buttons when nobody can tell, so an outage never strands the till", () => {
    const terminal = fakeTerminal({ attempt: attempt({ kind: "unknown" }) });
    renderChain(terminal);
    expect(screen.queryByLabelText("Cash £42 — Biscuit")).toBeNull();
    fireEvent.click(screen.getByLabelText("Take payment another way — Biscuit"));
    expect(terminal.dismiss).toHaveBeenCalledWith(BOOKING);
  });

  it("brings the buttons back when not taken, with a way to record a card taken elsewhere", () => {
    const terminal = fakeTerminal({
      attempt: attempt({ kind: "notTaken", reason: "Cancelled. Nothing was taken." }),
    });
    const { onCollect } = renderChain(terminal);
    expect(screen.getByRole("status").textContent).toBe("Cancelled. Nothing was taken.");
    expect(screen.getByLabelText("Card £42 on the Terminal — Biscuit")).toBeTruthy();
    fireEvent.click(screen.getByLabelText("Card taken another way — Biscuit"));
    expect(terminal.dismiss).toHaveBeenCalledWith(BOOKING);
    expect(onCollect).toHaveBeenCalledWith({ method: "card", amountDue: 42 });
  });

  it("hides the pay buttons once the Terminal has taken it", () => {
    const terminal = fakeTerminal({ attempt: attempt({ kind: "paid" }, { taken: 42 }) });
    renderChain(terminal);
    expect(screen.getByRole("status").textContent).toBe("Paid £42 by card on the Terminal");
    expect(screen.queryByLabelText(/Cash £42/)).toBeNull();
  });

  it("records Card by hand when the Terminal is switched off", () => {
    const terminal = fakeTerminal({ enabled: false });
    const { onCollect } = renderChain(terminal);
    fireEvent.click(screen.getByLabelText("Card £42 — Biscuit"));
    expect(onCollect).toHaveBeenCalledWith({ method: "card", amountDue: 42 });
    expect(terminal.start).not.toHaveBeenCalled();
  });

  it("records Card by hand with no Terminal at all", () => {
    const onCollect = vi.fn();
    render(<CheckoutChain bookingId={BOOKING} amountDue={42} tone={TONE} dogName="Biscuit" onCollect={onCollect} />);
    fireEvent.click(screen.getByLabelText("Card £42 — Biscuit"));
    expect(onCollect).toHaveBeenCalledWith({ method: "card", amountDue: 42 });
  });

  it("holds the card on TIMED_OUT until 10 minutes pass, then asks staff to confirm they checked it", () => {
    vi.useFakeTimers();
    try {
      const now = new Date("2026-12-23T14:20:00.000Z");
      vi.setSystemTime(now);
      const expires = new Date(now.getTime() + 60_000).toISOString();
      const terminal = fakeTerminal({
        attempt: attempt({ kind: "timedOut", holdExpiresAt: expires, expired: false }),
      });
      const { onStepChange } = renderChain(terminal);
      expect(screen.getByRole("status").textContent).toBe("The Terminal timed out — the payment may still go through.");
      expect(screen.getByRole("status").textContent).not.toMatch(/Nothing was taken/i);
      expect(onStepChange).toHaveBeenCalledWith("terminal");
      expect(screen.queryByLabelText(/Cash £42/)).toBeNull();
      expect(screen.queryByLabelText(/Card £42/)).toBeNull();
      expect(screen.queryByLabelText("Cancel card payment — Biscuit")).toBeNull();
      expect(screen.queryByLabelText("Card taken another way — Biscuit")).toBeNull();
      expect(screen.queryByLabelText("Not paid on the Terminal — Biscuit")).toBeNull();

      fireEvent.click(screen.getByLabelText("Check again — Biscuit"));
      expect(terminal.checkAgain).toHaveBeenCalledWith(BOOKING);

      // Advance past holdExpiresAt while staff watch the card.
      act(() => {
        vi.advanceTimersByTime(60_000);
      });
      expect(screen.queryByLabelText(/Cash £42/)).toBeNull();
      expect(screen.queryByLabelText("Take payment another way — Biscuit")).toBeNull();
      expect(screen.getByLabelText("Not paid on the Terminal — Biscuit")).toBeTruthy();
    } finally {
      vi.useRealTimers();
    }
  });

  it("asks for the check straight away on a screen opened after ten minutes", () => {
    const terminal = fakeTerminal({
      attempt: attempt({ kind: "timedOut", holdExpiresAt: "2026-12-23T14:10:00.000Z", expired: true }),
    });
    renderChain(terminal);
    expect(screen.getByRole("status").textContent).toBe(
      "We still don't know if the card went through. Check the Terminal.",
    );
    expect(screen.getByRole("status").textContent).not.toMatch(/Nothing was taken/i);
    expect(screen.queryByLabelText("Cancel card payment — Biscuit")).toBeNull();
    fireEvent.click(screen.getByLabelText("Check again — Biscuit"));
    expect(terminal.checkAgain).toHaveBeenCalledWith(BOOKING);
    expect(screen.queryByLabelText("Take payment another way — Biscuit")).toBeNull();
    expect(screen.queryByLabelText(/Cash £42/)).toBeNull();
    fireEvent.click(screen.getByLabelText("Not paid on the Terminal — Biscuit"));
    expect(terminal.confirmChecked).toHaveBeenCalledWith(BOOKING);
    expect(terminal.dismiss).not.toHaveBeenCalled();
  });

  it("says so when the check could not be saved", async () => {
    const terminal = fakeTerminal({ attempt: attempt({ kind: "timedOut", holdExpiresAt: null, expired: true }) });
    terminal.confirmChecked.mockResolvedValue(false);
    renderChain(terminal);
    fireEvent.click(screen.getByLabelText("Not paid on the Terminal — Biscuit"));
    expect((await screen.findByRole("alert")).textContent).toBe("That wasn't saved. Try again.");
    expect(screen.queryByLabelText(/Cash £42/)).toBeNull();
  });
});
