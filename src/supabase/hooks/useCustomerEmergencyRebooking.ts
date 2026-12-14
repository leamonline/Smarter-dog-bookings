import { useCallback, useEffect, useState } from "react";
import { supabase } from "../client";
import { isEmergencyRebookingEnabled } from "../../lib/emergencyRebookingFlag";
import { logger } from "../../lib/logger";
import {
  resolveDemoCustomerInvitation,
  submitDemoCustomerChoice,
  type CustomerInvitationResolution,
  type RebookAllocation,
} from "../../engine/emergencyRebooking";

async function postInviteEndpoint(payload: Record<string, unknown>) {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
  const anonKey =
    import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY;
  if (!supabaseUrl) {
    throw new Error("Customer booking endpoint is unavailable.");
  }

  const response = await fetch(`${supabaseUrl}/functions/v1/emergency-rebooking-invite`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(anonKey ? { apikey: anonKey } : {}),
    },
    body: JSON.stringify(payload),
  });

  let body: Record<string, unknown>;
  try {
    body = (await response.json()) as Record<string, unknown>;
  } catch {
    body = {};
  }

  if (response.status === 404 || body.status === "unavailable") {
    return { status: "unavailable" } as CustomerInvitationResolution;
  }

  if (!response.ok) {
    const errMsg =
      typeof body.error === "string" && body.error
        ? body.error
        : response.status === 429
          ? "Too many attempts right now. Please wait a few minutes and try again."
          : "We could not save your choice. Please try again.";
    throw new Error(errMsg);
  }

  return body as unknown as CustomerInvitationResolution;
}

export function useCustomerEmergencyRebooking(
  token: string,
  options: { enabledOverride?: boolean } = {},
) {
  const enabled = options.enabledOverride ?? isEmergencyRebookingEnabled();
  const isLive = Boolean(supabase);

  const [resolution, setResolution] = useState<CustomerInvitationResolution | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    if (!enabled || !token) {
      setResolution({ status: "unavailable" });
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      if (isLive) {
        const data = await postInviteEndpoint({ action: "resolve", token });
        setResolution(data);
      } else {
        const demo = resolveDemoCustomerInvitation(token, {}, {});
        setResolution(demo);
      }
    } catch (err) {
      logger.error("useCustomerEmergencyRebooking.load failed", err);
      setError(err instanceof Error ? err.message : "Could not load your invitation.");
      setResolution({ status: "unavailable" });
    } finally {
      setLoading(false);
    }
  }, [enabled, isLive, token]);

  useEffect(() => {
    void load();
  }, [load]);

  const submitRebook = useCallback(
    async (targetDate: string, allocations: RebookAllocation[], idempotencyKey: string) => {
      if (!enabled || !token) {
        setResolution({ status: "unavailable" });
        return null;
      }
      setSubmitting(true);
      setError(null);
      try {
        if (isLive) {
          const data = (await postInviteEndpoint({
            action: "rebook",
            token,
            idempotencyKey,
            targetDate,
            allocations,
          })) as unknown as {
            status?: string;
            replacementDate?: string;
            replacementSlots?: string[];
          };
          if (data.status === "unavailable") {
            setResolution({ status: "unavailable" });
            return data;
          }
          setResolution((prev) =>
            prev && prev.status === "active"
              ? {
                  status: "rebooked",
                  closureDate: prev.closureDate,
                  reasonCode: prev.reasonCode,
                  customerFirstName: prev.customerFirstName,
                  originalLines: prev.lines,
                  replacementDate: data.replacementDate ?? targetDate,
                  replacementSlots: data.replacementSlots ?? allocations.map((a) => a.slot),
                  displacementState: "rebooked_by_customer",
                }
              : prev,
          );
          return data;
        }

        const demoRes = submitDemoCustomerChoice({
          token,
          action: "rebook",
          targetDate,
          allocations,
        });
        setResolution((prev) =>
          prev && prev.status === "active"
            ? {
                status: "rebooked",
                closureDate: prev.closureDate,
                reasonCode: prev.reasonCode,
                customerFirstName: prev.customerFirstName,
                originalLines: prev.lines,
                replacementDate: demoRes.replacementDate ?? targetDate,
                replacementSlots: demoRes.replacementSlots ?? allocations.map((a) => a.slot),
                displacementState: "rebooked_by_customer",
              }
            : prev,
        );
        return demoRes;
      } catch (err) {
        logger.error("useCustomerEmergencyRebooking.submitRebook failed", err);
        setError(err instanceof Error ? err.message : "Could not confirm your new appointment.");
        return null;
      } finally {
        setSubmitting(false);
      }
    },
    [enabled, isLive, token],
  );

  const submitDeclineDates = useCallback(
    async (note?: string) => {
      if (!enabled || !token) {
        setResolution({ status: "unavailable" });
        return null;
      }
      setSubmitting(true);
      setError(null);
      try {
        if (isLive) {
          const data = await postInviteEndpoint({
            action: "decline_dates",
            token,
            note,
          });
          if (data.status === "unavailable") {
            setResolution({ status: "unavailable" });
            return data;
          }
        } else {
          submitDemoCustomerChoice({
            token,
            action: "decline_dates",
            note,
          });
        }

        setResolution((prev) =>
          prev && prev.status === "active"
            ? {
                status: "declined",
                closureDate: prev.closureDate,
                reasonCode: prev.reasonCode,
                customerFirstName: prev.customerFirstName,
                originalLines: prev.lines,
              }
            : prev,
        );
        return { status: "declined" };
      } catch (err) {
        logger.error("useCustomerEmergencyRebooking.submitDeclineDates failed", err);
        setError(err instanceof Error ? err.message : "Could not save your response.");
        return null;
      } finally {
        setSubmitting(false);
      }
    },
    [enabled, isLive, token],
  );

  return {
    enabled,
    resolution,
    loading,
    submitting,
    error,
    clearError: () => setError(null),
    reload: load,
    submitRebook,
    submitDeclineDates,
  };
}
