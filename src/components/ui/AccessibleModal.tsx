// src/components/ui/AccessibleModal.tsx
import { useRef, useEffect, useState, type ReactNode, type Ref, type RefObject } from "react";
import {
  FocusScope,
  mergeProps,
  OverlayContainer,
  useDialog,
  useModal,
} from "react-aria";

interface AccessibleModalProps {
  children: ReactNode;
  onClose: () => void;
  titleId?: string;
  /** Tailwind classes for the modal container (white box) */
  className?: string;
  /** Tailwind classes for the backdrop overlay */
  backdropClass?: string;
  /** z-index for the overlay — default 1000 */
  zIndex?: number;
  /** Set false to disable Escape-to-close (e.g. ExitConfirmDialog) */
  dismissOnEscape?: boolean;
  /**
   * Tailwind classes that position the dialog within the full-screen
   * overlay. Defaults to centring the box; a side drawer overrides this
   * (e.g. `flex justify-end`) to anchor the panel to one edge. Additive —
   * existing centred modals keep the default and are unaffected.
   */
  overlayClassName?: string;
  /** Optional opt-in viewport measurement on the portalled overlay. */
  overlayRef?: Ref<HTMLDivElement>;
  /**
   * Default true — a classic modal (backdrop, focus trap, scroll lock,
   * aria-modal, backdrop-click close). Set false for a non-modal panel
   * (the live booking drawer): the page behind stays scrollable and
   * clickable, focus moves freely, Escape and the close button dismiss.
   */
  modal?: boolean;
  /**
   * The element focus returns to on close. Leave unset to return focus to
   * whatever was focused when the dialog opened. Set it when the opener may
   * not hold focus: Safari and iPad do not focus a button on click or tap,
   * so without this focus falls to the page instead of the opener (#1444).
   */
  returnFocusRef?: RefObject<HTMLElement | null>;
}

interface ModalDialogProps {
  children: ReactNode;
  titleId?: string;
  className: string;
  modal: boolean;
}

// Reference-counted body scroll lock. Counting (rather than save/restore
// per modal) means stacked or rapidly-opened modals can't leave the body
// stuck at overflow:hidden — the lock only lifts when the LAST modal
// closes. This prevents the "page won't scroll" leak.
let scrollLockCount = 0;
let savedBodyOverflow = "";
function lockBodyScroll() {
  if (typeof document === "undefined") return;
  if (scrollLockCount === 0) {
    savedBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
  }
  scrollLockCount += 1;
}
function unlockBodyScroll() {
  if (typeof document === "undefined") return;
  scrollLockCount = Math.max(0, scrollLockCount - 1);
  if (scrollLockCount === 0) {
    document.body.style.overflow = savedBodyOverflow;
  }
}

interface DialogStackEntry {
  id: symbol;
  modal: boolean;
  setHiddenBySiblingModal: (hidden: boolean) => void;
}

// Mounted-dialog stack (module-level, mirrors the scroll-lock refcount).
// Escape must only dismiss the TOPMOST dialog: every instance registers on
// mount, and the keydown handler bails unless it is last in the stack —
// otherwise stacked dialogs (e.g. a ConfirmDialog over the non-modal
// booking drawer) would all close on one Escape, discarding drafts.
//
// React Aria automatically hides nested overlay containers, but sibling
// portals share the root provider and therefore need the same relationship
// expressed explicitly. When a modal is mounted, every lower sibling overlay
// is hidden; non-modal overlays above it remain exposed by design.
const dialogStack: DialogStackEntry[] = [];

function syncSiblingModalIsolation() {
  let topModalIndex = -1;
  for (let index = dialogStack.length - 1; index >= 0; index -= 1) {
    if (dialogStack[index].modal) {
      topModalIndex = index;
      break;
    }
  }

  dialogStack.forEach((entry, index) => {
    entry.setHiddenBySiblingModal(index < topModalIndex);
  });
}

function ModalDialog({
  children,
  titleId,
  className,
  modal,
}: ModalDialogProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { dialogProps } = useDialog(
    { role: "dialog", "aria-labelledby": titleId },
    ref,
  );
  const { modalProps } = useModal({ isDisabled: !modal });
  const mergedDialogProps = mergeProps(dialogProps, modalProps);

  return (
    <div
      {...mergedDialogProps}
      ref={ref}
      aria-modal={modal ? "true" : undefined}
      className={`${modal ? "" : "pointer-events-auto"} ${className}`}
      onClick={(event) => event.stopPropagation()}
    >
      {children}
    </div>
  );
}

export function AccessibleModal({
  children,
  onClose,
  titleId,
  className = "",
  backdropClass = "bg-black/35",
  zIndex = 1000,
  dismissOnEscape = true,
  overlayClassName = "flex items-center justify-center",
  overlayRef,
  modal = true,
  returnFocusRef,
}: AccessibleModalProps) {
  const [hiddenBySiblingModal, setHiddenBySiblingModal] = useState(false);
  const stackEntryRef = useRef<DialogStackEntry | undefined>(undefined);
  if (!stackEntryRef.current) {
    stackEntryRef.current = {
      id: Symbol("dialog"),
      modal,
      setHiddenBySiblingModal,
    };
  }

  // Register in the dialog stack for the lifetime of the mount.
  useEffect(() => {
    const entry = stackEntryRef.current as DialogStackEntry;
    dialogStack.push(entry);
    syncSiblingModalIsolation();
    return () => {
      const i = dialogStack.indexOf(entry);
      if (i !== -1) dialogStack.splice(i, 1);
      syncSiblingModalIsolation();
    };
  }, []);

  // Preserve stack order if a caller switches an existing overlay between
  // modal and non-modal modes.
  useEffect(() => {
    const entry = stackEntryRef.current as DialogStackEntry;
    entry.modal = modal;
    if (dialogStack.includes(entry)) syncSiblingModalIsolation();
  }, [modal]);

  // Escape key
  useEffect(() => {
    if (!dismissOnEscape) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      // Only the topmost mounted dialog responds — see dialogStack above.
      if (
        dialogStack[dialogStack.length - 1]?.id !== stackEntryRef.current?.id
      )
        return;
      e.stopPropagation();
      onClose();
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [onClose, dismissOnEscape]);

  // Scroll lock (reference-counted — see above). Non-modal panels leave the
  // page scrollable — that's the point of them.
  useEffect(() => {
    if (!modal) return;
    lockBodyScroll();
    return () => unlockBodyScroll();
  }, [modal]);

  if (typeof document === "undefined") return null;

  // OverlayContainer portals to <body> so the fixed-position overlay is
  // always relative to the viewport. It also participates in React Aria's
  // modal isolation, hiding background content from assistive technology.
  return (
    <OverlayContainer>
      <div
        ref={overlayRef}
        aria-hidden={hiddenBySiblingModal || undefined}
        className={`app-dialog-overlay fixed inset-0 ${modal ? backdropClass : "pointer-events-none"} ${overlayClassName}`}
        style={{ zIndex }}
        onClick={modal ? onClose : undefined}
      >
        <FocusScope contain={modal} restoreFocus={returnFocusRef ?? true} autoFocus>
          <ModalDialog titleId={titleId} className={className} modal={modal}>
            {children}
          </ModalDialog>
        </FocusScope>
      </div>
    </OverlayContainer>
  );
}
