// Handing a dog back, as one press.
//
//     Cash £42 | Card £42        Change amount
//     Collected                  (nothing owed)
//
// The figure on the button is what gets recorded, so the press itself is the
// confirmation; Undo on the toast is the way back. "Change amount" opens a
// small editor when the customer hands over more (a tip, simply added to the
// total) or less, and the Cash/Card buttons follow the figure set there.
//
// When the counter Square Terminal is switched on (docs/square-terminal.md),
// "Card £42" sends £42 to the Terminal instead of recording it here. While
// the card is on the Terminal the buttons give way to a line saying so, with
// Cancel; the server marks the booking paid once Square confirms, and the
// card then moves to Collected by itself. If the Terminal does not take it,
// the buttons come back, plus "Card taken another way".
//
// The rules live in engine/dayStack.ts; this renders them and remembers
// whether the editor is open and what is in it.
import { useState, useCallback, useEffect, useId, useRef } from "react";
import { terminalAmounts } from "../../TerminalReviews";
import { Input } from "../../../ui/Input.jsx";
import { Button } from "../../../ui/Button.jsx";
import {
  CHECKOUT_AMOUNT_STEPS,
  adjustCheckoutAmount,
  checkoutAmount,
  checkoutAmountNote,
  checkoutChain,
  isTakeableAmount,
  money,
  nextCheckoutStep,
  parseCheckoutAmount,
} from "../../../../engine/dayStack";
import { canConfirmTerminalChecked, isTerminalAttemptOpen, terminalHeadline } from "../../../../engine/squareTerminal";
import { useSquareTerminalContext } from "./terminalContext.js";

const BASE =
  "flex min-h-11 items-center justify-center rounded-md px-4 text-[15px] font-medium " +
  "outline-none transition-colors disabled:cursor-not-allowed disabled:opacity-50 " +
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2";

const KIND_CLASS = {
  primary: "flex-auto border-[1.5px]",
  default: "flex-auto border-[1.5px]",
  quiet: "flex-none border text-[13.5px]",
};

function styleFor(kind, tone) {
  if (kind === "primary") {
    return { backgroundColor: tone.ink, color: tone.tint, borderColor: tone.ink, outlineColor: tone.ink };
  }
  if (kind === "quiet") {
    return { color: tone.meta, borderColor: "rgba(0,0,0,0.18)", outlineColor: tone.ink };
  }
  return {
    backgroundColor: "rgba(0,0,0,0.05)",
    color: tone.ink,
    borderColor: "rgba(0,0,0,0.18)",
    outlineColor: tone.ink,
  };
}

function nudgeLabel(delta) {
  return `${delta < 0 ? "−" : "+"}${money(Math.abs(delta))}`;
}

/** Plain text for the field: 42 → "42", 42.5 → "42.50". */
function fieldText(amount) {
  return Number.isInteger(amount) ? String(amount) : amount.toFixed(2);
}

export function CheckoutChain({ bookingId, amountDue, tone, dogName, busy = false, onCollect, onStepChange }) {
  const [step, setStep] = useState(null);
  const [text, setText] = useState("");
  const amount = step === "adjust" ? parseCheckoutAmount(text) : null;
  const terminal = useSquareTerminalContext();
  const viaTerminal = !!terminal?.enabled && !!bookingId;
  const attempt = terminal && bookingId ? terminal.attemptFor(bookingId) : null;
  const review = terminal?.reviews?.rows?.find(row => row.bookingId === bookingId);
  const unchecked = terminal?.reviews && !terminal.reviews.rows;
  const onTerminal = isTerminalAttemptOpen(attempt) || !!review ||
    ["amountMismatch", "reviewRequired", "paidTwice"].includes(attempt?.phase.kind);
  const attemptKind = attempt?.phase.kind ?? null;
  // Paid on the Terminal: the card leaves for Collected as soon as the
  // booking update arrives, so no pay buttons in the meantime.
  const pendingLookup = terminal?.holdCheck === "loading" || terminal?.holdCheck === "failed";
  const hideButtons = unchecked || pendingLookup || onTerminal || attemptKind === "paid";

  // Say when the card is on the Terminal, and when the Terminal is done with it:
  // the price must not move under a payment that is being taken.
  const wasOnTerminal = useRef(false);
  useEffect(() => {
    if (onTerminal === wasOnTerminal.current) return;
    wasOnTerminal.current = onTerminal;
    onStepChange?.(onTerminal ? "terminal" : step);
  }, [onTerminal, onStepChange, step]);

  const takenNow = useCallback(
    () => checkoutAmount({ amountDue, amount: step === "adjust" ? amount ?? NaN : null }),
    [amount, amountDue, step],
  );
  const formatHintId = useId();
  const hasComma = step === "adjust" && text.includes(",");

  const press = useCallback((button) => {
    const target = nextCheckoutStep(button.id);
    if (target === "done") {
      const taken = button.method ? takenNow() : null;
      if (button.method && taken == null) return;
      if (button.method === "card" && viaTerminal) {
        // The server records the payment once Square confirms the card.
        terminal.dismiss(bookingId);
        void terminal.start(bookingId, taken);
        return;
      }
      onCollect({ method: button.method ?? null, amountDue: taken ?? 0 });
      return;
    }
    if (target === "adjust") setText(fieldText(amountDue ?? 0));
    setStep(target);
    onStepChange?.(target);
  }, [amountDue, bookingId, onCollect, onStepChange, takenNow, terminal, viaTerminal]);

  const cardTakenAnotherWay = useCallback(() => {
    const taken = takenNow();
    if (taken == null) return;
    terminal?.dismiss(bookingId);
    onCollect({ method: "card", amountDue: taken });
  }, [bookingId, onCollect, takenNow, terminal]);

  const buttons = checkoutChain({ step, amountDue, amount: step === "adjust" ? amount ?? NaN : null });
  const note = step === "adjust" ? checkoutAmountNote(amountDue, amount) : null;
  const current = amount ?? amountDue ?? 0;


  const holdExpiresAt = attemptKind === "timedOut" ? attempt.phase.holdExpiresAt : null;
  const holdExpiredFlag = attemptKind === "timedOut" && attempt.phase.expired;
  const [elapsedFor, setElapsedFor] = useState(null);

  useEffect(() => {
    if (attemptKind !== "timedOut" || holdExpiredFlag || !holdExpiresAt) return undefined;
    const remaining = Date.parse(holdExpiresAt) - Date.now();
    if (!Number.isFinite(remaining) || remaining <= 0) return undefined;
    const timer = setTimeout(() => setElapsedFor(holdExpiresAt), Math.min(remaining, 2_147_483_647));
    return () => clearTimeout(timer);
  }, [attemptKind, holdExpiredFlag, holdExpiresAt]);

  const [checking, setChecking] = useState(false);
  const checkAgain = async () => {
    setChecking(true);
    try {
      await terminal.checkAgain(bookingId);
    } finally {
      setChecking(false);
    }
  };

  const [confirming, setConfirming] = useState(false);
  const [confirmFailed, setConfirmFailed] = useState(false);
  const confirmNotPaid = async () => {
    setConfirming(true);
    setConfirmFailed(false);
    const saved = await terminal.confirmChecked(bookingId);
    setConfirming(false);
    setConfirmFailed(!saved);
  };

  const canConfirm = attemptKind === "timedOut" && (
    elapsedFor === holdExpiresAt || canConfirmTerminalChecked(attempt.phase)
  );

  return (
    <div data-checkout-chain data-checkout-step={onTerminal ? "terminal" : step ?? "pay"} className="mt-3.5">
      {unchecked ? (
        <p role="status">Check the Terminal review list before taking payment.</p>
      ) : review ? (
        <p role="alert">{terminalAmounts(review)}. Open the booking to review. Do not take another payment.</p>
      ) : attempt && !(pendingLookup && attemptKind === "notTaken") ? (
        <div data-terminal-panel={attemptKind} className="mb-2 rounded-md bg-white/55 px-3 py-2.5">
          <p role="status"
            className={`m-0 text-[15px] font-semibold tabular-nums${attemptKind === "paidTwice" ? " text-brand-coral-text" : ""}`}
            style={attemptKind === "paidTwice" ? undefined : { color: tone.ink }}>
            {terminalHeadline(attempt)}
          </p>
          {attemptKind === "waiting" ? (
            <p className="m-0 mt-1 text-[13.5px]" style={{ color: tone.meta }}>
              Ask the customer to tap, insert or swipe their card on the Terminal.
            </p>
          ) : attemptKind === "timedOut" ? (
            <p className="m-0 mt-1 text-[13.5px]" style={{ color: tone.meta }}>
              {canConfirm
                ? `Look for ${money(attempt.amount)} on the Terminal. If it went through, press Check again. If it didn't, press Not paid on the Terminal to bring the pay buttons back.`
                : "Check the Terminal before taking another payment. 10 minutes after it was sent, you can confirm what it shows."}
            </p>
          ) : null}
          {attemptKind === "waiting" || attemptKind === "unknown" || attemptKind === "timedOut" ? (
            <div className="mt-2 flex flex-wrap gap-2">
              {attemptKind === "unknown" || attemptKind === "timedOut" ? (
                <Button variant="ghost" className="min-h-11" aria-label={`Check again — ${dogName}`}
                  disabled={checking || confirming} onClick={(e) => { e.stopPropagation(); void checkAgain(); }}>
                  Check again
                </Button>
              ) : null}
              {attemptKind !== "timedOut" ? (
                <Button variant="ghost" className="min-h-11" aria-label={`Cancel card payment — ${dogName}`}
                  onClick={(e) => { e.stopPropagation(); void terminal.cancel(bookingId); }}>
                  Cancel card payment
                </Button>
              ) : null}
              {canConfirm ? (
                <Button variant="ghost" className="min-h-11" disabled={confirming || checking} aria-label={`Not paid on the Terminal — ${dogName}`}
                  onClick={(e) => { e.stopPropagation(); void confirmNotPaid(); }}>
                  Not paid on the Terminal
                </Button>
              ) : null}
            </div>
          ) : null}
          {canConfirm && confirmFailed ? (
            <p role="alert" className="m-0 mt-2 text-[13.5px] font-semibold text-brand-coral-text">
              That wasn't saved. Try again.
            </p>
          ) : null}
        </div>
      ) : pendingLookup ? (
        <div role="status">
          {terminal.holdCheck === "loading" ? "Checking for an earlier card payment…" : <>
            Couldn’t check for an earlier card payment. Do not take another payment.{" "}
            <Button variant="link" onClick={terminal.refresh}>Check again</Button>
          </>}
        </div>
      ) : null}
      {hideButtons ? null : (<>
      {step === "adjust" ? (
        <div data-checkout-editor className="mb-2 flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-1.5 text-[15px] font-semibold" style={{ color: tone.ink }}>
            <span>£</span>
            <Input
              aria-label={`Amount to take — ${dogName}`}
              aria-describedby={hasComma ? formatHintId : undefined}
              inputMode="decimal"
              value={text}
              invalid={!isTakeableAmount(amount)}
              onChange={(e) => setText(e.target.value)}
              onClick={(e) => e.stopPropagation()}
              className="min-h-11 w-24"
            />
          </label>
          {CHECKOUT_AMOUNT_STEPS.map((delta) => (
            <button
              key={delta}
              type="button"
              aria-label={`${nudgeLabel(delta)} — ${dogName}`}
              disabled={busy}
              onClick={(e) => {
                e.stopPropagation();
                setText(fieldText(adjustCheckoutAmount(current, delta)));
              }}
              className={`${BASE} flex-none border-[1.5px]`}
              style={styleFor("default", tone)}
            >
              {nudgeLabel(delta)}
            </button>
          ))}
          {hasComma ? (
            <p id={formatHintId} className="m-0 w-full text-[13.5px]" style={{ color: tone.meta }}>
              Use a full stop for pence, for example 4.25.
            </p>
          ) : note ? (
            <p data-checkout-note className="m-0 w-full text-[13.5px]" style={{ color: tone.meta }}>{note}</p>
          ) : null}
        </div>
      ) : null}
      <div data-checkout-buttons className="flex flex-wrap gap-2">
        {buttons.map((button) => (
          <button
            key={button.id}
            type="button"
            aria-label={button.method === "card" && viaTerminal
              ? `${button.label} on the Terminal — ${dogName}`
              : `${button.label} — ${dogName}`}
            title={button.method === "card" && viaTerminal ? "Sends the amount to the card Terminal" : undefined}
            disabled={busy || !!button.disabled}
            aria-busy={busy || undefined}
            onClick={(e) => {
              e.stopPropagation();
              press(button);
            }}
            className={`${BASE} ${KIND_CLASS[button.kind]}`}
            style={styleFor(button.kind, tone)}
          >
            {button.label}
          </button>
        ))}
        {viaTerminal && attemptKind === "notTaken" && takenNow() != null ? (
          <Button
            variant="link"
            className="min-h-11"
            aria-label={`Card taken another way — ${dogName}`}
            disabled={busy}
            onClick={(e) => {
              e.stopPropagation();
              cardTakenAnotherWay();
            }}
          >
            Card taken another way
          </Button>
        ) : null}
      </div>
      </>)}
    </div>
  );
}
