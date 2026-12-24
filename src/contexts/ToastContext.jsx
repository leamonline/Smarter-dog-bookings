/**
 * ToastContext — lightweight toast notification system.
 *
 * Usage:
 *   const toast = useToast();
 *   toast.show("Booking saved");                       // default (info)
 *   toast.show("Removed from waitlist", "success");    // success variant
 *   toast.show("Could not save", "error");             // error variant
 *   toast.show("Seat blocked", "info", undoFn);        // with undo action
 */
import { createContext, useContext, useState, useCallback, useEffect, useRef } from "react";

const ToastContext = createContext(null);

const TOAST_DURATION = 4000;
const TOAST_DURATION_WITH_UNDO = 10000;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const idRef = useRef(0);
  // Pending auto-dismiss timers, keyed by toast id, so a manual dismiss
  // cancels the timer and unmounting the provider cancels them all. Without
  // this a timer outlives the tree and fires setState into a dead root —
  // harmless in the browser, but in Vitest it lands after jsdom is torn
  // down ("window is not defined") and fails the whole run as an unhandled
  // error, at random, from whichever test file last left a toast showing.
  const timersRef = useRef(new Map());

  const dismiss = useCallback((id) => {
    const timer = timersRef.current.get(id);
    if (timer !== undefined) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
    };
  }, []);

  const show = useCallback((message, variant = "info", action) => {
    const id = ++idRef.current;
    // Back-compat: a bare function is the legacy "Undo" action; an object
    // { label, onClick } lets callers label the action (e.g. "Book another").
    const normalised =
      typeof action === "function" ? { label: "Undo", onClick: action } : action || null;
    setToasts((prev) => [...prev, { id, message, variant, action: normalised }]);

    const ms = normalised ? TOAST_DURATION_WITH_UNDO : TOAST_DURATION;
    timersRef.current.set(id, setTimeout(() => dismiss(id), ms));
    return id;
  }, [dismiss]);

  return (
    <ToastContext.Provider value={{ show, dismiss }}>
      {children}
      <Toaster toasts={toasts} onDismiss={dismiss} />
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within <ToastProvider>");
  return ctx;
}

/* ── Toaster (renders the toast stack) ────────────────────────────── */

// White text needs 4.5:1, so these use the darker teal and coral.
const VARIANT_STYLES = {
  info: "bg-slate-800 text-white",
  success: "bg-brand-teal-text text-white",
  error: "bg-brand-coral-dark text-white",
};

function Toaster({ toasts, onDismiss }) {
  if (toasts.length === 0) return null;

  // Split so error toasts can live in an assertive live region
  // (interrupting other announcements) while info/success stay polite.
  const errorToasts = toasts.filter((t) => t.variant === "error");
  const politeToasts = toasts.filter((t) => t.variant !== "error");

  const renderToast = (t) => (
    <div
      key={t.id}
      role={t.variant === "error" ? "alert" : "status"}
      data-toast={t.variant}
      className={`pointer-events-auto flex items-center gap-3 px-4 py-2.5 rounded-tile shadow-lg text-sm font-semibold animate-[toastIn_0.25s_ease-out] ${VARIANT_STYLES[t.variant] || VARIANT_STYLES.info}`}
    >
      <span className="flex-1">{t.message}</span>

      {t.action && (
        <button
          type="button"
          onClick={() => { t.action.onClick(); onDismiss(t.id); }}
          className="bg-black/20 hover:bg-black/30 text-inherit border-none rounded-md px-2 py-0.5 text-xs font-bold cursor-pointer transition-colors whitespace-nowrap"
        >
          {t.action.label}
        </button>
      )}

      <button
        type="button"
        onClick={() => onDismiss(t.id)}
        className="bg-transparent border-none text-white/90 hover:text-white cursor-pointer text-base leading-none ml-1"
        aria-label="Dismiss notification"
      >
        &times;
      </button>
    </div>
  );

  return (
    // Mobile: bottom-centre above the nav strip, full width less the gutters so
    // a message sits on one short line instead of a tall narrow block over the
    // controls (#1001). Desktop: bottom-right, out of the content column so a
    // confirmation never covers the next control.
    <div data-toasts className="fixed bottom-20 left-4 right-4 md:bottom-6 md:left-auto md:right-6 z-[2000] flex flex-col items-stretch md:items-end gap-2 pointer-events-none">
      <div aria-live="polite" aria-atomic="false" className="flex flex-col gap-2">
        {politeToasts.map(renderToast)}
      </div>
      <div aria-live="assertive" aria-atomic="true" className="flex flex-col gap-2">
        {errorToasts.map(renderToast)}
      </div>
    </div>
  );
}

