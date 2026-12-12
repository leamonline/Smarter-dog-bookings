import { useEffect, useState } from "react";
import { logger } from "../../lib/logger";
import type { WizardClient } from "./wizardClient";

/**
 * Whether THIS owner must pay a deposit to hold the appointment. Fetched by
 * the wizard rather than read out of SlotSelection because a restored draft
 * can land straight on step 5 without step 4 ever mounting.
 *
 * null = not established, in which case step 5 says nothing about deposits.
 * Best-effort and fail-open: the DB stamping trigger remains the authority, so
 * a missing flag is not evidence that no deposit is due.
 */
export function useDepositRequirement(wizard: WizardClient, humanId: string): boolean | null {
  const [depositRequired, setDepositRequired] = useState<boolean | null>(null);

  useEffect(() => {
    let cancelled = false;
    if (!wizard.connected) return;
    void wizard.getBookingRules(humanId)
      .then((rules) => {
        if (!cancelled && rules) setDepositRequired(rules.depositRequired);
      })
      .catch((rulesError) => {
        logger.error("Failed to fetch per-human booking rules", rulesError, {
          tags: { component: "BookingWizard", op: "get_booking_rules" },
        });
      });
    return () => { cancelled = true; };
  }, [humanId, wizard]);

  return depositRequired;
}
