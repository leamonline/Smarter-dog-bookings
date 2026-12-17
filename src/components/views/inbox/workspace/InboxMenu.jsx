import { useId, useRef, useState } from "react";
import { FocusScope, OverlayContainer, useOverlay, useOverlayPosition } from "react-aria";
import { IconButton } from "../../../ui/index.js";

// Portal past the list scroller, including when the trigger is the last row.
function MenuSurface({ triggerRef, id, label, close, children }) {
  const ref = useRef(null);
  const { overlayProps } = useOverlay({ isOpen: true, isDismissable: true, onClose: close,
    shouldCloseOnInteractOutside: (node) => !triggerRef.current?.contains(node) }, ref);
  const { overlayProps: position } = useOverlayPosition({
    targetRef: triggerRef, overlayRef: ref, placement: "bottom end", offset: 4, onClose: close,
  });
  return (
    <OverlayContainer>
      <FocusScope autoFocus restoreFocus>
        <div {...overlayProps} {...position} ref={ref} id={id} role="menu" aria-label={label}
          className="z-50 w-56 max-w-full overflow-y-auto rounded-tile border border-slate-200 bg-white py-1 shadow-elevated [&>button]:min-h-11"
          onBlur={(event) => {
            if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) close();
          }}
          onMouseDown={(event) => { if (event.button === 0) event.preventDefault(); }}
          onKeyDown={(event) => {
            overlayProps.onKeyDown?.(event);
            if (!["ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) return;
            event.preventDefault();
            const items = [...event.currentTarget.querySelectorAll("button:enabled")];
            const next = items.indexOf(document.activeElement) + (event.key === "ArrowDown" ? 1 : -1);
            items[event.key === "Home" ? 0 : event.key === "End" ? items.length - 1 : (next + items.length) % items.length]?.focus();
          }}
          onClick={(event) => { if (event.target.closest("button")) close(); }}
        >
          {children}
        </div>
      </FocusScope>
    </OverlayContainer>
  );
}

export function InboxMenu({ label, icon, children, active, description }) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef(null);
  const id = useId();
  return (
    <>
      <IconButton ref={triggerRef} label={label} title={label} aria-description={description}
        variant={active ? "ghost" : "quiet"} className="min-h-11 min-w-11 self-center"
        aria-haspopup="menu" aria-expanded={open} aria-controls={open ? id : undefined}
        onClick={(event) => {
          event.currentTarget.focus();
          setOpen(!open);
        }}>
        {icon}
      </IconButton>
      {open && <MenuSurface triggerRef={triggerRef} id={id} label={label} close={() => setOpen(false)}>
        {children}
      </MenuSurface>}
    </>
  );
}
