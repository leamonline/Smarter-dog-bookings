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

/** Height of the scrolling page, or null when `active` is off. */
export function useScrollportHeight(listRef, active) {
  const [height, setHeight] = useState(null);
  useLayoutEffect(() => {
    const main = active ? listRef.current?.closest("main") : null;
    if (!main) return undefined;
    const measure = () => setHeight(main.clientHeight || null);
    measure();
    if (typeof ResizeObserver === "undefined") return undefined;
    const observer = new ResizeObserver(measure);
    observer.observe(main);
    return () => observer.disconnect();
  }, [listRef, active]);
  return active ? height : null;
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
