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
// The rules live in engine/dayStack.ts; this renders them and remembers
// whether the editor is open and what is in it.
import { useState, useCallback, useId } from "react";
import { Input } from "../../../ui/Input.jsx";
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

export function CheckoutChain({ amountDue, tone, dogName, busy = false, onCollect, onStepChange }) {
  const [step, setStep] = useState(null);
  const [text, setText] = useState("");
  const amount = step === "adjust" ? parseCheckoutAmount(text) : null;
  const formatHintId = useId();
  const hasComma = step === "adjust" && text.includes(",");

  const press = useCallback((button) => {
    const target = nextCheckoutStep(button.id);
    if (target === "done") {
      const taken = button.method
        ? checkoutAmount({ amountDue, amount: step === "adjust" ? amount ?? NaN : null })
        : null;
      if (button.method && taken == null) return;
      onCollect({ method: button.method ?? null, amountDue: taken ?? 0 });
      return;
    }
    if (target === "adjust") setText(fieldText(amountDue ?? 0));
    setStep(target);
    onStepChange?.(target);
  }, [amount, amountDue, onCollect, onStepChange, step]);

  const buttons = checkoutChain({ step, amountDue, amount: step === "adjust" ? amount ?? NaN : null });
  const note = step === "adjust" ? checkoutAmountNote(amountDue, amount) : null;
  const current = amount ?? amountDue ?? 0;

  return (
    <div data-checkout-chain data-checkout-step={step ?? "pay"} className="mt-3.5">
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
    </div>
  );
}
