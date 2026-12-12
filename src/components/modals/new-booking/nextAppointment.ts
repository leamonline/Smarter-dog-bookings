import { DAILY_DOG_CAP, isActiveBooking } from "../../../constants/index";
import { canBookSlot } from "../../../engine/capacity";
import { londonNowParts } from "../../../engine/londonTime";
import { buildSlotGrid } from "../../../engine/slotGrid";
import { isDateOpen } from "../../../engine/utils";
import type { BookingsByDate, DaySettings, DogSize } from "../../../types/index";

// The diary supplies every loaded date, including empty days. Service is
// carried into the draft but does not change the salon's seat rules.
export function nextAppointment({
  dog, bookingsByDate, daySettings, dayOpenState, dailyDogCap = DAILY_DOG_CAP, now,
}: {
  dog: { id: string; size: DogSize; name: string; service: string };
  bookingsByDate: BookingsByDate;
  daySettings: Record<string, Pick<DaySettings, "extraSlots" | "overrides">>;
  dayOpenState: Record<string, boolean>;
  dailyDogCap?: number;
  now: Date;
}) {
  if (!dog.id || !dog.size || !dog.service) return null;
  const today = londonNowParts(now);
  for (const dateStr of Object.keys(daySettings).sort()) {
    if (dateStr < today.dateStr || !isDateOpen(dateStr, dayOpenState)) continue;
    const bookings = (bookingsByDate[dateStr] || []).filter((b) => isActiveBooking(b.status));
    if (bookings.length >= dailyDogCap) continue;
    const settings = daySettings[dateStr];
    const slots = buildSlotGrid(settings.extraSlots);
    for (const slot of slots) {
      const [hour, minute] = slot.split(":").map(Number);
      if (dateStr === today.dateStr && hour * 60 + minute <= today.minutesOfDay) continue;
      if (bookings.some((b) => !b._dogId && b.dogName === dog.name && b.slot === slot)) continue;
      if (canBookSlot(bookings, slot, dog.size, slots, {
        dogId: dog.id,
        overrides: settings.overrides?.[slot],
      }).allowed) return { dateStr, slot };
    }
  }
  return null;
}
