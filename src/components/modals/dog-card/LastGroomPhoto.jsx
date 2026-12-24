import { useEffect, useState } from "react";
import { useGroomPhotos } from "../../../hooks/useGroomPhotos";
import { AccessibleModal, Button } from "../../ui";
import { formatBookingDate } from "./helpers.js";

// The parent keys this by dog and appointment and remounts on gallery close
// so a deleted photo or a previous dog's reference cannot linger.
export function LastGroomPhoto({ dogId, booking }) {
  const { fetchReferencePhoto } = useGroomPhotos();
  const [photo, setPhoto] = useState(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    let cancelled = false;
    fetchReferencePhoto(dogId, booking.id).then((result) => {
      if (!cancelled && result?.dogId === dogId && result.bookingId === booking.id && result.signedUrl) {
        setPhoto(result);
      }
    }).catch(() => {
      // The notes and full gallery remain available if signing fails.
      if (!cancelled) setPhoto(null);
    });
    return () => { cancelled = true; };
  }, [dogId, booking.id, fetchReferencePhoto]);

  if (!photo) return null;
  return (
    <>
      <Button variant="unstyled" onClick={() => setOpen(true)} aria-label="Enlarge last groom photo"
        className="mb-3 w-[76px] sm:w-20 shrink-0 cursor-zoom-in text-xs font-semibold text-brand-cyan">
        <img src={photo.signedUrl} alt="" onError={() => setPhoto(null)}
          className="aspect-square w-full rounded-tile object-cover mb-1" />
        Last groom
      </Button>
      {open && (
        <AccessibleModal onClose={() => setOpen(false)} titleId="reference-title" zIndex={1200}
          className="bg-white w-[min(560px,94vw)] rounded-card p-3 max-h-[90dvh] overflow-auto">
          <div className="flex items-center justify-between gap-3">
            <h3 id="reference-title" className="font-bold">Last groom photo · {formatBookingDate(booking.date)}</h3>
            <Button variant="quiet" className="min-h-11 px-2 text-brand-cyan!" onClick={() => setOpen(false)}>Close photo</Button>
          </div>
          <img src={photo.signedUrl} alt="Last groom" className="w-full max-h-[68dvh] object-contain" />
          {photo.notes && <p className="mt-2 whitespace-pre-wrap">{photo.notes}</p>}
        </AccessibleModal>
      )}
    </>
  );
}
