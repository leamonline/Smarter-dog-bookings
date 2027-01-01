import { supabase } from "../client";

export async function verifyMissingTransfer(caseId: string, phase: "bank_initial" | "bank_final") {
  if (!supabase) throw new Error("Reconnect to check this deposit.");
  const { data, error } = await supabase.rpc("check_overdue_deposit_transfer", {
    p_case_id: caseId,
    p_phase: phase,
  });
  if (error) throw error;
  if (!data || typeof data !== "object" || Array.isArray(data)) return "unknown";
  if (data.released === true && data.state === "released") return "released";
  if (data.state === "queued") return "queued";
  return "unknown";
}
