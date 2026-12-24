import { useGroomPhotos } from "../../../hooks/useGroomPhotos";
import { PhotoGalleryModal } from "../PhotoGalleryModal.jsx";

/**
 * Sibling modal wrapper for the groom-photo gallery. Owns the
 * full gallery query. The profile requests only a single reference photo.
 */
export function DogPhotoGallery({ dog, sizeTheme, onClose }) {
  const { fetchPhotosForDog, deletePhoto, updatePhotoNotes } = useGroomPhotos();

  return (
    <PhotoGalleryModal
      dogId={dog.id}
      dogName={dog.name}
      sizeTheme={sizeTheme}
      onClose={onClose}
      fetchPhotosForDog={fetchPhotosForDog}
      deletePhoto={deletePhoto}
      updatePhotoNotes={updatePhotoNotes}
    />
  );
}
