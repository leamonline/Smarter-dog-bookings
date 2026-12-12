import { supabase } from "./client";
import type { Json } from "./database.types";

export function staffRescheduleNotificationsEnabled() {
  return Boolean(supabase) && import.meta.env.VITE_STAFF_RESCHEDULE_NOTIFICATIONS_ENABLED === "1";
}

export async function saveStaffRescheduleNotification(
  operationId: string,
  action: "move" | "undo",
  input: Json = {},
) {
  if (!supabase) throw new Error("Staff rescheduling is unavailable.");
  const { data, error } = await supabase.rpc("staff_reschedule_notification", {
    p_operation_id: operationId, p_action: action, p_input: input,
  });
  if (error || !data || typeof data !== "object" || Array.isArray(data) || !Array.isArray(data.intents)) {
    throw error ?? new Error("The saved booking could not be confirmed.");
  }
  return data.intents.some((intent) =>
    intent && typeof intent === "object" && !Array.isArray(intent) &&
    ["pending", "sending", "awaiting_reconciliation", "delivery_unknown"].includes(String(intent.state))
  );
}

export async function saveStaffRescheduleEdit(
  operationId: string, bookingId: string, revision: number, patch: Json,
) {
  if (!supabase) throw new Error("Staff rescheduling is unavailable.");
  const response = await supabase.rpc("staff_reschedule_notification", {
    p_operation_id: operationId, p_action: "edit", p_input: { bookingId, revision, patch },
  });
  const data = response.data;
  const booking = data && typeof data === "object" && !Array.isArray(data) ? data.booking : null;
  const hasNotice = data && typeof data === "object" && !Array.isArray(data) &&
    Array.isArray(data.intents) && data.intents.length > 0;
  return { data: booking, hasNotice, error: response.error };
}

type DispatchMessage = { message: string; variant: "success" | "info" | "error" };

export async function dispatchStaffRescheduleNotification(operationId: string): Promise<DispatchMessage | null> {
  if (!supabase) return { message: "Customer update is unavailable.", variant: "error" };
  const { data, error } = await supabase.functions.invoke("whatsapp-send", {
    body: { mode: "staff_reschedule", operation_id: operationId },
  });
  if (data?.unavailable) {
    return { message: "Customer update is unavailable. Check how to contact the customer.", variant: "error" };
  }
  if (error || data?.ok !== true || !Array.isArray(data.intents)) {
    return { message: "Check the customer update before sending again.", variant: "error" };
  }

  const intents: Array<{ kind: string; state: string }> = data.intents;
  if (intents.some(({ state }) => state === "delivery_unknown" || state === "awaiting_reconciliation")) {
    return { message: "Customer update may have been sent. Check the Inbox before sending again.", variant: "error" };
  }
  if (intents.some(({ state }) => state === "sending" || state === "pending")) {
    return { message: "Customer update pending.", variant: "info" };
  }
  const relevant = intents.some(({ kind }) => kind === "correction")
    ? intents.filter(({ kind }) => kind === "correction")
    : intents;
  if (relevant.some(({ state }) => state === "unsent")) {
    return { message: "At least one customer update failed. Check who still needs to be contacted.", variant: "error" };
  }
  if (relevant.some(({ state }) => state === "sent")) {
    return { message: "The messaging provider accepted the customer update.", variant: "success" };
  }
  return null;
}
