import { useState } from "react";
import { PiggyBank } from "lucide-react";
import { useDepositSettings } from "../../../supabase/hooks/useDepositSettings";
import { DEFAULT_DEPOSIT_AMOUNT } from "../../../engine/bookingRules";
import { isAwaitingDeposit } from "../../../engine/deposits";

// Awaiting-deposit panel on the booking detail modal. Renders only while
// the booking is awaiting (isAwaitingDeposit); shows amount, reference and
// due time plus a copy-ready WhatsApp line. The database stamps receipt time.

function formatDue(dueBy) {
  if (!dueBy) return null;
  return new Date(dueBy).toLocaleString("en-GB", {
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function DepositSection({ booking, onMarkReceived }) {
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);
  const awaiting = isAwaitingDeposit(booking);
  const { bank } = useDepositSettings(awaiting);

  if (!awaiting) return null;

  const amount = booking.depositAmount ?? DEFAULT_DEPOSIT_AMOUNT;
  const dueLabel = formatDue(booking.depositDueBy);
  const pasteLine =
    [
      `To hold your booking, please send the £${amount} deposit`,
      bank
        ? `to ${bank.accountName}, sort code ${bank.sortCode}, account ${bank.accountNumber}`
        : null,
      booking.depositReference ? `with reference ${booking.depositReference}` : null,
      dueLabel ? `by ${dueLabel}` : null,
    ]
      .filter(Boolean)
      .join(" ") +
    ". If you cancel at least 24 hours before your appointment, you can choose a full refund of your deposit or credit on your account. With less notice, or if you don't show, we'll normally keep it.";

  const copyLine = async () => {
    try {
      await navigator.clipboard?.writeText(pasteLine);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable — the text is on screen to copy by hand */
    }
  };

  const markReceived = async () => {
    if (!onMarkReceived || saving) return;
    setSaving(true);
    try {
      await onMarkReceived({ payment: "Deposit Paid", depositAmount: amount, depositMethod: "bank_transfer" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <section
      aria-label="Deposit"
      className="rounded-tile px-3 py-3 mb-3 bg-feedback-warning-tint border border-brand-mustard-tint"
    >
      <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-feedback-warning-ink m-0">
        <PiggyBank size={13} strokeWidth={2.4} aria-hidden="true" />
        Awaiting deposit
      </p>
      <p className="text-sm font-bold text-feedback-warning-ink mt-1.5 mb-0">
        £{amount} · reference{" "}
        <span className="font-mono tracking-wide">{booking.depositReference}</span>
        {dueLabel ? <span className="font-semibold"> · due {dueLabel}</span> : null}
      </p>
      <div className="flex flex-wrap gap-2 mt-3">
        <button
          type="button"
          onClick={copyLine}
          className="min-h-11 px-3 rounded-lg border border-brand-mustard-tint bg-white text-xs font-bold text-feedback-warning-ink cursor-pointer transition-all hover:bg-feedback-warning-tint font-[inherit]"
        >
          {copied ? "Copied!" : "Copy WhatsApp message"}
        </button>
        {onMarkReceived && (
          <button
            type="button"
            disabled={saving || !(amount > 0)}
            onClick={markReceived}
            className="min-h-11 px-3 rounded-lg border border-emerald-300 bg-white text-xs font-bold text-emerald-800 cursor-pointer transition-all hover:bg-emerald-50 disabled:cursor-wait disabled:opacity-60 font-[inherit]"
          >
            {saving ? "Recording…" : "Deposit received"}
          </button>
        )}
      </div>
    </section>
  );
}
