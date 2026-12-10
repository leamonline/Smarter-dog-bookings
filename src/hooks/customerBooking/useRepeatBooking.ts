import { useCallback, useEffect, useState } from "react";
import {
  initialRepeatMode,
  resolveRepeatSeed,
  type RepeatEntry,
  type RepeatSeed,
} from "../../engine/repeatBooking";
import type { CustomerDog } from "../../supabase/repositories/dogsRepo";

export type RepeatMode = "off" | "ask" | "apply" | "done";

/**
 * "Book the same groom again" (#1073). The dashboard names dogs and services
 * from the last visit in route state; nothing is trusted until the fresh dog
 * list has arrived, so size, pregnancy and the services on offer are judged
 * on current data.
 *
 * With a draft in hand the customer chooses (`ask`), and carrying on with the
 * draft is the safe default. `onApply` must be stable (useCallback): it is a
 * dependency of the effect that applies the seed.
 */
export function useRepeatBooking({
  entries,
  draftHasDogs,
  dogs,
  dogsLoading,
  dogsError,
  onApply,
}: {
  entries: RepeatEntry[];
  draftHasDogs: boolean;
  dogs: CustomerDog[];
  dogsLoading: boolean;
  dogsError: string | null;
  onApply: (seed: RepeatSeed) => void;
}) {
  const [repeatMode, setRepeatMode] = useState<RepeatMode>(() =>
    initialRepeatMode(entries.length, draftHasDogs),
  );
  const [repeatSkipped, setRepeatSkipped] = useState<number | null>(null);

  useEffect(() => {
    if (repeatMode !== "apply" || dogsLoading) return;
    setRepeatMode("done");
    if (dogsError) return;
    const seed = resolveRepeatSeed(entries, dogs);
    if (seed.selectedDogs.length === 0) return;
    onApply(seed);
    setRepeatSkipped(entries.length - seed.selectedDogs.length);
  }, [repeatMode, dogsLoading, dogsError, dogs, entries, onApply]);

  const carryOn = useCallback(() => setRepeatMode("done"), []);
  const startFromLastVisit = useCallback(() => setRepeatMode("apply"), []);

  return { repeatMode, repeatSkipped, carryOn, startFromLastVisit };
}
