import { ProfileLoading, ProfileUnavailable } from "../../ui";

/**
 * Shown while there is no customer to show, instead of an "Unnamed customer"
 * with no phone and £0 that turns into someone a moment later. The lookup
 * can't tell "deleted" from "offline", so the wording claims neither.
 */
export function HumanCardPending({ state, onClose }) {
  return state === "error" ? (
    <ProfileUnavailable
      title="Couldn’t load this customer"
      message="Check your connection and open the profile again. If it keeps happening, the customer may have been removed."
      onClose={onClose}
      titleId="human-card-title"
    />
  ) : (
    <ProfileLoading
      label="Loading customer profile…"
      onClose={onClose}
      titleId="human-card-title"
    />
  );
}
