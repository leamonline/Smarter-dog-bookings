import { ProfileLoading, ProfileUnavailable } from "../../ui";

/** Shown while useResolvedDog is fetching a dog beyond the loaded page. */
export function DogCardLoading({ onClose }) {
  return <ProfileLoading label="Loading dog profile…" onClose={onClose} titleId="dog-card-title" />;
}

/** Shown when the deep-linked dog no longer exists (deleted, bad link). */
export function DogCardNotFound({ onClose }) {
  return (
    <ProfileUnavailable
      title="Dog not found"
      message="This dog may have been deleted or the link is broken."
      onClose={onClose}
      titleId="dog-card-title"
    />
  );
}
