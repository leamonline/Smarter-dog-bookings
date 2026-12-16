import { useCallback, useEffect, useRef, useState } from "react";
import { customerReadError } from "../../supabase/customerReadError";
import { logger } from "../../lib/logger";
import type { CustomerDog } from "../../supabase/repositories/dogsRepo";
import type { WizardClient } from "./wizardClient";

/**
 * The customer's dogs for the wizard. Loads on mount; `refetch` (the retry
 * button) aborts any load still in flight, and so does unmount, so a slow
 * earlier answer can never overwrite a later one.
 */
export function useCustomerDogs(wizard: WizardClient, humanId: string) {
  const ready = wizard.connected && wizard.readyFor(humanId);
  const [owner, setOwner] = useState(humanId);
  const [dogs, setDogs] = useState<CustomerDog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const controllerRef = useRef<AbortController | null>(null);

  const refetch = useCallback(async () => {
    if (!ready || !wizard.readyFor(humanId)) return;
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;

    setLoading(true);
    setError(null);
    try {
      const { dogs: rows, error: fetchErr } = await wizard.listDogs({
        humanId,
        signal: controller.signal,
      });
      if (controller.signal.aborted) return;
      if (fetchErr) throw fetchErr;
      setOwner(humanId);
      setDogs(
        rows.map((d) => {
          const breed = d.breed || "";
          return {
            id: d.id,
            name: d.name,
            breed,
            dob:d.dob,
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
      const failure = customerReadError(err);
      if (failure.kind === "permission" || failure.kind === "server") {
        logger.error("Customer dog read failed", new Error(failure.kind), {
          tags: { hook: "useCustomerDogs", op: "listDogs" },
        });
      }
      setError(failure.kind === "server" ? "Could not load your dogs" : failure.message);
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }, [humanId, ready, wizard]);

  useEffect(() => {
    setDogs([]);
    void refetch();
    return () => controllerRef.current?.abort();
  }, [refetch]);

  const addDog = useCallback((dog: CustomerDog) => {
    setDogs((prev) => [...prev, dog]);
  }, []);

  return {
    dogs: ready && owner === humanId ? dogs : [],
    loading: ready && loading,
    error: ready ? error : "Please sign in to see your dogs.",
    refetch, addDog,
  };
}
