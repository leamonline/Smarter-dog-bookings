// ============================================================
// useLongPress — press and hold a chat row for 500ms to start selecting.
//
// Pointer events cover touch, pen and mouse alike. Moving more than a few
// pixels (a scroll) cancels the hold. The click that follows a completed hold
// is swallowed, so the same press does not also open the chat or toggle it
// straight back off.
// ============================================================

import { useCallback, useEffect, useRef } from "react";

export const LONG_PRESS_MS = 500;
const MOVE_TOLERANCE_PX = 10;

export function useLongPress(onLongPress, { delay = LONG_PRESS_MS, enabled = true } = {}) {
  const timer = useRef(null);
  const start = useRef(null);
  const fired = useRef(false);

  const cancel = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    start.current = null;
  }, []);

  useEffect(() => cancel, [cancel]);

  const onPointerDown = useCallback((event) => {
    if (!enabled || !onLongPress) return;
    // Primary button only for a mouse; any contact for touch and pen.
    if (event.pointerType === "mouse" && event.button !== 0) return;
    fired.current = false;
    start.current = { x: event.clientX, y: event.clientY };
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      timer.current = null;
      fired.current = true;
      onLongPress();
    }, delay);
  }, [delay, enabled, onLongPress]);

  const onPointerMove = useCallback((event) => {
    if (!start.current) return;
    const dx = Math.abs(event.clientX - start.current.x);
    const dy = Math.abs(event.clientY - start.current.y);
    if (dx > MOVE_TOLERANCE_PX || dy > MOVE_TOLERANCE_PX) cancel();
  }, [cancel]);

  // True once, straight after a completed hold: the caller skips its click.
  const consumeLongPress = useCallback(() => {
    if (!fired.current) return false;
    fired.current = false;
    return true;
  }, []);

  return {
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: cancel,
      onPointerCancel: cancel,
      onPointerLeave: cancel,
      // A completed hold would otherwise open the browser's own menu.
      onContextMenu: (event) => {
        if (fired.current || timer.current) event.preventDefault();
      },
    },
    consumeLongPress,
  };
}
