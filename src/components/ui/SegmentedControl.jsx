// src/components/ui/SegmentedControl.jsx
//
// One choice from two to five short options, with a thumb that slides to the chosen
// one. Built on real radio inputs, so arrow keys, form behaviour and "2 of 3" in a
// screen reader come from the browser. For independent on/off filters use
// ToggleChip; for more options, or long ones, use Select.
import { useId } from "react";

/**
 * @param {{
 *   label: string;
 *   value: string;
 *   onChange: (value: string) => void;
 *   options: Array<{ value: string; label: import("react").ReactNode; disabled?: boolean }>;
 *   className?: string;
 * }} props `label` names the group for assistive technology; it is not shown.
 */
export function SegmentedControl({ label, value, onChange, options, className = "" }) {
  const name = useId();
  const index = options.findIndex((option) => option.value === value);

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={`relative grid auto-cols-fr grid-flow-col rounded-full bg-slate-200 p-1 ${className}`}
    >
      {index >= 0 && (
        <span
          aria-hidden="true"
          data-segment-thumb
          className="absolute inset-y-1 left-1 rounded-full bg-white shadow-sm motion-safe:transition-transform motion-safe:duration-[var(--duration-slow)] motion-safe:ease-spring"
          style={{
            width: `calc((100% - 0.5rem) / ${options.length})`,
            transform: `translateX(${index * 100}%)`,
          }}
        />
      )}
      {options.map((option) => (
        <label
          key={option.value}
          className={
            "relative flex min-h-9 min-w-0 cursor-pointer select-none items-center justify-center rounded-full px-3 text-center text-sm font-semibold pointer-coarse:min-h-11 " +
            "motion-safe:transition-colors motion-safe:duration-[var(--duration-base)] " +
            "has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink " +
            "has-disabled:cursor-not-allowed has-disabled:text-slate-500 " +
            (option.value === value ? "text-ink" : "text-slate-600 hover:text-ink")
          }
        >
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={option.value === value}
            disabled={option.disabled}
            onChange={() => onChange(option.value)}
            className="sr-only"
          />
          {option.label}
        </label>
      ))}
    </div>
  );
}
