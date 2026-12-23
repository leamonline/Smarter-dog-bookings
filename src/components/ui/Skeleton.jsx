// src/components/ui/Skeleton.jsx
//
// Skeleton placeholders shown while route-level data loads. Replace
// the full-screen "Loading..." overlay so the top nav stays mounted
// and the user knows roughly what's coming. Each shape mirrors the
// final layout of the view it stands in for.

import "./skeleton.css";

export function SkeletonBlock({ className = "", style }) {
  return (
    <div
      className={`bg-slate-200/70 rounded animate-skeleton-pulse ${className}`}
      style={style}
      aria-hidden="true"
    />
  );
}

// Internal alias so existing callers inside this file don't change.
const Block = SkeletonBlock;

export function CardGridSkeleton({
  rows = 3,
  cols = 3,
  className = "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4",
  cardClassName = "h-[140px]",
}) {
  const cells = rows * cols;
  return (
    <div
      role="status"
      aria-label="Loading directory"
      className={className}
    >
      {Array.from({ length: cells }).map((_, i) => (
        <div key={i} className={`bg-white rounded-tile border border-slate-200 overflow-hidden flex flex-col ${cardClassName}`}>
          <Block className="h-[3px] rounded-none" />
          <div className="p-3.5 px-4 flex-1 flex flex-col gap-2">
            <Block className="h-4 w-2/3" />
            <Block className="h-3 w-1/2" />
            <Block className="h-3 w-1/3 mt-auto" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ThreadSkeleton({ bubbles = 5 }) {
  return (
    <div role="status" aria-label="Loading conversation" className="flex flex-col gap-2 p-4">
      {Array.from({ length: bubbles }).map((_, i) => {
        const outbound = i % 3 === 1;
        return (
          <div key={i} className={`flex ${outbound ? "justify-end" : "justify-start"}`}>
            <Block
              className="rounded-card"
              style={{ width: `${50 + ((i * 13) % 30)}%`, height: 36 + (i % 3) * 8 }}
            />
          </div>
        );
      })}
    </div>
  );
}

// Stacked text lines — body/paragraph placeholder. Last line is shorter.
export function SkeletonText({ lines = 3, lastWidth = "60%", className = "" }) {
  return (
    <div className={`flex flex-col gap-2 ${className}`} role="status" aria-label="Loading">
      {Array.from({ length: lines }).map((_, i) => (
        <Block
          key={i}
          className="h-3 rounded"
          style={{ width: i === lines - 1 ? lastWidth : "100%" }}
        />
      ))}
    </div>
  );
}

// Stands in for a ListGroup: same card, same row height, so nothing shifts when the
// rows arrive.
export function ListSkeleton({ rows = 3, label = "Loading list" }) {
  return (
    <div role="status" aria-label={label} className="divide-y divide-slate-200 overflow-hidden rounded-card bg-white shadow-card-resting">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex min-h-14 items-center gap-3 px-4 py-2.5">
          <Block className="size-6 rounded-full" />
          <div className="flex flex-1 flex-col gap-2">
            <Block className="h-4 w-2/5" />
            <Block className="h-3 w-3/5" />
          </div>
        </div>
      ))}
    </div>
  );
}

// Circular placeholder — avatars, dots.
export function SkeletonCircle({ size = 40, className = "" }) {
  return <Block className={`rounded-full ${className}`} style={{ width: size, height: size }} />;
}

// A flat, still, neutral area with the word "Loading" in it. Use it where a
// shaped placeholder could be mistaken for the real thing: charts, figures and
// money. It never draws bars, numbers or rows.
export function LoadingBlock({ label = "Loading…", className = "min-h-32" }) {
  return (
    <div
      role="status"
      aria-busy="true"
      className={`flex items-center justify-center rounded-card bg-slate-100 px-4 py-3 text-center text-sm font-semibold text-ink-muted ${className}`}
    >
      {label}
    </div>
  );
}

// Reports: a row of plain cards while the figures load.
export function SkeletonKpiRow({ count = 4 }) {
  return (
    <div role="status" aria-busy="true" aria-label="Loading figures" className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          aria-hidden="true"
          className="flex min-h-24 items-center justify-center rounded-card bg-slate-100 text-sm font-semibold text-ink-muted"
        >
          Loading…
        </div>
      ))}
    </div>
  );
}

// Reports: one flat block where a chart will go. No bars: on a glance they
// read as real takings.
export function SkeletonChart() {
  return <LoadingBlock label="Loading chart…" className="min-h-56" />;
}
