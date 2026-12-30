import { supabase } from "../client";

export interface TerminalReview {
  checkoutId: string;
  bookingId: string;
  bookingDate: string;
  slot: string;
  kind: "amount_mismatch" | "already_paid";
  requestedPence: number;
  takenPence: number;
  receivedAt: string;
  otherPence: number | null;
  otherMethod: string | null;
  reviewedAt: string | null;
  reviewedBy: string | null;
  reviewedByName?: string | null;
  outcome: "accepted_actual" | "reconciled" | null;
  reason: string | null;
}

function reviewRecord(value: unknown, bookingId?: string): TerminalReview {
  const row = value as Partial<TerminalReview> | null;
  if (!row || typeof row.checkoutId !== "string" || !row.checkoutId ||
    typeof row.bookingId !== "string" || !row.bookingId || (bookingId && bookingId !== row.bookingId) ||
    typeof row.bookingDate !== "string" || typeof row.slot !== "string" ||
    (row.kind !== "already_paid" && row.kind !== "amount_mismatch") ||
    !Number.isSafeInteger(row.requestedPence) || !(Number(row.requestedPence) > 0) ||
    !Number.isSafeInteger(row.takenPence) || !(Number(row.takenPence) > 0) ||
    !Number.isFinite(Date.parse(row.receivedAt ?? "")) ||
    (row.otherPence !== null && !Number.isSafeInteger(row.otherPence)) ||
    (row.otherMethod !== null && typeof row.otherMethod !== "string") ||
    (row.reviewedByName != null && typeof row.reviewedByName !== "string") ||
    (row.outcome === null
      ? row.reviewedAt !== null || row.reviewedBy !== null
      : !bookingId || !Number.isFinite(Date.parse(row.reviewedAt ?? "")) ||
        typeof row.reviewedBy !== "string" || typeof row.reason !== "string" ||
        row.outcome !== (row.kind === "already_paid" ? "reconciled" : "accepted_actual"))) {
    throw new Error("Invalid Terminal review record");
  }
  return row as TerminalReview;
}

export async function loadTerminalReviews(signal: AbortSignal, bookingId?: string) {
  if (!supabase) throw new Error("Terminal reviews unavailable");
  const { data, error } = await supabase.rpc("staff_terminal_exceptions",
    bookingId ? { p_booking_id: bookingId } : {}).abortSignal(signal);
  if (error || !Array.isArray(data)) throw new Error("Terminal review check failed");
  const rows = data.map(item => reviewRecord(item, bookingId));
  if (new Set(rows.map(item => item.checkoutId)).size !== rows.length) {
    throw new Error("Duplicate Terminal review");
  }
  return rows;
}

export async function resolveTerminalReview(row: TerminalReview, note: string) {
  const reason = note.trim();
  if (!supabase || row.outcome || !reason || reason.length > 500) throw new Error("Invalid review");
  const outcome = row.kind === "already_paid" ? "reconciled" : "accepted_actual";
  const { data, error } = await supabase.rpc("resolve_terminal_exception", {
    p_checkout_id: row.checkoutId, p_outcome: outcome, p_reason: reason,
  });
  if (error) throw error;
  const result = reviewRecord(data, row.bookingId);
  if (result.checkoutId !== row.checkoutId || result.outcome !== outcome ||
    result.reason !== reason || result.takenPence !== row.takenPence) {
    throw new Error("Could not verify the review");
  }
  return result;
}
