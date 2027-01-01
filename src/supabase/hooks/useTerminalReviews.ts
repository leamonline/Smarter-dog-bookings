import { useCallback, useEffect, useState } from "react";
import { supabase } from "../client";
import { isAppHidden, registerResume } from "../refreshOnResume";
import { loadTerminalReviews, resolveTerminalReview, type TerminalReview } from "../repositories/terminalReviewRepo";

export type { TerminalReview };

export async function recordTerminalReview(row: TerminalReview, note: string) {
  try {
    return await resolveTerminalReview(row, note);
  } finally {
    // The write can commit before a lost response. Refresh all open surfaces.
    refreshTerminalReviews();
  }
}

const listeners = new Set<() => void>();

// A booking may stay unchanged (late card after cash), so relying solely on
// booking Realtime misses the second receipt and the outstanding staff check.
export function refreshTerminalReviews() {
  for (const refresh of listeners) refresh();
}

export function listenForTerminalChanges(refresh: () => void) {
  listeners.add(refresh);
  return () => { listeners.delete(refresh); };
}

type Result = { bookingId?: string; rows: TerminalReview[] | null };

/** All open cases across dates, or the full timeline for one appointment. */
export function useTerminalReviews(bookingId?: string) {
  const [result, setResult] = useState<Result>();
  const [revision, setRevision] = useState(0);
  const refresh = useCallback(() => setRevision(v => v + 1), []);

  useEffect(() => {
    if (!supabase || bookingId === "") return;
    const stop = registerResume(refresh);
    const unsubscribe = listenForTerminalChanges(refresh);
    const timer = window.setInterval(() => {
      if (!isAppHidden()) refresh();
    }, 30_000);
    return () => {
      window.clearInterval(timer);
      stop();
      unsubscribe();
    };
  }, [bookingId, refresh]);

  useEffect(() => {
    if (!supabase || bookingId === "") return;
    const controller = new AbortController();
    const { signal } = controller;
    const finish = (rows: TerminalReview[] | null) => {
      if (!signal.aborted) setResult({ bookingId, rows });
    };
    void loadTerminalReviews(signal, bookingId).then(finish, () => finish(null));
    return () => controller.abort();
  }, [bookingId, revision]);

  const rows = !supabase || bookingId === "" ? [] : result?.bookingId === bookingId ? result?.rows : undefined;
  return { rows, refresh };
}

export type TerminalReviews = ReturnType<typeof useTerminalReviews>;
