import { useEffect, useState } from "react";
import { logger } from "../../lib/logger";
import { UNKNOWN_PORTAL_POLICY, type CustomerPortalPolicy } from "../../supabase/customerBookingRules";
import type { WizardClient } from "./wizardClient";

/**
 * The customer-visible booking policy (horizon, change deadline, whether
 * cancelling is allowed). Advisory UI configuration only: it starts as the
 * legacy 28-day "unknown" policy and stays there for a missing client, an RPC
 * failure, or an unmounted wizard, so a transient read never blocks a booking.
 *
 * The booking horizon is `policy.horizonDays`; there is no separate state for
 * it, because the unknown policy already carries the legacy 28 days.
 */
export function usePortalPolicy(wizard: WizardClient): CustomerPortalPolicy {
  const [portalPolicy, setPortalPolicy] = useState<CustomerPortalPolicy>(UNKNOWN_PORTAL_POLICY);

  useEffect(() => {
    let cancelled = false;
    if (!wizard.connected) return;
    void wizard.resolvePortalPolicy((rpcError) => {
      logger.error("Failed to fetch customer booking rules", rpcError, {
        tags: { component: "BookingWizard", op: "current_customer_booking_rules" },
      });
    }).then((policy) => {
      if (cancelled) return;
      setPortalPolicy(policy);
    }).catch((rpcError) => {
      logger.error("Failed to fetch customer booking rules", rpcError, {
        tags: { component: "BookingWizard", op: "current_customer_booking_rules" },
      });
    });
    return () => { cancelled = true; };
  }, [wizard]);

  return portalPolicy;
}
