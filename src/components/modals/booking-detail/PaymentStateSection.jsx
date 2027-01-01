import { useState } from "react";
import { BOOKING_STATUS, PAYMENT_METHODS, paymentMethodLabel } from "../../../constants/salon";
import { useToast } from "../../../contexts/ToastContext.jsx";
import { buildMarkPaidPatch, hasUnknownDeposit, validateDepositAmount } from "../../../engine/bookingRules";
import { Select } from "../../ui";
import { DetailRow, FinanceLabel, MODAL_INPUT_CLS } from "./shared.jsx";

const PAYMENT_CONTROL_CLS = `${MODAL_INPUT_CLS} min-h-11 focus-visible:ring-2 focus-visible:ring-brand-teal focus-visible:ring-offset-2`;

export function PaymentStateSection({
  booking,
  isEditing,
  editData,
  setEditData,
  pricing,
  onUpdate,
  currentDateStr,
}) {
  const toast = useToast();
  const [savingMethod, setSavingMethod] = useState(null);
  const subtotal = Number(pricing?.subtotal) || 0;
  const maximumDeposit = Math.max(0, Math.round((subtotal - 0.01) * 100) / 100);
  const depositValidationError = validateDepositAmount(
    editData?.payment,
    editData?.depositAmount,
    subtotal,
  );

  if (isEditing) {
    return (
      <div data-testid="payment-state" data-priority="normal">
        <DetailRow
          label={<FinanceLabel text="Payment Status" />}
          value={editData.payment}
          editNode={
            <select
              aria-label="Payment status"
              value={editData.payment}
              onChange={(event) => {
                const payment = event.target.value;
                setEditData((previous) => ({
                  ...previous,
                  payment,
                  paidAmount: payment === "Paid in Full" ? pricing.amountDue : null,
                  depositAmount: payment === "Due at Pick-up" ? null : previous.depositAmount,
                  depositMethod: payment === "Due at Pick-up" ? null : previous.depositMethod,
                }));
              }}
              className={PAYMENT_CONTROL_CLS}
            >
              <option value="Due at Pick-up">Due at Pick-up</option>
              <option value="Deposit Paid" disabled={subtotal <= 0}>
                Deposit Paid
              </option>
              <option
                value="Paid in Full"
                disabled={editData.payment !== "Paid in Full" && (Boolean(depositValidationError) || !(pricing.amountDue > 0))}
              >
                Paid in Full
              </option>
            </select>
          }
          isEditing
        />
        {editData.payment === "Paid in Full" && (
          <>
            <DetailRow
              label={<FinanceLabel text="Paid By" />}
              value={paymentMethodLabel(editData.paymentMethod) || "—"}
              editNode={
                <select
                  aria-label="Paid by"
                  value={editData.paymentMethod ?? ""}
                  onChange={(event) =>
                    setEditData((previous) => ({
                      ...previous,
                      paymentMethod: event.target.value || null,
                    }))
                  }
                  className={PAYMENT_CONTROL_CLS}
                >
                  <option value="">Unknown</option>
                  {PAYMENT_METHODS.map((method) => (
                    <option key={method.id} value={method.id}>
                      {method.label}
                    </option>
                  ))}
                </select>
              }
              isEditing
            />
            <DetailRow
              label={<FinanceLabel text="Amount Taken" />}
              value={`£${editData.paidAmount ?? ""}`}
              editNode={
                <div className="flex items-center gap-1.5">
                  <span className="font-semibold">£</span>
                  <input
                    aria-label="Amount taken"
                    type="number"
                    min="0"
                    step="0.01"
                    value={editData.paidAmount ?? ""}
                    onChange={(event) =>
                      setEditData((previous) => ({
                        ...previous,
                        paidAmount: event.target.value === "" ? null : Number(event.target.value),
                      }))
                    }
                    className="min-h-11 w-20 px-3 py-2 rounded-lg border border-slate-200 text-body outline-none font-inherit text-slate-800 box-border focus-visible:ring-2 focus-visible:ring-brand-teal focus-visible:ring-offset-2"
                  />
                </div>
              }
              isEditing
            />
          </>
        )}
        {editData.payment === "Deposit Paid" && (
          <DetailRow
            label={<FinanceLabel text="Deposit Amount" />}
            value={editData.depositAmount == null ? "Unknown" : `£${editData.depositAmount}`}
            editNode={
              <div className="flex flex-col items-end gap-1">
                <div className="flex items-center gap-1.5">
                  <span className="font-semibold">£</span>
                  <input
                    aria-label="Deposit amount"
                    aria-invalid={depositValidationError ? "true" : undefined}
                    aria-describedby={depositValidationError ? "deposit-amount-error" : undefined}
                    type="number"
                    min="0"
                    max={maximumDeposit}
                    step="0.01"
                    value={editData.depositAmount ?? ""}
                    onChange={(event) =>
                      setEditData((previous) => ({
                        ...previous,
                        depositAmount: event.target.value === "" ? null : Number(event.target.value),
                      }))
                    }
                    className="min-h-11 w-20 px-3 py-2 rounded-lg border border-slate-200 text-body outline-none font-inherit text-slate-800 box-border focus-visible:ring-2 focus-visible:ring-brand-teal focus-visible:ring-offset-2"
                  />
                </div>
                {depositValidationError && (
                  <p id="deposit-amount-error" className="text-xs font-semibold text-brand-coral text-right">
                    {depositValidationError}
                  </p>
                )}
              </div>
            }
            isEditing
          />
        )}
        {editData.payment === "Deposit Paid" && booking.payment !== "Deposit Paid" && (
          <p className="text-xs text-slate-700">Save the deposit when you receive it so it has its own receipt date.</p>
        )}
        {(editData.payment === "Deposit Paid" || (editData.payment === "Paid in Full" && editData.depositAmount > 0)) && (
          <DetailRow
            label={<FinanceLabel text="Deposit method" />}
            value={paymentMethodLabel(editData.depositMethod) || "Unknown"}
            editNode={
              <Select
                aria-label="Deposit method"
                value={editData.depositMethod ?? ""}
                onChange={(event) => setEditData((previous) => ({
                  ...previous,
                  depositMethod: event.target.value || null,
                }))}
                className="min-h-11"
              >
                <option value="">Unknown</option>
                {PAYMENT_METHODS.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
              </Select>
            }
            isEditing
          />
        )}
      </div>
    );
  }

  const isPaid = (booking.payment || "Due at Pick-up") === "Paid in Full";
  const isReady = booking.status === BOOKING_STATUS.READY_FOR_COLLECTION;
  const depositPaid = booking.depositAmount;
  const checkDeposit = hasUnknownDeposit(booking);
  const hasRecordedDeposit = (isPaid || booking.payment === "Deposit Paid") && depositPaid > 0;
  const amountToCollect = pricing.amountDue;
  const hasBalanceToCollect = !checkDeposit && amountToCollect > 0;
  const paidAmount = booking.paidAmount;
  const checkReceipt = isPaid && paidAmount != null &&
    Math.round((paidAmount + (depositPaid ?? 0)) * 100) !== Math.round(subtotal * 100);

  const markPaid = async (methodId) => {
    if (!onUpdate || savingMethod || !hasBalanceToCollect) return;
    setSavingMethod(methodId);
    try {
      const result = await onUpdate(
        {
          ...booking,
          ...buildMarkPaidPatch(
            { ...booking, bookingDate: booking._bookingDate || currentDateStr },
            methodId,
            amountToCollect,
          ),
        },
        currentDateStr,
        currentDateStr,
      );
      if (result !== null) toast.show("Payment recorded", "success");
    } catch {
      toast.show("Couldn't record payment — try again", "error");
    } finally {
      setSavingMethod(null);
    }
  };

  return (
    <div
      data-testid="payment-state"
      data-priority={isReady && !isPaid ? "high" : "normal"}
      aria-busy={savingMethod ? "true" : undefined}
      className={`rounded-tile px-3 py-3 ${isPaid ? "bg-emerald-50" : "bg-feedback-warning-tint"}`}
    >
      {isPaid ? (
        <>
          {hasRecordedDeposit && (
            <p className="text-sm font-semibold text-emerald-800">
              Deposit £{depositPaid} · {paymentMethodLabel(booking.depositMethod) || "Method unknown"}
            </p>
          )}
          <p className="text-sm font-bold text-emerald-800">
            {paidAmount == null
              ? "Paid in full · amount not recorded"
              : checkReceipt ? `Recorded payment £${paidAmount}`
                : hasRecordedDeposit ? `Balance collected £${paidAmount}` : `Paid £${paidAmount}`}
            {paymentMethodLabel(booking.paymentMethod)
              ? ` · ${paymentMethodLabel(booking.paymentMethod)}`
              : " · Method unknown"}
          </p>
          {checkReceipt && (
            <p className="text-sm font-semibold text-feedback-warning-ink">
              Check the receipts. The recorded amounts differ from the current price.
            </p>
          )}
        </>
      ) : checkDeposit ? (
        <p className="text-sm font-bold text-feedback-warning-ink">Check the deposit amount before taking payment.</p>
      ) : (
        <>
          <p className="text-sm font-bold text-feedback-warning-ink">
            {hasRecordedDeposit && !hasBalanceToCollect
              ? `£${depositPaid} deposit paid · no balance to collect`
              : hasRecordedDeposit
                ? `£${depositPaid} paid · £${amountToCollect} to pay`
              : `£${amountToCollect} to pay`}
          </p>
          {hasRecordedDeposit && booking.depositMethod && (
            <p className="text-xs text-slate-700">Deposit method · {paymentMethodLabel(booking.depositMethod)}</p>
          )}
          {onUpdate && hasBalanceToCollect && (
            <div className="grid grid-cols-3 gap-2 mt-3">
              {PAYMENT_METHODS.map((method) => (
                <button
                  key={method.id}
                  type="button"
                  aria-label={`Record £${amountToCollect} ${method.label.toLowerCase()} payment`}
                  disabled={Boolean(savingMethod)}
                  onClick={() => markPaid(method.id)}
                  className="min-h-11 px-2 rounded-lg border border-emerald-300 bg-white text-xs font-bold text-emerald-800 cursor-pointer transition-all hover:bg-emerald-50 disabled:cursor-wait disabled:opacity-60 font-[inherit]"
                >
                  {savingMethod === method.id ? "Recording…" : method.label}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
