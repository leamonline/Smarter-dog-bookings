import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { recoverBooking, type PendingBooking } from "../../../engine/bookingRecovery";
import type { SavedBooking } from "../../../engine/bookingReceipt";
import { useCustomerBookingWizard } from "../../../supabase/hooks/useCustomerBookingWizard";
import { clearFunnelSession } from "../../../lib/funnelSession";
import { SavedBookingReceipt } from "./SavedBookingReceipt";

export function BookingRecovery({ pending, onComplete }: {
  pending: PendingBooking;
  onComplete: () => void;
}) {
  const wizard = useCustomerBookingWizard();
  const navigate = useNavigate();
  const [checking, setChecking] = useState(false);
  const [message, setMessage] = useState("We couldn’t confirm your booking.");
  const [saved, setSaved] = useState<SavedBooking | null>(null);

  const active = useRef(false);
  useEffect(() => {
    active.current = true;
    return () => { active.current = false; };
  }, []);

  async function check() {
    if (checking) return;
    setChecking(true);
    try {
      const rows = await wizard.recoveryDay(pending.humanId, pending.date);
      if (!active.current) return;
      const bookingIds = recoverBooking(pending, rows);
      if (!bookingIds) {
        setMessage("We couldn’t find one appointment matching all your choices.");
        return;
      }
      const receipt = { humanId: pending.humanId, bookingIds, dogIds: pending.lines.map(line => line.dogId) };
      setSaved(receipt);
      clearFunnelSession();
      void navigate(".", { replace: true, state: { savedBooking: receipt } });
    } catch {
      setMessage("We couldn’t check your appointments. Please check again.");
    } finally {
      setChecking(false);
    }
  }

  if (saved) return <SavedBookingReceipt saved={saved} onComplete={onComplete} />;
  return (
    <section className="portal-card">
      <div role="alert" className="portal-alert portal-alert--info">{message}</div>
      <p>Your booking may have gone through. Check your appointments or contact the salon before booking again.</p>
      <button type="button" className="portal-btn portal-btn--cta" disabled={checking} onClick={check}>
        {checking ? "Checking…" : "Check appointments"}
      </button>
      <button type="button" className="portal-btn portal-btn--secondary" onClick={onComplete}>Back to appointments</button>
    </section>
  );
}
