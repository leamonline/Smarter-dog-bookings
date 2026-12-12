/**
 * useKeyboardShortcuts — global keyboard shortcuts for the staff dashboard.
 *
 * Shortcuts:
 *   Cmd/Ctrl + K — staff search on any section
 *   N — open new booking modal
 *   T — jump to today
 *   ← — previous week
 *   → — next week
 *
 * All shortcuts are disabled when an input, textarea, or select is focused.
 */
import { useEffect } from "react";

interface UseKeyboardShortcutsParams {
  /** Path where shortcuts are active (e.g. "/") */
  activeOnPath: string;
  /** Current URL pathname */
  currentPath: string;
  /** Navigate to previous week */
  goToPrevWeek: () => void;
  /** Navigate to next week */
  goToNextWeek: () => void;
  /** Jump to today — called with new Date() */
  jumpToToday: () => void;
  /** Open new booking modal for current date */
  openNewBooking: () => void;
  openSearch: () => void;
}

export function useKeyboardShortcuts({
  activeOnPath,
  currentPath,
  goToPrevWeek,
  goToNextWeek,
  jumpToToday,
  openNewBooking,
  openSearch,
}: UseKeyboardShortcutsParams) {
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      // Skip when typing in form fields
      const tag = (e.target as HTMLElement).tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      // Skip when inside a contentEditable element
      if ((e.target as HTMLElement).isContentEditable) return;

      if (e.defaultPrevented || document.querySelector('[aria-modal="true"], dialog[open]')) return;
      if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "k") {
        e.preventDefault();
        openSearch();
        return;
      }

      // Only fire on the bookings view
      if (currentPath !== activeOnPath) return;

      // Skip if modifier keys are held (allow browser/OS shortcuts)
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      switch (e.key) {
        case "n":
        case "N":
          e.preventDefault();
          openNewBooking();
          break;
        case "t":
        case "T":
          e.preventDefault();
          jumpToToday();
          break;
        case "ArrowLeft":
          e.preventDefault();
          goToPrevWeek();
          break;
        case "ArrowRight":
          e.preventDefault();
          goToNextWeek();
          break;
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [activeOnPath, currentPath, goToPrevWeek, goToNextWeek, jumpToToday, openNewBooking, openSearch]);
}
