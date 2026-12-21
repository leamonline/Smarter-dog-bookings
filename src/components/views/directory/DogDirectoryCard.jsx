import { MessageCircle } from "lucide-react";
import { formatOwnerLabel } from "../../../utils/formatOwnerLabel.js";
import { titleCase } from "../../../utils/text";
import { calcAge, telLink, waLink } from "../../modals/dog-card/helpers.js";
import { Badge, Button } from "../../ui/index.js";
import { SkeletonBlock } from "../../ui/Skeleton.jsx";
import { DogSizeMark } from "./IdentityMarker.jsx";
import { SafetyAlertPopover } from "./SafetyAlertPopover.jsx";

function ageText(dog) {
  const fromDob = calcAge(dog.dob);
  if (fromDob) return fromDob;
  const raw = dog.age || "";
  return /^\d+$/.test(raw.trim()) ? `${raw.trim()} yrs` : raw;
}

// Resolve an owner for display. Directory entries from the RPC carry server-
// resolved owner fields (ownerFullName/ownerPhone); the offline fallback
// resolves against the loaded humans map via formatOwnerLabel.
function resolveOwner(dog, humans) {
  if (dog.ownerFullName !== undefined) {
    const name = (dog.ownerFullName || "").trim();
    return { label: name || "Unknown owner", phone: dog.ownerPhone || "", missing: !name, server: true };
  }
  const fb = formatOwnerLabel(dog, humans);
  return { label: fb.label, phone: fb.phone, missing: fb.missing, server: false };
}

// Both halves of a card are three 18px lines and then one action row, so the
// dog's lines and the owner's sit level with each other.
const LINE = "truncate leading-4.5";
const ACTION_ROW = "flex min-h-9 pointer-coarse:min-h-11 min-w-0 items-center";

function OwnerColumn({ owner, skeleton, list }) {
  const name = owner.missing ? owner.label : titleCase(owner.label);
  const reachable = !skeleton && !owner.missing;
  return (
    <div
      data-testid="dog-card-contact"
      className={`flex min-w-0 flex-col justify-between gap-3 border-l border-brand-paper-line pl-2 @min-[24rem]:pl-4 ${list ? "@min-[42rem]:flex-row @min-[42rem]:items-center" : ""}`}
    >
      <div className="min-w-0">
        <p className={`${LINE} text-caption text-ink-muted`}>Owner</p>
        {skeleton ? (
          <SkeletonBlock className="mt-1 h-3 w-24" />
        ) : (
          <p
            title={name}
            className={`${LINE} text-body font-bold ${owner.missing ? "italic text-ink-muted" : "text-brand-ink"}`}
          >
            {name}
          </p>
        )}
        {reachable && (
          owner.phone ? (
            // The line stays 18px tall; on touch screens `before`
            // grows the tap area to 44px, stopping where Message begins.
            <a
              href={telLink(owner.phone)}
              title={`Call ${owner.phone}`}
              className="relative block w-fit max-w-full rounded-sm text-body leading-4.5 tabular-nums text-ink-muted no-underline pointer-coarse:before:absolute pointer-coarse:before:inset-x-0 pointer-coarse:before:-top-3.5 pointer-coarse:before:-bottom-3 hover:text-brand-ink hover:underline focus-visible:ring-2 focus-visible:ring-ink"
            >
              <span className="block truncate">{owner.phone}</span>
            </a>
          ) : (
            <p className={`${LINE} text-body italic text-ink-muted`}>No phone</p>
          )
        )}
      </div>
      <div className={ACTION_ROW}>
        {reachable && owner.phone && (
          <Button
            as="a"
            variant="quiet"
            size="sm"
            href={waLink(owner.phone)}
            target="_blank"
            rel="noopener noreferrer"
            title="Open in WhatsApp"
            aria-label={`Message ${name} on WhatsApp`}
            iconLeft={<MessageCircle size={16} aria-hidden="true" className="shrink-0 text-brand-whatsapp-dark" />}
            className={`min-h-9 bg-slate-100! no-underline hover:bg-slate-200! ${list ? "w-full @min-[42rem]:w-auto" : "w-full"}`}
          >
            Message
          </Button>
        )}
      </div>
    </div>
  );
}

/**
 * One Dogs Directory entry: the dog on the left, its owner on the right.
 *
 * A press anywhere on the card opens the profile, but the card itself is not a
 * button: a phone link inside a button cannot be reached by keyboard or screen
 * reader. The dog's name is the real button, and the card's own click is a
 * shortcut to it that ignores links, buttons and the alert list.
 *
 * Every text line is a single truncated line, so all cards come out the same
 * height whatever they hold. The profile, one press away, has the full text.
 */
export function DogDirectoryCard({ dog, mode, humans, showArchived, onOpenDog, onUnarchive }) {
  const owner = resolveOwner(dog, humans);
  const ownerSkeleton = owner.missing && !owner.server && Object.keys(humans || {}).length === 0;
  // Incomplete = missing size or blank breed (matches the RPC's incomplete
  // filter). We deliberately don't flag "owner not in the humans map" here: a
  // dog always has a NOT NULL owner FK and directory entries resolve the owner
  // via the server join, so the old humans-map check was a pagination false
  // positive (the very thing the server query fixes).
  const incomplete = !dog.size || !(dog.breed && dog.breed.trim());
  const age = ageText(dog);
  const name = titleCase(dog.name);
  const breed = titleCase(dog.breed);
  const sizeName = dog.size ? titleCase(dog.size) : "Size unknown";
  const list = mode === "list";
  const open = () => onOpenDog(dog.id || dog.name);

  return (
    <article
      aria-label={name}
      onClick={(event) => {
        if (!event.target.closest("a, button, [data-card-control]")) open();
      }}
      className={`group relative cursor-pointer rounded-tile border border-brand-paper-line bg-white p-3 @min-[24rem]:p-4 transition-colors hover:border-brand-ink/30 has-[[data-profile-dog-id]:focus-visible]:ring-2 has-[[data-profile-dog-id]:focus-visible]:ring-ink ${list ? "" : "h-full shadow-card-resting hover:shadow-card-hover"}`}
    >
      <div className="grid h-full grid-cols-[minmax(0,56fr)_minmax(0,44fr)] @min-[24rem]:grid-cols-[minmax(0,58fr)_minmax(0,42fr)]">
        <div
          data-testid="dog-card-primary"
          className={`flex min-w-0 flex-col justify-between gap-3 pr-1 @min-[24rem]:pr-4 ${list ? "@min-[42rem]:flex-row @min-[42rem]:items-center" : ""}`}
        >
          <div className="flex min-w-0 items-start gap-3">
            <DogSizeMark size={dog.size} decorative />
            <div className="min-w-0 flex-1">
              <Button
                variant="unstyled"
                data-profile-dog-id={dog.id || dog.name}
                aria-label={`View profile for ${name}`}
                title={name}
                onClick={open}
                className="block max-w-full cursor-pointer truncate text-left text-title leading-4.5 font-extrabold text-brand-ink outline-none group-hover:underline"
              >
                {name}
              </Button>
              <p title={breed || undefined} className={`${LINE} text-body text-ink-muted`}>
                {breed || <span className="italic">No breed</span>}
              </p>
              {age && <p className={`${LINE} text-caption text-ink-muted`}>{age}</p>}
            </div>
          </div>
          <div
            data-testid="dog-card-badges"
            className={`relative ${ACTION_ROW} gap-1 @min-[24rem]:gap-1.5 ${list ? "@min-[42rem]:shrink-0" : ""}`}
          >
            <span
              data-testid="dog-size-label"
              title={sizeName}
              className="grid size-7 shrink-0 place-items-center rounded-full bg-slate-200 text-caption font-bold text-slate-700"
            >
              <span aria-hidden="true">{dog.size ? sizeName[0] : "?"}</span>
              <span className="sr-only">{sizeName}</span>
            </span>
            <SafetyAlertPopover items={dog.alerts} />
            {incomplete && (
              <Badge tone="warning" size="xs" uppercase title="Missing size or breed" className="h-7 min-w-0 px-1! tracking-normal @min-[24rem]:px-2!">
                <span className="truncate">Incomplete</span>
              </Badge>
            )}
          </div>
        </div>
        <OwnerColumn owner={owner} skeleton={ownerSkeleton} list={list} />
      </div>
      {showArchived && (
        <div data-testid="dog-card-secondary-actions" data-card-control className="mt-2 flex w-full justify-end">
          <Button
            variant="ghost"
            size="sm"
            title="Unarchive this dog"
            onClick={() => onUnarchive(dog.id)}
            className="min-h-11"
          >
            Unarchive
          </Button>
        </div>
      )}
    </article>
  );
}
