import { useCallback, useEffect, useState } from "react";
import { logger } from "../../lib/logger";
import { customerReadError } from "../../supabase/customerReadError";
import { UNKNOWN_PORTAL_POLICY, type CustomerPortalPolicy } from "../../supabase/customerBookingRules";
import type { WizardClient } from "./wizardClient";

// Unknown retains one calendar page for browsing. It is never evidence of
// the salon's horizon or permission to cancel, reschedule or book.
export function usePortalPolicy(wizard: WizardClient, humanId: string) {
  const ready = wizard.connected && wizard.readyFor(humanId);
  const [result, setResult] = useState<{ humanId: string; policy: CustomerPortalPolicy; error?: string }>();
  const [attempt, setAttempt] = useState(0);
  const retry = useCallback(() => setAttempt(n => n + 1), []);

  useEffect(() => {
    setResult(undefined);
    if (!ready) return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;
    const delays = [500, 1500];

    async function load(index: number) {
      if (cancelled || !wizard.readyFor(humanId)) return;
      try {
        let failure: unknown;
        const policy = await wizard.resolvePortalPolicy(error => { failure = error; });
        if (failure) throw failure;
        if (!cancelled) setResult({ humanId, policy });
      } catch (err) {
        if (cancelled) return;
        const { kind, message } = customerReadError(err);
        if (kind === "network" && index < delays.length) {
          timer = setTimeout(() => void load(index + 1), delays[index]);
          return;
        }
        if (kind === "network") {
          window.addEventListener("online", retry, { once: true });
        } else if (kind !== "expired") {
          logger.error("Failed to fetch customer booking rules", new Error(kind), {
            tags: { component: "BookingWizard", op: "current_customer_booking_rules" },
          });
        }
        setResult({ humanId, policy: UNKNOWN_PORTAL_POLICY, error: message });
      }
    }
    void load(0);
    return () => {
      cancelled = true;
      clearTimeout(timer);
      window.removeEventListener("online", retry);
    };
  }, [wizard, ready, humanId, attempt, retry]);

  const current = ready && result?.humanId === humanId ? result : undefined;
  return {
    policy: current?.policy ?? UNKNOWN_PORTAL_POLICY,
    pending: ready && !current,
    error: current?.error,
    retry,
  };
}
