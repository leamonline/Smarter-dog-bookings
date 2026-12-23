// src/components/ui/Button.jsx
//
// Canonical button primitive for the staff dashboard. Mirrors the visual
// language of the .btn-* utility classes in index.css (yellow/purple primary,
// coral danger, white/slate ghost) but as a real React component with
// variants, sizes, loading + icon support, and consistent a11y.
//
// The .btn-* CSS classes stay valid for un-migrated call sites; new and
// touched code should use <Button>.
//
// Tailwind v4 detects classes by literal occurrence, so every variant/size is
// a full literal string in the maps below — never interpolated.

import { forwardRef } from "react";
import { Spinner } from "./Spinner.jsx";
import { logger } from "../../lib/logger";

const BASE =
  "inline-flex items-center justify-center gap-2 rounded-full font-semibold font-[inherit] " +
  "cursor-pointer select-none border whitespace-nowrap " +
  "motion-safe:transition-all motion-safe:duration-[var(--duration-base)] " +
  "motion-safe:hover:-translate-y-(--button-lift) active:translate-y-0 active:scale-[0.97] " +
  "focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-ink " +
  "disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:active:scale-100";

const VARIANTS = {
  primary:
    "bg-brand-yellow text-brand-ink border-transparent shadow-cta-yellow " +
    "hover:bg-brand-yellow-dark " +
    "disabled:bg-slate-100 disabled:text-slate-600 disabled:shadow-none",
  // The strong secondary: charcoal fill, white label. For a confirm or a main
  // action that matters but is not THE call to action; primary (yellow) is the one
  // a screen leads with, and strong sits beside or below it. Never both as the
  // lead on one screen. See docs/ux/buttons.md.
  strong:
    "bg-ink text-white border-transparent " +
    "hover:bg-ink-soft " +
    "disabled:bg-slate-100 disabled:text-slate-600",
  danger:
    "bg-brand-coral-dark text-white border-transparent " +
    "hover:bg-brand-coral-deep " +
    "disabled:bg-slate-100 disabled:text-slate-600 disabled:shadow-none",
  ghost:
    "bg-white text-slate-700 border-[1.5px] border-slate-200 " +
    "hover:bg-slate-50 hover:border-slate-400 " +
    "disabled:bg-white disabled:text-slate-500 disabled:border-slate-200",
  // Borderless and fill-less until hovered: a dismiss, "Show more", a toolbar
  // action that should not compete with the screen's one primary button.
  quiet:
    "bg-transparent text-slate-700 border-transparent " +
    "hover:bg-slate-100 " +
    "disabled:bg-transparent disabled:text-slate-500 disabled:hover:bg-transparent",
  link:
    "bg-transparent text-ink border-transparent underline underline-offset-2 " +
    "hover:underline " +
    "motion-safe:hover:translate-y-0 active:scale-100",
};

const SIZES = {
  sm: "py-1.5 px-3 text-xs pointer-coarse:min-h-11 pointer-coarse:min-w-11",
  md: "py-2 px-4 text-sm pointer-coarse:min-h-11 pointer-coarse:min-w-11",
  // The one action a customer screen leads with: 52px tall on every device.
  lg: "min-h-13 py-3 px-6 text-base",
};

const LINK_SIZES = {
  sm: "p-0 text-xs",
  md: "p-0 text-sm",
  lg: "p-0 text-base",
};

/**
 * @typedef {Omit<import("react").ButtonHTMLAttributes<HTMLButtonElement>, "type"> & {
 *   variant?: "primary" | "strong" | "danger" | "ghost" | "quiet" | "link" | "unstyled";
 *   size?: "sm" | "md" | "lg";
 *   as?: "button" | "a";
 *   type?: "button" | "submit" | "reset";
 *   loading?: boolean;
 *   iconLeft?: import("react").ReactNode;
 *   iconRight?: import("react").ReactNode;
 *   fullWidth?: boolean;
 *   href?: string;
 * }} ButtonProps
 */
export const Button = /** @type {import("react").ForwardRefExoticComponent<ButtonProps & import("react").RefAttributes<HTMLElement>>} */ (forwardRef(function Button(
  {
    variant = "primary",
    size = "md",
    as = "button",
    type,
    loading = false,
    disabled = false,
    iconLeft = null,
    iconRight = null,
    fullWidth = false,
    className = "",
    children,
    ...rest
  },
  ref,
) {
  const isLink = variant === "link";
  const sizing = (isLink ? LINK_SIZES : SIZES)[size] || (isLink ? LINK_SIZES : SIZES).md;
  // Portal controls provide their own complete styling and focus states.
  const cls = variant === "unstyled" ? className : [
    BASE,
    VARIANTS[variant] || VARIANTS.primary,
    sizing,
    fullWidth ? "w-full" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const isDisabled = disabled || loading;

  if (import.meta.env.DEV && !children && !rest["aria-label"]) {
    // Icon-only buttons must carry an accessible name.
    logger.warn("[Button] icon-only button is missing an aria-label.");
  }

  const content = (
    <>
      {loading ? <Spinner size="sm" /> : iconLeft}
      {children}
      {!loading && iconRight}
    </>
  );

  if (as === "a") {
    return (
      <a
        ref={ref}
        className={cls}
        aria-busy={loading || undefined}
        aria-disabled={isDisabled || undefined}
        {...rest}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      ref={ref}
      type={type || "button"}
      className={cls}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      {...rest}
    >
      {content}
    </button>
  );
}));
