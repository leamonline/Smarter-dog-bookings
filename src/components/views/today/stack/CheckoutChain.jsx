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
// Temporary payment containment: only the existing manual payment buttons
// are offered, after an exact per-booking recovery lookup. Never collect
// again on an unresolved attempt, including after staff looked at the reader.
//
// The rules live in engine/dayStack.ts; this renders them and remembers
// whether the editor is open and what is in it.
import { useState, useCallback, useEffect, useId, useRef } from "react";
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
import { isTerminalAttemptOpen, terminalHeadline } from "../../../../engine/squareTerminal";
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
  const attempt = terminal && bookingId ? terminal.attemptFor(bookingId) : null;
  const onTerminal = isTerminalAttemptOpen(attempt);
  const attemptKind = attempt?.phase.kind ?? null;
  // Paid on the Terminal: the card leaves for Collected as soon as the
  // booking update arrives, so no pay buttons in the meantime.
  const needsCheck = !!terminal?.requiresPaymentCheck;
  const noMoney = (amountDue ?? 0) <= 0;
  const [verified, setVerified] = useState(null);
  const checkSerial = useRef(0);
  const collecting = useRef(false);
  const checkPayment = terminal?.checkPayment;
  const refreshPayment = useCallback(async () => {
    const token = ++checkSerial.current;
    setVerified({bookingId,result:"checking"});
    let result = "unknown";
    try { if (checkPayment) result=await checkPayment(bookingId); } catch { /* fail closed */ }
    if (token !== checkSerial.current) return "unknown";
    setVerified({bookingId,result});
    return result;
  },[bookingId,checkPayment]);
  const invalidateCheck = useCallback(() => { ++checkSerial.current; }, []);
  useEffect(()=>{
    if(!needsCheck)return undefined;
    void refreshPayment();
    const onReturn=()=>{if(document.visibilityState!=="hidden")void refreshPayment();};
    window.addEventListener("focus",onReturn);document.addEventListener("visibilitychange",onReturn);
    return()=>{invalidateCheck();window.removeEventListener("focus",onReturn);document.removeEventListener("visibilitychange",onReturn);};
  },[needsCheck,refreshPayment,amountDue,invalidateCheck]);
  const verifiedResult=verified?.bookingId===bookingId?verified.result:null;
  const verifiedReady=!needsCheck || verifiedResult==="clear" || (noMoney&&verifiedResult==="paid");
  const hideButtons=onTerminal || (!noMoney&&(attemptKind==="paid"||attemptKind==="paidTwice")) || !verifiedReady;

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

  const press = useCallback(async (button) => {
    const target = nextCheckoutStep(button.id);
    if (target === "done") {
      const taken = button.method ? takenNow() : null;
      if (button.method && taken == null) return;
      if (collecting.current || onTerminal || !verifiedReady) return;
      collecting.current=true;
      try {
        if(needsCheck){
          const current=await refreshPayment();
          if(current!=="clear" && !(current==="paid"&&!button.method&&noMoney))return;
        }
        await onCollect({ method: button.method ?? null, amountDue: taken ?? 0 });
      } finally {collecting.current=false;}
      return;
    }
    if (target === "adjust") setText(fieldText(amountDue ?? 0));
    setStep(target);
    onStepChange?.(target);
  }, [amountDue,onCollect,onStepChange,takenNow,onTerminal,verifiedReady,needsCheck,refreshPayment,noMoney]);

  const buttons = checkoutChain({ step, amountDue, amount: step === "adjust" ? amount ?? NaN : null });
  const note = step === "adjust" ? checkoutAmountNote(amountDue, amount) : null;
  const current = amount ?? amountDue ?? 0;


  const [checking, setChecking] = useState(false);
  const rechecking = useRef(false);
  const checkAgain = async () => {
    if (rechecking.current) return;
    rechecking.current = true;
    setChecking(true);
    try {
      await terminal.checkAgain(bookingId);
      await refreshPayment();
    } finally {
      setChecking(false);
      rechecking.current = false;
    }
  };

  return (
    <div data-checkout-chain data-checkout-step={onTerminal ? "terminal" : step ?? "pay"} className="mt-3.5">
      {attempt ? (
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
              Do not take another payment until the provider confirms what happened. Check the Terminal, then press Check again.
            </p>
          ) : null}
          {attemptKind === "waiting" || attemptKind === "unknown" || attemptKind === "timedOut" ? (
            <div className="mt-2 flex flex-wrap gap-2">
              {attemptKind === "unknown" || attemptKind === "timedOut" ? (
                <Button variant="ghost" className="min-h-11" disabled={checking} aria-label={`Check again — ${dogName}`}
                  onClick={(e) => { e.stopPropagation(); void checkAgain(); }}>
                  Check again
                </Button>
              ) : null}
              {attempt.canCancel === true ? (
                <Button variant="ghost" className="min-h-11" aria-label={`Cancel card payment — ${dogName}`}
                  onClick={(e) => { e.stopPropagation(); void terminal.cancel(bookingId); }}>
                  Cancel card payment
                </Button>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : null}
      {needsCheck && !verifiedReady && !onTerminal && (
        <div role="status" className="mb-2">
          {verifiedResult==="checking"||verifiedResult===null ? "Checking payment status…" :
            verifiedResult==="paid" ? "Payment already recorded." :
            <Button variant="ghost" aria-label={`Check payment status — ${dogName}`} onClick={(e)=>{e.stopPropagation();void refreshPayment();}}>Check payment status</Button>}
        </div>
      )}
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
            aria-label={`${button.label} — ${dogName}`}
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
      </div>
      </>)}
    </div>
  );
}
