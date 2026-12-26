import { useLayoutEffect, useState } from "react";

export function useStripHeights(listRef, groups) {
  const [heights, setHeights] = useState({});
  useLayoutEffect(() => {
    const heads = [...listRef.current?.querySelectorAll("[data-stack-head]") ?? []];
    const measure = () => {
      setHeights((previous) => {
        const next = {};
        for (const head of heads) {
          const card = head.closest("[data-stack-card]");
          const id = card.dataset.bookingId;
          const height = Math.ceil(head.getBoundingClientRect().height);
          if (!height) continue;
          const resting = card.dataset.lifted === "true" ? previous[id]?.resting ?? height : height;
          next[id] = { resting, height };
        }
        return Object.keys(previous).length === Object.keys(next).length
          && Object.keys(next).every((id) => previous[id]?.height === next[id].height
            && previous[id]?.resting === next[id].resting) ? previous : next;
      });
    };
    measure();
    if (typeof ResizeObserver === "undefined" || heads.length === 0) return undefined;
    const observer = new ResizeObserver(measure);
    heads.forEach((head) => observer.observe(head));
    return () => observer.disconnect();
  }, [listRef, groups]);
  return heights;
}

const PANE_MARGIN = 16;
const PANE_MIN = 240;

/**
 * Where the details go beside the queue, or null when `active` is off.
 * `rise` is how far above the first strip the page's content starts (the day's
 * figures and notices), so the details can start level with it. `limit` is the
 * height left on screen from there.
 */
export function useSplitPane(listRef, active) {
  const [pane, setPane] = useState(null);
  useLayoutEffect(() => {
    const list = active ? listRef.current : null;
    const main = list?.closest("main");
    if (!main) return undefined;
    const queue = list.closest(".today-queue");
    const measure = () => {
      if (!main.clientHeight) return;
      const listTop = list.getBoundingClientRect().top;
      const top = queue ? queue.getBoundingClientRect().top : listTop;
      const above = top - main.getBoundingClientRect().top + main.scrollTop;
      const rise = Math.max(0, Math.round(listTop - top));
      const limit = Math.max(PANE_MIN, Math.round(main.clientHeight - above - PANE_MARGIN));
      setPane((was) => (was?.rise === rise && was.limit === limit ? was : { rise, limit }));
    };
    measure();
    if (typeof ResizeObserver === "undefined") return undefined;
    const observer = new ResizeObserver(measure);
    observer.observe(main);
    // Opening the waitlist or a notice arriving moves the first strip.
    if (queue) observer.observe(queue);
    return () => observer.disconnect();
  }, [listRef, active]);
  return active ? pane : null;
}

export function measureLiftFrame(list) {
  const main = list.closest("main") || document.documentElement;
  const mainRect = main.getBoundingClientRect();
  const listTop = list.getBoundingClientRect().top;
  const clearance = parseFloat(getComputedStyle(list).scrollPaddingBottom) || 0;
  return {
    top: Math.round(mainRect.top - listTop + 8),
    bottom: Math.round(mainRect.bottom - listTop - clearance),
  };
}
