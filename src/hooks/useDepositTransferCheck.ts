import { useRef, useState } from "react";
import { verifyMissingTransfer } from "../supabase/repositories/depositReviewRepo";

export function useDepositTransferCheck(id: string, kind: string) {
  const submitting = useRef(false);
  const [checked, setChecked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState("");
  const final = kind === "deposit_bank_final";
  const needsCheck = final || kind === "deposit_bank_initial";

  async function submit() {
    if (!needsCheck || !checked || submitting.current || result) return;
    submitting.current = true;
    setBusy(true);
    try {
      const outcome = await verifyMissingTransfer(id, final ? "bank_final" : "bank_initial");
      setResult(outcome === "released" ? "Slot released. Verify the diary." :
        outcome === "queued" ? "Reminder queued. Check delivery before further contact." :
        "Status changed. Refresh and check the booking and payment before acting.");
    } catch {
      setResult("Result unknown. Refresh and check the booking before taking further action.");
    } finally {
      setBusy(false);
    }
  }

  return { checked, setChecked, busy, result, final, needsCheck, submit };
}
