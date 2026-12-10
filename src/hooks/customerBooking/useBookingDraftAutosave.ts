import { useEffect } from "react";
import type { BookingDraft } from "../../engine/wizardDraft";
import type { SlotAllocation, ServiceId, WizardDog } from "../../types/index";

interface DraftControls {
  save: (draft: BookingDraft) => void;
  clear: () => void;
}

/**
 * Save a draft snapshot as selections change; clear it once the flow has
 * reached a terminal state so a completed booking can't be "restored".
 *
 * `finished` is booked-or-waitlisted. A sent reschedule request is NOT
 * finished here: it keeps its draft, as it always has.
 */
export function useBookingDraftAutosave({
  save,
  clear,
  finished,
  step,
  selectedDogs,
  services,
  selectedDate,
  slotAllocation,
}: DraftControls & {
  finished: boolean;
  step: BookingDraft["step"];
  selectedDogs: WizardDog[];
  services: Record<string, ServiceId>;
  selectedDate: string | null;
  slotAllocation: SlotAllocation | null;
}): void {
  useEffect(() => {
    if (finished) {
      clear();
      return;
    }
    save({ step, selectedDogs, services, selectedDate, slotAllocation });
  }, [save, clear, finished, step, selectedDogs, services, selectedDate, slotAllocation]);
}
