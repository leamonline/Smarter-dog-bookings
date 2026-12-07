import { useLayoutEffect } from "react";
import { scheduleSettled } from "../../../../hooks/viewportSettle";

// The new-message dialog is portalled outside the staff app frame. Follow the
// reported visual viewport there, rather than sizing against the layout viewport
// that iOS can keep unchanged when the on-screen keyboard appears.
export function useComposeViewport(ref) {
  useLayoutEffect(() => {
    const node = ref.current;
    const viewport = window.visualViewport;
    if (!node || !viewport) return undefined;

    let frame = null;
    let cancelSettle = null;
    const write = () => {
      // Pinch zoom belongs to the browser. Do not chase the magnified viewport.
      if (Math.abs((viewport.scale ?? 1) - 1) > 0.01 || !(viewport.height > 0)) {
        node.style.removeProperty("--compose-visible-top");
        node.style.removeProperty("--compose-visible-height");
        return;
      }
      node.style.setProperty("--compose-visible-top", `${Math.max(0, viewport.offsetTop || 0)}px`);
      node.style.setProperty("--compose-visible-height", `${viewport.height}px`);
    };
    const update = () => {
      cancelSettle?.();
      cancelSettle = scheduleSettled(write);
      if (frame !== null) return;
      frame = window.requestAnimationFrame(() => {
        frame = null;
        write();
      });
    };
    write();
    viewport.addEventListener("resize", update);
    viewport.addEventListener("scroll", update);
    window.addEventListener("resize", update);
    node.addEventListener("focusin", update);
    node.addEventListener("focusout", update);
    return () => {
      cancelSettle?.();
      if (frame !== null) window.cancelAnimationFrame(frame);
      viewport.removeEventListener("resize", update);
      viewport.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      node.removeEventListener("focusin", update);
      node.removeEventListener("focusout", update);
    };
  }, [ref]);
}
