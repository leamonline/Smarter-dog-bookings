import { supabase } from "../client";
import type { Json } from "../database.types";
import type {
  EmergencyClosureDashboard,
  EmergencyClosureListItem,
  EmergencyClosurePreview,
  EmergencyClosureReason,
  EmergencyResolutionOutcome,
  RebookAllocation,
  ReplacementDateSelection,
} from "../../engine/emergencyRebooking";

function requireSupabase() {
  if (!supabase) {
    throw new Error("Supabase client is unavailable in offline mode.");
  }
  return supabase;
}

export async function previewEmergencyClosure(
  closureDate: string,
  replacementDates: string[],
): Promise<EmergencyClosurePreview> {
  const client = requireSupabase();
  const { data, error } = await client.rpc("preview_emergency_closure", {
    p_closure_date: closureDate,
    p_replacement_dates: replacementDates,
  });
  if (error) throw error;
  return data as unknown as EmergencyClosurePreview;
}

export async function activateEmergencyClosure(input: {
  idempotencyKey: string;
  closureDate: string;
  reasonCode: EmergencyClosureReason;
  internalNote?: string;
  expectedDiaryFingerprint?: string;
  allowPartialManualResolution?: boolean;
  replacementDates: ReplacementDateSelection[];
}): Promise<{
  closureId: string;
  status: string;
  closureDate: string;
  affectedVisitCount: number;
  flaggedReviewCount: number;
  autoReleased: boolean;
  replayed: boolean;
}> {
  const client = requireSupabase();
  const { data, error } = await client.rpc("activate_emergency_closure", {
    p_input: input as unknown as Json,
  });
  if (error) throw error;
  return data as unknown as {
    closureId: string;
    status: string;
    closureDate: string;
    affectedVisitCount: number;
    flaggedReviewCount: number;
    autoReleased: boolean;
    replayed: boolean;
  };
}

export async function listEmergencyClosures(limit = 25): Promise<EmergencyClosureListItem[]> {
  const client = requireSupabase();
  const { data, error } = await client.rpc("list_emergency_closures", {
    p_limit: limit,
  });
  if (error) throw error;
  return (Array.isArray(data) ? data : []) as unknown as EmergencyClosureListItem[];
}

export async function getEmergencyClosureDashboard(params: {
  closureId?: string | null;
  closureDate?: string | null;
}): Promise<EmergencyClosureDashboard | null> {
  const client = requireSupabase();
  const { data, error } = await client.rpc("get_emergency_closure_dashboard", {
    p_closure_id: params.closureId ?? undefined,
    p_closure_date: params.closureDate ?? undefined,
  });
  if (error) throw error;
  return (data ?? null) as unknown as EmergencyClosureDashboard | null;
}

export async function staffApproveEmergencyNotifications(
  closureId: string,
  visitIds: string[] | null = null,
): Promise<{ closureId: string; approvedCount: number }> {
  const client = requireSupabase();
  const { data, error } = await client.rpc("staff_approve_emergency_notifications", {
    p_closure_id: closureId,
    p_visit_ids: visitIds ?? undefined,
  });
  if (error) throw error;
  return data as unknown as { closureId: string; approvedCount: number };
}

export async function dispatchEmergencyNotifications(closureId: string): Promise<Record<string, unknown>> {
  const client = requireSupabase();
  const { data, error } = await client.functions.invoke("emergency-rebooking-notify", {
    body: { action: "dispatch", closure_id: closureId },
  });
  if (error) throw error;
  return (data ?? {}) as Record<string, unknown>;
}

export async function staffRetryOrReconcileEmergencyNotification(
  notificationId: string,
  action: "retry" | "reconcile_delivered" | "reconcile_confirmed_unsent" | "suppress",
  input: { evidence?: string; reason?: string } = {},
): Promise<{ notificationId: string; state: string; channel?: string | null }> {
  const client = requireSupabase();
  const { data, error } = await client.rpc("staff_retry_or_reconcile_emergency_notification", {
    p_notification_id: notificationId,
    p_action: action,
    p_input: input as unknown as Json,
  });
  if (error) throw error;
  return data as unknown as { notificationId: string; state: string; channel?: string | null };
}

export async function staffEmergencyRebookVisit(params: {
  affectedVisitId: string;
  targetDate: string;
  allocations: RebookAllocation[];
  capacityOverride?: boolean;
  note?: string | null;
}): Promise<{ closureAutoReleased: boolean }> {
  const client = requireSupabase();
  const { data, error } = await client.rpc("staff_emergency_rebook_visit", {
    p_affected_visit_id: params.affectedVisitId,
    p_target_date: params.targetDate,
    p_allocations: params.allocations as unknown as Json,
    p_capacity_override: Boolean(params.capacityOverride),
    p_note: params.note ?? undefined,
  });
  if (error) throw error;
  return data as unknown as { closureAutoReleased: boolean };
}

export async function staffResolveEmergencyVisit(params: {
  affectedVisitId: string;
  outcome: EmergencyResolutionOutcome;
  note: string;
  cancelOriginalAsSalon?: boolean;
}): Promise<{ closureAutoReleased: boolean }> {
  const client = requireSupabase();
  const { data, error } = await client.rpc("staff_resolve_emergency_visit", {
    p_affected_visit_id: params.affectedVisitId,
    p_outcome: params.outcome,
    p_note: params.note,
    p_cancel_original_as_salon: Boolean(params.cancelOriginalAsSalon),
  });
  if (error) throw error;
  return data as unknown as { closureAutoReleased: boolean };
}

export async function staffMarkEmergencyVisitManualAssistance(
  affectedVisitId: string,
  note?: string | null,
): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.rpc("staff_mark_emergency_visit_manual_assistance", {
    p_affected_visit_id: affectedVisitId,
    p_note: note ?? undefined,
  });
  if (error) throw error;
}
