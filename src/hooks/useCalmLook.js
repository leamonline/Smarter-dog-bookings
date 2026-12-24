import { useLayoutEffect } from "react";

// How many mounted screens want the calm look. Counting means a route change,
// where the next screen mounts before the last one unmounts, never drops it.
let users = 0;

/** Turns on the calm look (src/calm-look.css) for as long as the caller is mounted. */
export function useCalmLook(enabled = true) {
  useLayoutEffect(() => {
    if (!enabled) return undefined;
    users += 1;
    document.documentElement.dataset.look = "calm";
    return () => {
      users -= 1;
      if (users === 0) delete document.documentElement.dataset.look;
    };
  }, [enabled]);
}
