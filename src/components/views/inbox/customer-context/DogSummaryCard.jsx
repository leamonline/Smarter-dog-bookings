// ============================================================
// src/components/views/inbox/customer-context/DogSummaryCard.jsx
//
// One dog on the Customer tab: the name, then breed · size (SizeDot plus the
// size written as a word, so size never rests on colour), then any safety
// alerts. Grooming notes sit in their own section below the dogs.
// ============================================================

import { SizeDot } from "../../../ui/index.js";
import { titleCase } from "../../../../utils/text";

const SIZE_WORDS = { small: "Small", medium: "Medium", large: "Large" };

const ALERT_PILL_CLASS =
  "inline-flex items-center rounded-full border border-rose-200 bg-rose-100 px-1.5 py-0.5 text-micro font-bold uppercase tracking-wide text-rose-800";

export function DogSummaryCard({ dog }) {
  if (!dog) return null;
  const name = titleCase(dog.name || "Unnamed dog");
  const breed = dog.breed ? titleCase(dog.breed) : "";
  const sizeWord = SIZE_WORDS[dog.size] || "";

  return (
    <div className="min-w-0">
      <p className="truncate text-base font-bold text-brand-ink">{name}</p>
      {(breed || sizeWord) && (
        <p className="flex min-w-0 flex-wrap items-center gap-x-1.5 text-sm text-ink-muted">
          {breed && <span className="truncate">{breed}</span>}
          {breed && sizeWord && <span aria-hidden="true">·</span>}
          {sizeWord && (
            <span className="inline-flex items-center gap-1">
              <SizeDot size={dog.size} dim={16} />
              <span aria-hidden="true">{sizeWord}</span>
            </span>
          )}
        </p>
      )}
      {dog.alerts?.length > 0 && (
        <ul aria-label={`Alerts for ${name}`} className="m-0 mt-1.5 flex list-none flex-wrap gap-1 p-0">
          {dog.alerts.map((alert) => (
            <li key={alert} className={ALERT_PILL_CLASS}>{alert}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
