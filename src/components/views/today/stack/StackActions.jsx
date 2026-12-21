// One group of a dog's actions, in the card's own ink.
//
// Every action comes from `tokenActions`, so what is legal, what it is called
// and what order it comes in are decided in one place. The lifted card renders
// several groups (contact, progress, payment, more); this draws one of them.
// A stack card is already tinted by status, so the buttons take their colour
// from the card.
//
// Tiers, not decoration. The primary action is the filled one, ordinary
// operations are outlined, reference and reversal items are quiet. That is what
// makes "the next thing to do" obvious without giving every row a colour.
import { Button } from "../../../ui";

const BASE =
  "flex min-h-11 items-center justify-center rounded-md px-4 text-[15px] font-medium " +
  "outline-none transition-colors disabled:cursor-not-allowed disabled:opacity-50 " +
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2";

// Every target is at least 44px tall, including the quiet tier. The prototype
// drops its quiet buttons to 40px; this does not, because the hands using this
// are wet and one of them is usually holding a dog.
const KIND_CLASS = {
  primary: "border-[1.5px]",
  default: "border-[1.5px]",
  quiet: "border px-3 text-[13.5px]",
};

// A two-column grid rather than free wrapping (#1001): free wrapping put five
// actions on three phone rows with "Didn't show" alone on the last. In the grid
// every row is a pair, and when the count is odd the first action takes the
// whole first row, so nothing is orphaned.
function spanFor(index, count) {
  return count % 2 === 1 && index === 0 ? " col-span-2" : "";
}

// The primary action is moved to the front so it is the one that gets the wide
// first row ("Reconfirmed" otherwise came before "Arrived"). Everything else
// keeps the order `tokenActions` gave it.
function primaryFirst(actions) {
  const primary = actions.filter((a) => a.kind === "primary");
  return primary.length ? [...primary, ...actions.filter((a) => a.kind !== "primary")] : actions;
}

function styleFor(kind, tone) {
  if (kind === "primary") {
    return {
      backgroundColor: tone.ink,
      color: tone.tint,
      borderColor: tone.ink,
      outlineColor: tone.ink,
    };
  }
  if (kind === "quiet") {
    return {
      color: tone.meta,
      borderColor: "rgba(0,0,0,0.18)",
      outlineColor: tone.ink,
    };
  }
  return {
    backgroundColor: "rgba(0,0,0,0.05)",
    color: tone.ink,
    borderColor: "rgba(0,0,0,0.18)",
    outlineColor: tone.ink,
  };
}

/**
 * @param {object} props
 * @param {import("../../../../engine/salonBoard").TokenAction[]} props.actions
 * @param {(action: import("../../../../engine/salonBoard").TokenAction) => void} props.onSelect
 * @param {import("../../../ui/BookingStatusBadge").DayStatusTone} props.tone
 * @param {string} props.dogName  disambiguates the accessible name across cards
 * @param {boolean} [props.busy]  a write is in flight for this booking
 * @param {string} [props.group]  which group this is, for tests and styling
 * @param {"buttons"|"links"} [props.layout]  links: one quiet line of text links
 */
export function StackActions({ actions, onSelect, tone, dogName, busy = false, group = "actions", layout = "buttons" }) {
  if (actions.length === 0) return null;
  // Reference items (booking details, the dog's and owner's files) are not
  // jobs to do, so they read as one line of links rather than more buttons.
  // Each is still a 44px-tall target.
  if (layout === "links") {
    return (
      <div data-stack-actions={group} className="mt-1.5 flex flex-wrap items-center gap-x-4">
        {actions.map((action) => {
          const linkClass =
            "inline-flex min-h-11 items-center text-sm font-medium underline decoration-black/25 " +
            "underline-offset-[3px] outline-none hover:decoration-current disabled:opacity-50 " +
            "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2";
          const style = { color: tone.ink, outlineColor: tone.ink };
          const select = (e) => {
            e.stopPropagation();
            onSelect(action);
          };
          return action.href ? (
            <a key={action.id} href={action.href} aria-label={`${action.label} about ${dogName}`}
              onClick={select} className={linkClass} style={style}>
              {action.label}
            </a>
          ) : (
            <Button key={action.id} variant="unstyled" aria-label={`${action.label} — ${dogName}`}
              disabled={busy} aria-busy={busy || undefined} onClick={select} className={linkClass} style={style}>
              {action.label}
            </Button>
          );
        })}
      </div>
    );
  }
  const ordered = primaryFirst(actions);

  return (
    <div data-stack-actions={group} className="mt-3.5 grid grid-cols-2 gap-2">
      {ordered.map((action, index) =>
        action.href ? (
          <a
            key={action.id}
            href={action.href}
            aria-label={`${action.label} about ${dogName}`}
            onClick={(e) => {
              e.stopPropagation();
              onSelect(action);
            }}
            className={`${BASE} text-center ${KIND_CLASS[action.kind]}${spanFor(index, actions.length)}`}
            style={styleFor(action.kind, tone)}
          >
            {action.label}
          </a>
        ) : (
          <button
            key={action.id}
            type="button"
            aria-label={`${action.label} — ${dogName}`}
            disabled={busy}
            aria-busy={busy || undefined}
            onClick={(e) => {
              e.stopPropagation();
              onSelect(action);
            }}
            className={`${BASE} text-center ${KIND_CLASS[action.kind]}${spanFor(index, actions.length)}`}
            style={styleFor(action.kind, tone)}
          >
            {action.label}
          </button>
        ),
      )}
    </div>
  );
}
