import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { BrandStripe } from "../../ui/BrandStripe.jsx";

// Gives every terminal screen (booked / waitlisted / request sent / invalid
// reschedule) the same branded backdrop as the rest of the wizard — without
// it these screens fell back to the plain page background, breaking
// continuity right at the flow's emotional high point.
export function SuccessShell({ children }: { children: ReactNode }) {
  return (
    <div className="booking-wizard">
      <BrandStripe />
      {children}
    </div>
  );
}

// The one way off every terminal screen. It used to be four copies of the
// same button, one per screen.
export function BackToDashboardButton({ onClick }: { onClick: () => void }) {
  return (
    <button onClick={onClick} className="wizard-btn wizard-btn--primary">
      Back to dashboard
      <ArrowRight size={16} aria-hidden="true" />
    </button>
  );
}
