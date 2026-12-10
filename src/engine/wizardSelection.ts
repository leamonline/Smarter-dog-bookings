import type { WizardDog } from "../types/index";
import { MAX_REPEAT_DOGS } from "./repeatBooking";

/**
 * The dog step's toggle: tapping a chosen dog removes it, tapping a new one
 * adds it, and a fifth dog is refused. Returns `prev` itself (same reference)
 * when the add is refused so React sees no change. Moved out of
 * BookingWizard.tsx unchanged.
 */
export function toggleDogSelection(
  prev: WizardDog[],
  dog: WizardDog,
  max: number = MAX_REPEAT_DOGS,
): WizardDog[] {
  const exists = prev.find((d) => d.dogId === dog.dogId);
  if (exists) return prev.filter((d) => d.dogId !== dog.dogId);
  if (prev.length >= max) return prev;
  return [...prev, dog];
}
