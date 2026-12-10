import { useCallback, useEffect, useRef, useState } from "react";
import type { RepoErrorShape } from "../../engine/confirmFailure";
import type { CustomerDog } from "../../supabase/repositories/dogsRepo";
import type { WizardClient } from "./wizardClient";

/**
 * The customer's dogs for the wizard. Loads on mount; `refetch` (the retry
 * button) aborts any load still in flight, and so does unmount, so a slow
 * earlier answer can never overwrite a later one.
 */
export function useCustomerDogs(wizard: WizardClient, humanId: string) {
  const [dogs, setDogs] = useState<CustomerDog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const controllerRef = useRef<AbortController | null>(null);

  const refetch = useCallback(async () => {
    if (!wizard.connected) return;
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;

    setLoading(true);
    setError(null);
    try {
      if (!wizard.connected) throw new Error("Not connected");
      const { dogs: rows, error: fetchErr } = await wizard.listDogs({
        humanId,
        signal: controller.signal,
      });
      if (controller.signal.aborted) return;
      if (fetchErr) throw fetchErr;
      setDogs(
        rows.map((d) => {
          const breed = d.breed || "";
          return {
            id: d.id,
            name: d.name,
            breed,
            size: d.size,
            reportedSize: d.reportedSize,
            isPregnant: d.isPregnant,
            // The booked moment frames this photo in its polaroid.
            photoPath: d.photoPath ?? null,
          };
        }),
      );
    } catch (err) {
      if (controller.signal.aborted) return;
      setError((err as RepoErrorShape).message || "Could not load your dogs");
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }, [humanId, wizard]);

  useEffect(() => {
    refetch();
    return () => controllerRef.current?.abort();
  }, [refetch]);

  const addDog = useCallback((dog: CustomerDog) => {
    setDogs((prev) => [...prev, dog]);
  }, []);

  return { dogs, loading, error, refetch, addDog };
}
