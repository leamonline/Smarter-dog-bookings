// src/components/ui/ListRow.jsx
//
// A grouped list: rows on one white card with hairlines between them. A row with
// `onClick` is a button, one with `href` is a link, and either gets a chevron; any
// other row is plain text. Do not put a control inside a pressable row: leave the
// row plain and pass the control as `trailing`.
import { ChevronRight } from "lucide-react";

export function ListGroup({ label, className = "", children }) {
  return (
    <ul
      aria-label={label}
      className={`m-0 list-none divide-y divide-slate-200 overflow-hidden rounded-card bg-white p-0 shadow-card-resting ${className}`}
    >
      {children}
    </ul>
  );
}

const ROW = "flex min-h-14 w-full items-center gap-3 px-4 py-2.5 text-left font-[inherit] text-ink";
const PRESSABLE =
  "cursor-pointer border-0 bg-transparent no-underline hover:bg-slate-50 active:bg-slate-100 " +
  "motion-safe:transition-colors motion-safe:duration-[var(--duration-fast)] " +
  "focus-visible:-outline-offset-3";

/**
 * @param {{
 *   icon?: import("react").ReactNode;
 *   title: import("react").ReactNode;
 *   detail?: import("react").ReactNode;
 *   trailing?: import("react").ReactNode;
 *   href?: string;
 *   onClick?: () => void;
 * }} props
 */
export function ListRow({ icon = null, title, detail = null, trailing = null, href, onClick }) {
  const pressable = Boolean(href || onClick);
  const content = (
    <>
      {icon && (
        <span aria-hidden="true" className="flex size-6 shrink-0 items-center justify-center text-slate-600">
          {icon}
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="block text-title">{title}</span>
        {detail && <span className="block text-body text-ink-muted">{detail}</span>}
      </span>
      {trailing && <span className="shrink-0 text-body text-ink-muted">{trailing}</span>}
      {pressable && <ChevronRight size={20} aria-hidden="true" className="shrink-0 text-slate-400" />}
    </>
  );

  return (
    <li>
      {href ? (
        <a href={href} onClick={onClick} className={`${ROW} ${PRESSABLE}`}>{content}</a>
      ) : onClick ? (
        <button type="button" onClick={onClick} className={`${ROW} ${PRESSABLE}`}>{content}</button>
      ) : (
        <div className={ROW}>{content}</div>
      )}
    </li>
  );
}
