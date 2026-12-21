import { useEffect, useId, useRef, useState } from "react";
import { AlertTriangle } from "lucide-react";
import { orderSafetyFacts, safetyLevel } from "../../../engine/safetyOrder";
import { Button } from "../../ui/index.js";

// The two levels differ in fill as well as hue (solid against outlined), and the
// words are in the button's name and the popover's heading, so neither relies on
// telling red from amber.
const LEVELS = {
  high: {
    label: "High-risk alert",
    badge: "border-brand-coral-dark bg-brand-coral-dark text-white",
    heading: "text-brand-coral-text",
  },
  care: {
    label: "Take care",
    badge: "border-brand-mustard bg-feedback-warning-tint text-feedback-warning-ink",
    heading: "text-feedback-warning-ink",
  },
};

// Space the open list needs below the badge, including the phone's bottom bar.
const ROOM_BELOW = 220;

/**
 * A dog's safety alerts as one triangle. Hover, keyboard focus, click or tap
 * opens the full list; Escape, leaving it or pressing elsewhere closes it.
 */
export function SafetyAlertPopover({ items }) {
  // Hover and keyboard focus only preview the list; a press pins it. So the first
  // Enter or click never closes what focus or hover has just opened, and the
  // second one does.
  const [previewed, setPreviewed] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [above, setAbove] = useState(false);
  const wrapperRef = useRef(null);
  const listId = useId();
  const open = previewed || pinned;
  const close = () => {
    setPreviewed(false);
    setPinned(false);
  };

  useEffect(() => {
    if (!open) return undefined;
    const dismiss = () => {
      setPreviewed(false);
      setPinned(false);
    };
    const onKeyDown = (event) => {
      if (event.key === "Escape") dismiss();
    };
    const onPointerDown = (event) => {
      if (!wrapperRef.current?.contains(event.target)) dismiss();
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  const facts = orderSafetyFacts((items || []).filter(Boolean));
  const level = safetyLevel(facts);
  if (!level) return null;
  const tone = LEVELS[level];

  const place = () => {
    const box = wrapperRef.current?.getBoundingClientRect();
    if (box) setAbove(window.innerHeight - box.bottom < ROOM_BELOW && box.top > ROOM_BELOW);
  };

  return (
    // The wrapper holds the list too, so the pointer can move onto the list
    // without it closing. It is not the positioning parent: the list lines up
    // with the start of the badge row (which is `relative`), so it stays inside
    // the card on a phone.
    <div
      ref={wrapperRef}
      data-card-control
      className="shrink-0"
      onPointerEnter={(event) => {
        if (event.pointerType !== "mouse") return;
        place();
        setPreviewed(true);
      }}
      onPointerLeave={() => setPreviewed(false)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) close();
      }}
    >
      <Button
        variant="unstyled"
        aria-label={`${tone.label}: ${facts.join(", ")}`}
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        onFocus={(event) => {
          // Keyboard focus only: on a tap the click that follows does the opening.
          if (!event.currentTarget.matches(":focus-visible")) return;
          place();
          setPreviewed(true);
        }}
        onClick={() => {
          if (pinned) {
            close();
            return;
          }
          place();
          setPinned(true);
        }}
        className="-mx-1.5 grid size-11 cursor-pointer place-items-center rounded-full focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ink"
      >
        <span
          data-testid="dog-alert-badge"
          data-level={level}
          className={`grid size-8 place-items-center rounded-full border ${tone.badge}`}
        >
          <AlertTriangle size={17} strokeWidth={2.4} aria-hidden="true" />
        </span>
      </Button>
      {open && (
        <div
          id={listId}
          className={`absolute left-0 z-20 w-64 cursor-default ${above ? "bottom-full pb-1" : "top-full pt-1"}`}
        >
          <div className="rounded-tile border border-slate-200 bg-white p-3 text-left shadow-xl">
            <p className={`text-caption font-extrabold ${tone.heading}`}>{tone.label}</p>
            <ul className="mt-1 list-disc space-y-1 pl-4 text-body font-semibold text-brand-ink">
              {facts.map((fact, index) => (
                <li key={`${fact}-${index}`} className="break-words">{fact}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
