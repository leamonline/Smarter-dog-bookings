import { lazy, Suspense, useState } from "react";
import { BOOKING_STATUS } from "../../../constants/index";
import { logger } from "../../../lib/logger";

// Lazy so the chain-booking bundle is only fetched when staff actually
// open the flow — viewing a dog never pays for it.
const ChainBookingModal = lazy(() =>
  import("../ChainBookingModal.jsx").then((m) => ({ default: m.ChainBookingModal })),
);

/**
 * The dog's most recent booking — gates the "Recurring Bookings" button
 * and seeds the chain modal's defaults. Matched by id only: dogs share
 * names, and a namesake's booking must not open or seed this dog's series.
 */
export function findLastBooking(dog, bookingsByDate) {
  if (!dog?.id) return null;
  const dates = Object.keys(bookingsByDate || {}).sort().reverse();
  for (const date of dates) {
    const booking = bookingsByDate[date]?.find((b) => b._dogId === dog.id);
    if (booking) return booking;
  }
  return null;
}

/**
 * Sibling modal wrapper for the chain-booking flow. Mounted by the dog
 * card only after staff press "Recurring Bookings"; maps each confirmed
 * chain link to a handleAdd booking insert under one shared group_id.
 *
 * Each link is its own insert, so some can be refused while others save.
 * handleAdd resolves to null for a refused save. onCreateChain hands the
 * links that did not save back to the modal, which must not report success
 * for them.
 */
export function DogChainBooking({
  dog,
  lastBooking,
  owner,
  onClose,
  onUpdateDog,
  handleAdd,
}) {
  // One id for as long as the dialog is open, so retrying a refused date
  // joins the series its siblings were already saved under.
  const [chainId] = useState(() => crypto.randomUUID());

  return (
    <Suspense fallback={null}>
      <ChainBookingModal
        dog={dog}
        lastBooking={lastBooking}
        onClose={onClose}
        onUpdateDog={onUpdateDog}
        onCreateChain={async (chain) => {
          const unsaved = [];
          for (const link of chain) {
            const booking = {
              dogName: dog.name,
              // `_dogId` is the field useBookings reads. Without it the save
              // falls back to the first loaded dog with this name.
              _dogId: dog.id,
              breed: dog.breed,
              size: link.size,
              service: link.service,
              slot: link.slot,
              owner: owner?.id || dog.human_id || "",
              ownerName: owner
                ? `${owner.name || ""} ${owner.surname || ""}`.trim()
                : "",
              status: BOOKING_STATUS.BOOKED,
              group_id: chainId,
              // Per-link override flag from ChainBookingModal — useBookings.add
              // conditionally spreads it into the insert payload so the
              // trigger stamps _by/_at.
              ...(link.staffCapacityOverride
                ? { staff_capacity_override: true }
                : {}),
            };
            try {
              const saved = await handleAdd(booking, link.dateStr);
              if (!saved) unsaved.push(link);
            } catch (err) {
              logger.error("Failed to save a recurring booking", err, {
                tags: { component: "DogChainBooking", op: "createChain" },
              });
              unsaved.push(link);
            }
          }
          return unsaved;
        }}
      />
    </Suspense>
  );
}
