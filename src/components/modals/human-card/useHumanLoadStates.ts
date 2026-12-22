import { useEffect, useState } from "react";
import type { Dog } from "../../../types/index";

type LoadState = "loading" | "error" | "ready";

/**
 * Asks for one customer's dogs and says whether the answer is in. useDogs
 * paginates by name, so a customer's dogs may sit past the first page;
 * ensureDogsForHumans fills dogsByHumanId for the panels.
 *
 * `dogsByHumanId[id]` exists only once that customer's full list has been
 * fetched (an empty list for someone with no dogs), so its presence settles
 * the question. Offline there is nothing to fetch and the promise resolves
 * straight away.
 */
function useHumanDogsState(
  humanId: string,
  dogsByHumanId?: Record<string, Dog[]> | null,
  ensureDogsForHumans?: (humanIds: string[]) => unknown,
): LoadState {
  const [settled, setSettled] = useState<{ id: string; ok: boolean } | null>(null);

  useEffect(() => {
    if (!humanId || !ensureDogsForHumans) return undefined;
    let cancelled = false;
    Promise.resolve(ensureDogsForHumans([humanId])).then(
      (ok) => { if (!cancelled) setSettled({ id: humanId, ok: ok !== false }); },
      () => { if (!cancelled) setSettled({ id: humanId, ok: false }); },
    );
    return () => { cancelled = true; };
  }, [humanId, ensureDogsForHumans]);

  if (!humanId || !ensureDogsForHumans || dogsByHumanId?.[humanId]) return "ready";
  if (settled?.id !== humanId) return "loading";
  return settled.ok ? "ready" : "error";
}

/** Whether this customer's dogs, and the bookings matched through them, are in. */
export function useHumanLoadStates({
  humanId,
  dogsByHumanId,
  ensureDogsForHumans,
  bookingsLoading,
  bookingsError,
}: {
  humanId: string;
  dogsByHumanId?: Record<string, Dog[]> | null;
  ensureDogsForHumans?: (humanIds: string[]) => unknown;
  bookingsLoading: boolean;
  bookingsError: unknown;
}): { dogsState: LoadState; bookingsState: LoadState } {
  const dogsState = useHumanDogsState(humanId, dogsByHumanId, ensureDogsForHumans);
  let bookingsState: LoadState = bookingsError ? "error" : "ready";
  if (bookingsLoading || dogsState === "loading") bookingsState = "loading";
  return { dogsState, bookingsState };
}
