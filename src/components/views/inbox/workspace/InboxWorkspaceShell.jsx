import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { FocusScope } from "react-aria";
import { useMediaQuery } from "../../../../hooks/useMediaQuery";
import { useRailDocked } from "./dockedRail";

export function InboxWorkspaceShell({
  rootRef,
  fillHeight,
  singleThread = false,
  mobilePane,
  contextOpen,
  conversationPane,
  threadPane,
  contextPane,
  onPaneBack,
  onDismissContext,
  returnFocusRef,
}) {
  // Docked, the context is the grid's third column rather than something
  // covering the thread — so the overlay behaviours stand down with it and
  // come back the moment the window narrows again. Tracked reactively because
  // the window can cross the breakpoint while the context is open.
  const railDocked = useRailDocked() && !singleThread;
  const landscape = useMediaQuery("(min-width: 48rem) and (orientation: landscape)");
  const replaceList = contextOpen && !railDocked && !singleThread && landscape;
  const contextIsOverlay = contextOpen && !railDocked && !replaceList;

  const dismissContext = useCallback(() => {
    if (singleThread) onPaneBack?.();
    else onDismissContext?.();
    returnFocusRef?.current?.focus({ preventScroll: true });
  }, [singleThread, onPaneBack, onDismissContext, returnFocusRef]);

  useEffect(() => {
    if (!contextIsOverlay && !replaceList) return undefined;
    const handleKeyDown = (event) => {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      dismissContext();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [contextIsOverlay, replaceList, dismissContext]);

  const contextContent = typeof contextPane === "function"
    ? contextPane({ onClose: dismissContext })
    : contextPane;

  const contextRef = useRef(null);
  const wasOpen = useRef(false);
  useLayoutEffect(() => {
    if (contextIsOverlay && !contextRef.current?.contains(document.activeElement)) {
      contextRef.current?.querySelector("button:enabled")?.focus();
    } else if (!contextOpen && wasOpen.current && !railDocked) {
      returnFocusRef?.current?.focus({ preventScroll: true });
    }
    wasOpen.current = contextOpen;
  }, [contextIsOverlay, contextOpen, railDocked, returnFocusRef]);

  const listRef = useRef(null);
  const listScroll = useRef(0);
  useLayoutEffect(() => {
    const scrollArea = listRef.current?.querySelector("[data-inbox-list-scroll]");
    if (scrollArea && !replaceList && (!singleThread || mobilePane === "list")) scrollArea.scrollTop = listScroll.current;
  }, [mobilePane, replaceList, singleThread]);

  const conversationVisibility = !singleThread || mobilePane === "list" ? "flex" : "hidden";
  const threadVisibility = !singleThread || mobilePane === "thread" ? "flex" : "hidden";
  const contextVisibility = contextOpen || railDocked
    ? "visible translate-x-0 pointer-events-auto"
    : "invisible translate-x-full pointer-events-none";
  const minimumHeightClass = fillHeight != null && fillHeight < 360
    ? "min-h-0"
    : "min-h-[360px]";

  return (
    <div
      ref={rootRef}
      data-inbox-layout={singleThread ? "single" : "split"}
      data-inbox-pane={mobilePane}
      data-context-left={replaceList || undefined}
      style={fillHeight != null ? { "--fill-visible-height": `${fillHeight}px` } : undefined}
      className={`h-[var(--fill-visible-height,calc(100dvh-var(--fill-top)-var(--fill-bottom-gap)))] ${minimumHeightClass} overflow-hidden bg-white`}
    >
      <div className="inbox-columns relative grid overflow-clip h-full min-h-0 grid-cols-1 md:grid-cols-[280px_minmax(0,1fr)] lg:grid-cols-[300px_minmax(0,1fr)] wide:grid-cols-[300px_minmax(560px,1fr)_360px]">
        <section
          role="region"
          aria-label="Conversations"
          ref={listRef}
          onScrollCapture={(event) => {
            const scroller = event.target;
            if (scroller instanceof HTMLElement && scroller.hasAttribute("data-inbox-list-scroll") && scroller.clientHeight > 0) {
              listScroll.current = scroller.scrollTop;
            }
          }}
          className={`inbox-list ${conversationVisibility} min-h-0 min-w-0 flex-col overflow-hidden overscroll-contain bg-white border-slate-200`}
        >
          {conversationPane}
        </section>

        <section
          role="region"
          aria-label="Message thread"
          className={`inbox-thread ${threadVisibility} min-h-0 min-w-0 flex-col overflow-hidden overscroll-contain bg-white`}
        >
          {threadPane}
        </section>

        {contextIsOverlay && !singleThread && (
          <button
            type="button"
            aria-label="Dismiss booking and customer context"
            className="absolute inset-0 z-20 bg-slate-950/25 transition-opacity duration-200 motion-reduce:transition-none motion-reduce:duration-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-ink"
            onClick={dismissContext}
          />
        )}

        {/* The context pane keeps its own title and tabs pinned and scrolls
            only the open body, so this frame must not become a second scroller. */}
        <section
          role="region"
          ref={contextRef}
          aria-label="Booking and customer context"
          className={`inbox-context ${contextVisibility} absolute inset-y-0 right-0 z-30 flex w-full min-h-0 flex-col overflow-hidden overscroll-contain bg-white shadow-xl transition-transform duration-200 md:w-[min(520px,100%)] md:border-l md:border-slate-200 lg:w-[380px] wide:static wide:z-auto wide:w-auto wide:shadow-none motion-reduce:transition-none motion-reduce:duration-0`}
        >
          <FocusScope contain={contextIsOverlay}>
            {contextContent}
          </FocusScope>
        </section>
      </div>
    </div>
  );
}
