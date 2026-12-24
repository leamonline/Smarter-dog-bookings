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
 * Returns the dog this hook ticked, so the draft can ignore it until the
 * customer has done something themselves.
 */
export function usePreselectOnlyDog({
  enabled,
  dogs,
  loading,
  error,
  onSelect,
}: {
  enabled: boolean;
  dogs: CustomerDog[];
  loading: boolean;
  error: string | null;
  onSelect: (dog: WizardDog) => void;
}): string | null {
  const decided = useRef(!enabled);
  const [preselected, setPreselected] = useState<string | null>(null);
  useEffect(() => {
    if (decided.current || loading || error) return;
    decided.current = true;
    const [dog] = dogs;
    if (dogs.length !== 1 || !dog.size || !isSelectableDog(dog)) return;
    setPreselected(dog.id);
    onSelect({ dogId: dog.id, name: dog.name, size: dog.size });
  }, [dogs, loading, error, onSelect]);
  return preselected;
}
