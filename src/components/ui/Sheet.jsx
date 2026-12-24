// src/components/ui/Sheet.jsx
//
// A short task over the page: a bottom sheet on a phone, a centred box from 640px.
// ModalShell owns the dialog behaviour (focus, Escape, scroll lock, stacking). This
// adds a titled header, a close button and swipe down to dismiss. The swipe is only
// ever a shortcut: Close, Escape and a press on the backdrop all do the same.
import { useId, useRef } from "react";
import { X } from "lucide-react";
import { IconButton } from "./IconButton.jsx";
import { ModalShell } from "./ModalShell.jsx";

const DISMISS_DISTANCE = 96; // px dragged
const DISMISS_SPEED = 0.4; // px per ms as the finger lifts, a flick

export function Sheet({ title, onClose, footer = null, returnFocusRef, children }) {
  const titleId = useId();
  const drag = useRef(null);

  const start = (event) => {
    if (!event.isPrimary || event.pointerType === "mouse") return;
    if (event.target.closest("button") || !window.matchMedia("(width < 40rem)").matches) return;
    const panel = event.currentTarget.closest('[role="dialog"]');
    // The entrance animation holds the final transform, which would beat ours.
    panel.style.animation = "none";
    panel.style.transition = "none";
    drag.current = { panel, y: event.clientY, trail: [{ y: event.clientY, at: event.timeStamp }] };
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };

  const move = (event) => {
    if (!drag.current) return;
    // Only the last tenth of a second counts, so a pause before a flick does not slow it.
    const { trail } = drag.current;
    trail.push({ y: event.clientY, at: event.timeStamp });
    while (trail.length > 2 && event.timeStamp - trail[0].at > 100) trail.shift();
    drag.current.panel.style.transform = `translateY(${Math.max(0, event.clientY - drag.current.y)}px)`;
  };

  const settle = (panel) => {
    panel.style.transition = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "none"
      : "transform var(--duration-slow) var(--ease-spring)";
    panel.style.transform = "";
  };

  const end = (event) => {
    const current = drag.current;
    if (!current) return;
    drag.current = null;
    const distance = event.clientY - current.y;
    const from = current.trail[0];
    const speed = (event.clientY - from.y) / Math.max(1, event.timeStamp - from.at);
    if (distance > DISMISS_DISTANCE || (distance > 24 && speed > DISMISS_SPEED)) onClose();
    else settle(current.panel);
  };

  const cancel = () => {
    if (drag.current) settle(drag.current.panel);
    drag.current = null;
  };

  return (
    <ModalShell
      onClose={onClose}
      titleId={titleId}
      mobilePresentation="sheet"
      widthClass="w-[min(480px,95vw)]"
      returnFocusRef={returnFocusRef}
      header={
        <div
          data-sheet-handle
          className="touch-none px-5 pt-2 pb-3 sm:pt-4"
          onPointerDown={start}
          onPointerMove={move}
          onPointerUp={end}
          onPointerCancel={cancel}
        >
          <div aria-hidden="true" className="mx-auto mb-2 h-1 w-9 rounded-full bg-slate-300 sm:hidden" />
          <div className="flex items-center justify-between gap-3">
            <h2 id={titleId} className="m-0 font-display text-xl font-semibold text-ink">{title}</h2>
            <IconButton label="Close" variant="quiet" onClick={onClose}>
              <X size={20} aria-hidden="true" />
            </IconButton>
          </div>
        </div>
      }
      footer={footer ? <div className="px-5 pt-3 pb-5">{footer}</div> : null}
      bodyClassName="px-5 pb-5"
    >
      {children}
    </ModalShell>
  );
}
