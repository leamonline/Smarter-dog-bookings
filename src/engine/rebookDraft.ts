import type { Booking } from "../types/index";

/** Only repeat the dog and treatment. A new time, payment and confirmation are separate decisions. */
export function rebookDraft(
  booking: Pick<Booking, "_dogId" | "service" | "addons"> & Partial<Pick<Booking, "_ownerId">>,
  fallbackOwnerId?: string,
) {
  return {
    dateStr: "",
    slot: "",
    initialHumanId: booking._ownerId || fallbackOwnerId,
    initialDogId: booking._dogId,
    initialService: booking.service,
    initialAddons: [...(booking.addons || [])],
  };
}
