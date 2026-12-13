import { supabase } from "./client";

export interface StaffRescheduleReview {
  operationId: string;
  attemptId: string;
  kind: "move" | "correction";
  state?: "delivery_unknown" | "unsent";
  failureCode?: "provider_rejected" | "provider_not_configured" | null;
  attemptedAt: string;
  providerMessageId: string | null;
  channel: "whatsapp" | "sms" | null;
  recipient: string;
  dogs: string | null;
}

type ReviewOutcome = "delivered" | "confirmed_unsent";

export async function listStaffRescheduleReviews(): Promise<StaffRescheduleReview[]> {
  if (!supabase) throw new Error("Delivery review is unavailable.");
  const { data, error } = await supabase.rpc("staff_reschedule_reconciliation", {
    p_action: "list", p_input: {},
  });
  if (error || !Array.isArray(data)) throw error ?? new Error("Delivery reviews could not be loaded.");
  return data as unknown as StaffRescheduleReview[];
}

export async function saveStaffRescheduleReview(
  review: StaffRescheduleReview, outcome: ReviewOutcome, evidence: string, reason: string,
) {
  if (!supabase) throw new Error("Delivery review is unavailable.");
  const { data, error } = await supabase.rpc("staff_reschedule_reconciliation", {
    p_action: outcome, p_input: { operationId: review.operationId, attemptId: review.attemptId, evidence, reason },
  });
  if (error) throw error;
  const state = data && typeof data === "object" && !Array.isArray(data) ? data.state : null;
  if (state !== "sent" && state !== "pending" && state !== "cancelled") {
    throw new Error("The review could not be confirmed.");
  }
  return state;
}
