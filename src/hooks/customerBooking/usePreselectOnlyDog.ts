import { useEffect, useRef, useState } from "react";
import { isSelectableDog } from "../../engine/funnelBlockers";
import type { CustomerDog } from "../../supabase/repositories/dogsRepo";
import type { WizardDog } from "../../types/index";

/**
 * A customer with exactly one dog has no choice to make, so tick it for them.
 * They still press "Choose services", so nothing is skipped and every funnel
 * event fires as before.
 *
 * Decided once, when the first dog list arrives: unticking the dog, or adding
 * one, must never be undone by this. Two dogs where one can't be booked is a
 * real choice and is left alone.
 *
 * Returns true while that tick is all there is, so the draft can ignore it.
 * Moving on or changing the tick ends that for good: from then on the dog is
 * the customer's own choice, even if they come back to this step.
 */
export function usePreselectOnlyDog({
  enabled,
  dogs,
  loading,
  error,
  onSelect,
  untouched,
}: {
  enabled: boolean;
  dogs: CustomerDog[];
  loading: boolean;
  error: string | null;
  onSelect: (dog: WizardDog) => void;
  /** Still on the first step with exactly one dog ticked. */
  untouched: boolean;
}): boolean {
  const decided = useRef(!enabled);
  const [onlyOurTick, setOnlyOurTick] = useState(false);
  useEffect(() => {
    if (decided.current || loading || error) return;
    decided.current = true;
    const [dog] = dogs;
    if (dogs.length !== 1 || !dog.size || !isSelectableDog(dog)) return;
    setOnlyOurTick(true);
    onSelect({ dogId: dog.id, name: dog.name, size: dog.size });
  }, [dogs, loading, error, onSelect]);
  useEffect(() => {
    if (onlyOurTick && !untouched) setOnlyOurTick(false);
  }, [onlyOurTick, untouched]);
  return onlyOurTick && untouched;
}
