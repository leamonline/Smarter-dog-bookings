import { useState, useEffect } from "react";
import { logger } from "../../../lib/logger";

export function useGroomingHistory(dogId, fetchBookingHistoryForDog) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (!dogId || !fetchBookingHistoryForDog) return;
    let cancelled = false;
    const timeout = setTimeout(() => {
      cancelled = true;
      setResult({ dogId, attempt, error: true });
    }, 8000);

    fetchBookingHistoryForDog(dogId)
      .then((history) => {
        if (!cancelled) setResult({ dogId, attempt, history });
      })
      .catch((err) => {
        if (cancelled) return;
        logger.error("GroomingHistory fetch failed", err, {
          tags: { component: "GroomingHistory", op: "fetch-history" },
        });
        setResult({ dogId, attempt, error: true });
      })
      .finally(() => clearTimeout(timeout));
    return () => { cancelled = true; clearTimeout(timeout); };
  }, [dogId, fetchBookingHistoryForDog, attempt]);

  const current = result?.dogId === dogId && result?.attempt === attempt ? result : null;
  return {
    history: current?.history || [],
    loading: Boolean(dogId && fetchBookingHistoryForDog && !current),
    error: current?.error,
    handleRetry: () => setAttempt((value) => value + 1),
  };
}
