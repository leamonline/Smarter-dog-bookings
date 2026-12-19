import { useEffect, useMemo, useState } from "react";
import { X } from "lucide-react";
import { Button, ModalShell } from "../ui";
import { HeaderIconButton } from "./shell/index.js";
import { onFreedSpace } from "../../hooks/waitlistIntents";
import {
  refreshWaitlistUpcoming,
  useWaitlistUpcoming,
} from "../../supabase/hooks/useWaitlistUpcoming";
import {
  liveOfferLabel,
  preferenceFitsSlot,
  waitlistPersonId,
  waitlistPersonName,
} from "../../engine/waitlistDisplay";

const TITLE_ID = "freed-space-waitlist-title";

/**
 * After staff cancel or delete a booking, shows who is on the waitlist for
 * that day, people whose time preference suits the freed slot first. It
 * sends nothing: staff choose whether to book someone or contact them.
 * When nobody is waiting it never appears.
 */
export function FreedSpaceWaitlistPrompt({ onOpenHuman, onBookPerson }) {
  const { entries } = useWaitlistUpcoming();
  const [space, setSpace] = useState(null);

  useEffect(
    () =>
      onFreedSpace((freed) => {
        setSpace(freed);
        // A customer may have joined since the store last read.
        refreshWaitlistUpcoming();
      }),
    [],
  );

  const waiting = useMemo(() => {
    if (!space) return [];
    return entries
      .filter((entry) => entry.target_date === space.dateStr)
      .map((entry) => ({ entry, fits: preferenceFitsSlot(entry.preference, space.slot) }))
      .sort((a, b) => Number(b.fits) - Number(a.fits));
  }, [entries, space]);

  if (!space || waiting.length === 0) return null;

  const close = () => setSpace(null);
  const dayLabel = new Date(`${space.dateStr}T12:00:00`).toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  const what = [space.dogName ? `${space.dogName}’s` : "A", space.slot, "booking"].filter(Boolean).join(" ");

  return (
    <ModalShell
      onClose={close}
      titleId={TITLE_ID}
      accent="#F59E0B"
      widthClass="w-[min(460px,95vw)]"
      mobilePresentation="sheet"
      bodyClassName="p-4 flex flex-col gap-3"
      header={
        <header className="flex items-start justify-between gap-3 px-5 pt-5 pb-3 bg-[var(--color-brand-paper)]">
          <div className="flex-1 min-w-0">
            <span className="text-label text-ink-muted">Waitlist</span>
            <h2 id={TITLE_ID} className="text-xl font-bold font-display text-brand-ink leading-tight mt-1">
              A space opened on {dayLabel}
            </h2>
            <p className="text-caption text-slate-600 mt-1 mb-0">
              {what} is off the diary. {waiting.length} {waiting.length === 1 ? "person is" : "people are"} waiting
              for this day.
            </p>
          </div>
          <HeaderIconButton label="Close" onClick={close}>
            <X size={16} strokeWidth={2.2} aria-hidden="true" />
          </HeaderIconButton>
        </header>
      }
      footer={
        <div className="flex justify-end px-4 pb-4">
          <Button variant="ghost" onClick={close}>
            Not now
          </Button>
        </div>
      }
    >
      <ul className="list-none m-0 p-0 flex flex-col gap-1.5" aria-label="People waiting">
        {waiting.map(({ entry, fits }) => {
          const id = waitlistPersonId(entry);
          const name = waitlistPersonName(entry);
          const offer = liveOfferLabel(entry);
          return (
            <li key={entry.id} className="flex items-center gap-2 rounded-lg border border-brand-mustard-tint bg-white px-3 py-2">
              <Button
                variant="unstyled"
                disabled={!id || !onOpenHuman}
                onClick={() => {
                  close();
                  onOpenHuman?.(id);
                }}
                className="min-w-0 flex-1 text-left bg-transparent border-none p-0 cursor-pointer font-[inherit]"
              >
                <span className="block text-body font-bold text-slate-800 truncate">{name}</span>
                <span className="block text-caption text-slate-500">
                  {[entry.preference || "Any time", space.slot && (fits ? `suits ${space.slot}` : `not ${space.slot}`), offer]
                    .filter(Boolean)
                    .join(" · ")}
                </span>
              </Button>
              {id && onBookPerson && (
                <Button
                  size="sm"
                  className="shrink-0"
                  onClick={() => {
                    close();
                    onBookPerson({ humanId: id, dateStr: space.dateStr, slot: space.slot || "" });
                  }}
                  aria-label={`Book ${name}${space.slot ? ` at ${space.slot}` : ""}`}
                >
                  Book
                </Button>
              )}
            </li>
          );
        })}
      </ul>
    </ModalShell>
  );
}
