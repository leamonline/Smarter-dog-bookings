import { useState, useEffect, useCallback } from "react";
import { supabase } from "../client";
import { BOOKING_STATUS } from "../../constants/salon";
import type { Database } from "../database.types";

type BookingRow = Database["public"]["Tables"]["bookings"]["Row"];

/** The projection RecurringBookingModal renders for each booking in the chain. */
export type ChainBooking = Pick<
  BookingRow,
  "id" | "booking_date" | "slot" | "service" | "size" | "status"
>;

export type CancelBookingsResult = { success: true } | { success: false; error?: string };

export interface UseGroupBookingsResult {
  chainBookings: ChainBooking[];
  loading: boolean;
  error: string | null;
  cancelBookings: (ids: string[]) => Promise<CancelBookingsResult>;
}

/**
 * useGroupBookings — fetches and manages bookings in a recurring group chain.
 * Replaces direct supabase calls in RecurringBookingModal.
 */
export function useGroupBookings(groupId: string | null | undefined): UseGroupBookingsResult {
  const [chainBookings, setChainBookings] = useState<ChainBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase || !groupId) {
      setChainBookings([]);
      setError(null);
      setLoading(false);
      return;
    }
    // Narrowed once here; the nested async function would otherwise lose
    // both null checks.
    const client = supabase;
    const id = groupId;

    const controller = new AbortController();

    async function fetchChain() {
      setLoading(true);
      setError(null);
      const { data, error: fetchError } = await client
        .from("bookings")
        .select("id, booking_date, slot, service, size, status")
        .eq("group_id", id)
        .order("booking_date")
        .order("slot")
        .abortSignal(controller.signal);

      if (controller.signal.aborted) return;
      if (fetchError) {
        setError(fetchError.message);
        setChainBookings([]);
      } else {
        setChainBookings(data ?? []);
      }
      setLoading(false);
    }

    fetchChain();
    return () => { controller.abort(); };
  }, [groupId]);

  const cancelBookings = useCallback(async (ids: string[]): Promise<CancelBookingsResult> => {
    if (!supabase || ids.length === 0) return { success: false };

    const { data, error: cancelError } = await supabase
      .from("bookings")
      .update({
        status: BOOKING_STATUS.CANCELLED,
        cancellation_cause: "staff",
        cancel_reason: "Recurring series cancelled",
      })
      .in("id", ids)
      .select("id, status");

    if (cancelError) return { success: false, error: cancelError.message };
    const cancelledIds = new Set((data ?? []).map((row) => row.id));
    if (cancelledIds.size > 0) {
      setChainBookings((prev) =>
        prev.map((row) =>
          cancelledIds.has(row.id) ? { ...row, status: BOOKING_STATUS.CANCELLED } : row,
        ),
      );
    }
    return { success: true };
  }, []);

  return { chainBookings, loading, error, cancelBookings };
}
