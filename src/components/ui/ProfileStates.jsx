// The two states a profile card can be in before there is a profile to show.
// Both use the profile's own dialog frame, so opening a customer or dog never
// paints a loose spinner over the directory behind it.
import { Button } from "./Button.jsx";
import { LoadingSpinner } from "./LoadingSpinner.jsx";
import { ModalShell } from "./ModalShell.jsx";

const FRAME = {
  accent: "var(--color-border-default, #E7E5E4)",
  widthClass: "w-[min(520px,95vw)]",
};

export function ProfileLoading({ label, onClose, titleId = "profile-loading-title" }) {
  return (
    <ModalShell onClose={onClose} titleId={titleId} {...FRAME}>
      <div aria-busy="true" className="flex flex-col items-center px-6 pb-10">
        <div id={titleId}>
          <LoadingSpinner label={label} />
        </div>
        <Button variant="ghost" type="button" onClick={onClose}>
          Close
        </Button>
      </div>
    </ModalShell>
  );
}

export function ProfileUnavailable({ title, message, onClose, titleId = "profile-unavailable-title" }) {
  return (
    <ModalShell onClose={onClose} titleId={titleId} {...FRAME}>
      <div className="px-6 py-12 text-center">
        <div id={titleId} className="text-base font-extrabold text-brand-ink mb-2">
          {title}
        </div>
        <div className="text-sm text-ink-muted mb-5">{message}</div>
        <Button variant="strong" type="button" onClick={onClose}>
          Close
        </Button>
      </div>
    </ModalShell>
  );
}
