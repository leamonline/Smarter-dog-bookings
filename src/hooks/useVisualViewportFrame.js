// ============================================================
// src/hooks/useVisualViewportFrame.js
//
// Pins the whole staff frame to the VISUAL viewport while a screen that
// needs it (the Inbox) is mounted on a touch device.
//
// Why. iOS Safari does not resize the layout viewport when the on-screen
// keyboard opens; it keeps the page at full height and pans the visual
// viewport down to reveal the focused field. The app frame is 100dvh, so
// that pan carries the toolbar, nav and thread header off the top (under
// the status bar), and the inbox shell — measured against a viewport that
// is still moving — leaves a blank gap between the thread and the composer.
//
// Fix. Give the frame exactly the visible height and move it down by the
// pan (visualViewport.offsetTop), and stop the document scrolling behind it.
// With nothing below the fold there is nothing left for Safari to pan to, so
// the reply box sits directly above the keyboard and the chrome stays put.
//
// Scope. Touch devices only (pointer: coarse): a desktop browser never has
// an on-screen keyboard, so it keeps its CSS layout byte for byte. The
// attribute and variables are removed on unmount, so other screens are
// untouched. CSS lives in index.css under :root[data-vv-frame].
// ============================================================

import { useLayoutEffect } from "react";

export const VV_FRAME_ATTR = "data-vv-frame";

export function shouldPinToVisualViewport(win = typeof window === "undefined" ? undefined : window) {
  if (!win || !win.visualViewport || typeof win.matchMedia !== "function") return false;
  return win.matchMedia("(pointer: coarse)").matches;
}

export function useVisualViewportFrame(enabled = true) {
  useLayoutEffect(() => {
    if (!enabled || !shouldPinToVisualViewport()) return undefined;
    const root = document.documentElement;
    const viewport = window.visualViewport;
    let frame = null;

    const apply = () => {
      frame = null;
      root.style.setProperty("--vv-height", `${Math.round(viewport.height)}px`);
      root.style.setProperty("--vv-offset-top", `${Math.max(0, Math.round(viewport.offsetTop))}px`);
      // The document itself must never scroll under the pinned frame: a
      // scrolled body is what leaves content under the status bar.
      if (window.scrollY !== 0 || window.scrollX !== 0) window.scrollTo(0, 0);
    };
    const schedule = () => {
      if (frame === null) frame = window.requestAnimationFrame(apply);
    };

    root.setAttribute(VV_FRAME_ATTR, "");
    apply();
    viewport.addEventListener("resize", schedule);
    viewport.addEventListener("scroll", schedule);
    window.addEventListener("orientationchange", schedule);

    return () => {
      viewport.removeEventListener("resize", schedule);
      viewport.removeEventListener("scroll", schedule);
      window.removeEventListener("orientationchange", schedule);
      if (frame !== null) window.cancelAnimationFrame(frame);
      root.removeAttribute(VV_FRAME_ATTR);
      root.style.removeProperty("--vv-height");
      root.style.removeProperty("--vv-offset-top");
    };
  }, [enabled]);
}
