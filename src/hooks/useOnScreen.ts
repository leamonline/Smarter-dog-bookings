import { useEffect, useState } from "react";

/** Is the element in view? False where the browser cannot say. `inset` px at the bottom do not count. */
export function useOnScreen(element: Element | null, inset = 0): boolean {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!element || typeof IntersectionObserver === "undefined") {
      setVisible(false);
      return undefined;
    }
    const observer = new IntersectionObserver(
      (entries) => setVisible(entries[entries.length - 1].isIntersecting),
      { rootMargin: `0px 0px -${inset}px 0px` },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [element, inset]);
  return visible;
}
