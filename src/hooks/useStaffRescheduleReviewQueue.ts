import { useCallback, useEffect, useState } from "react";
import {
  listStaffRescheduleReviews,
  type StaffRescheduleReview,
} from "../supabase/staffRescheduleReconciliation";

export { saveStaffRescheduleReview, type StaffRescheduleReview } from "../supabase/staffRescheduleReconciliation";
export { staffRescheduleNotificationsEnabled } from "../supabase/staffRescheduleNotification";

export function useStaffRescheduleReviewQueue() {
  const [reviews, setReviews] = useState<StaffRescheduleReview[]>([]);
  const [unavailable, setUnavailable] = useState(false);
  const [generation, setGeneration] = useState(0);
  const refresh = useCallback(() => setGeneration((current) => current + 1), []);

  useEffect(() => {
    let active = true;
    let running = false;
    async function load() {
      if (running) return;
      running = true;
      try {
        const result = await listStaffRescheduleReviews();
        if (active) {
          setReviews(result);
          setUnavailable(false);
        }
      } catch {
        if (active) setUnavailable(true);
      } finally {
        running = false;
      }
    }

    void load();
    const timer = setInterval(() => void load(), 60_000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [generation]);

  function remove(attemptId: string) {
    setReviews((rows) => rows.filter((row) => row.attemptId !== attemptId));
    refresh();
  }

  return { reviews, unavailable, refresh, remove };
}
