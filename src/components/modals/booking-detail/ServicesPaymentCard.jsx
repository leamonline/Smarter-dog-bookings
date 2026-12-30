import { useTerminalReviews } from "../../../supabase/hooks/useTerminalReviews";
import { TerminalReviewList } from "../../views/TerminalReviews";
import { Scissors } from "lucide-react";
import { PanelShell } from "../shell/index.js";
import { PaymentStateSection } from "./PaymentStateSection.jsx";
import { PaymentHistoryPanel } from "./PaymentHistoryPanel.jsx";
import { ServicesAddonsCard } from "./ServicesAddonsCard.jsx";

export function ServicesPaymentCard({
  booking,
  isEditing,
  editData,
  setEditData,
  setSaveError,
  dogData,
  allowedServices,
  sizeTheme,
  pricing,
  activeAddons,
  onUpdate,
  currentDateStr,
  onPaymentRestored,
}) {
  const reviews = useTerminalReviews(booking.id || "");
  const protectedReceipt = reviews.rows?.length !== 0;
  return (
    <PanelShell
      eyebrow="Services & payment"
      icon={Scissors}
      accent={pricing.isPaidInFull ? "emerald" : "teal"}
      className="mb-3"
    >
      <ServicesAddonsCard
        booking={booking}
        isEditing={isEditing}
        editData={editData}
        setEditData={setEditData}
        setSaveError={setSaveError}
        dogData={dogData}
        allowedServices={allowedServices}
        sizeTheme={sizeTheme}
        pricing={pricing}
        activeAddons={activeAddons}
        bookingDate={booking._bookingDate || currentDateStr}
        embedded
      />
      {!isEditing && (
        <div className="flex items-center justify-between py-3 border-t border-slate-200">
          <span className="text-xs font-bold uppercase tracking-[0.08em] text-slate-500">
            Total
          </span>
          <span className="text-[20px] font-extrabold text-brand-ink tabular-nums">
            £{pricing.subtotal}
          </span>
        </div>
      )}
      <TerminalReviewList feed={reviews} onReviewed={() => onPaymentRestored?.()} />
      {(!protectedReceipt || booking.payment === "Paid in Full") && <PaymentStateSection
        booking={booking}
        isEditing={isEditing && !protectedReceipt}
        editData={editData}
        setEditData={setEditData}
        pricing={pricing}
        onUpdate={protectedReceipt ? undefined : onUpdate}
        currentDateStr={currentDateStr}
      />}
      {!isEditing && booking.id && (
        <PaymentHistoryPanel protectedReceipt={protectedReceipt} bookingId={booking.id} currentPrice={pricing.subtotal} onRestored={onPaymentRestored} />
      )}
    </PanelShell>
  );
}
