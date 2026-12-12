import type { ServiceId, SlotAllocation, WizardDog } from "../types/index";

/**
 * The customer booking wizard's saved draft: what survives a refresh or the
 * back button. Moved out of BookingWizard.tsx unchanged.
 *
 * The shape is a trust boundary, not a guarantee. `useDraftPersistence` hands
 * back whatever was in storage, so readers must stay defensive (`?.`, `??`).
 */
export type WizardStep = 1 | 2 | 3 | 4 | 5;

export interface BookingDraft {
  step: WizardStep;
  selectedDogs: WizardDog[];
  services: Record<string, ServiceId>;
  selectedDate: string | null;
  slotAllocation: SlotAllocation | null;
}

/**
 * Namespaced per signed-in customer so two people on a shared device never
 * see each other's draft. Customers have drafts stored under this exact
 * string today, so it must not change.
 */
export const bookingDraftKey = (humanId: string): string => `sdb:draft:booking:${humanId}`;

/** Does a restored draft already hold a dog choice? Reads defensively. */
export const draftHasDogs = (draft: BookingDraft | null): boolean =>
  (draft?.selectedDogs?.length ?? 0) > 0;
