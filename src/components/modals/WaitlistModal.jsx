import { SERVICES } from "../../constants";
import { useState, useEffect, useMemo } from "react";
import { X } from "lucide-react";
import { useToast } from "../../contexts/ToastContext.jsx";
import { ConfirmDialog } from "../shared/ConfirmDialog.jsx";
import { HeaderIconButton } from "./shell/index.js";
import { InlineError } from "../ui/InlineError.jsx";
import { logger } from "../../lib/logger";
import { toDateStr } from "../../supabase/transforms";
import { ModalShell } from "../ui";
import { useWaitlistCandidates } from "../../hooks/useWaitlistCandidates";

export function WaitlistModal({
  onClose,
  currentDateObj,
  humans,
  dogs,
  dogsByHumanId,
  ensureDogsForHumans,
  onOpenHuman,
  waitlist,
  loading = false,
  error,
  joinWaitlist,
  leaveWaitlist,
}) {
  const toast = useToast();
  const [showAdd, setShowAdd] = useState(false);
  const [addingId, setAddingId] = useState(null);
  const [confirmRemove, setConfirmRemove] = useState(null);
  const [term, setTerm] = useState("");

  const titleId = "waitlist-modal-title";
  const local = useMemo(
    () => ({ humans: Object.values(humans || {}), dogs: Object.values(dogs || {}) }),
    [humans, dogs],
  );
  const { candidates, searching, failed } = useWaitlistCandidates(term, local);
  const waitingIds = useMemo(
    () => new Set((waitlist || []).map((entry) => entry?.humans?.id ?? entry?.human_id).filter(Boolean)),
    [waitlist],
  );
  const closeAdd = () => {
    setShowAdd(false);
    setTerm("");
  };

  const waitlistHumanIdsKey = useMemo(
    () =>
      (waitlist || [])
        .map((entry) => entry?.humans?.id)
        .filter(Boolean)
        .join(","),
    [waitlist],
  );

  useEffect(() => {
    if (!ensureDogsForHumans || !waitlistHumanIdsKey) return;
    ensureDogsForHumans(waitlistHumanIdsKey.split(","));
  }, [ensureDogsForHumans, waitlistHumanIdsKey]);

  const dateLabel = currentDateObj.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });

  const handleJoin = async (humanId) => {
    if (!humanId) return;
    setAddingId(humanId);
    try {
      // Local calendar day. toISOString() is UTC, so a Europe/London midnight
      // during BST is the previous date. toDateStr matches the day on screen
      // and the date useWaitlist queries by.
      await joinWaitlist(humanId, toDateStr(currentDateObj));
      closeAdd();
    } catch (err) {
      logger.error("WaitlistModal action failed", err);
      toast.show("Couldn't add to the waitlist — try again?", "error");
    } finally {
      setAddingId(null);
    }
  };

  return (
    <>
    <ModalShell
      onClose={onClose}
      titleId={titleId}
      accent="#10B981"
      widthClass="w-[min(480px,95vw)]"
      bodyClassName="p-4 flex flex-col gap-3"
      rootClassName="bm-fields"
      header={
        <header className="flex items-start justify-between gap-3 px-5 pt-5 pb-4 bg-[var(--color-brand-paper)]">
          <div className="flex-1 min-w-0">
            <span className="text-label text-ink-muted">
              Waitlist
            </span>
            <h2
              id={titleId}
              className="text-xl md:text-2xl font-bold font-display text-brand-ink leading-tight mt-1"
            >
              {dateLabel} ({waitlist.length})
            </h2>
          </div>
          <HeaderIconButton label="Close waitlist" onClick={onClose}>
            <X size={16} strokeWidth={2.2} aria-hidden="true" />
          </HeaderIconButton>
        </header>
      }
    >
        {!showAdd ? (
          <button
            type="button"
            onClick={() => setShowAdd(true)}
            className="self-start inline-flex items-center min-h-[44px] text-xs font-bold text-emerald-700 bg-white hover:bg-emerald-100 border border-emerald-200 rounded-full px-4 py-1.5 cursor-pointer transition-colors"
          >
            + Add Person
          </button>
        ) : (
          <div className="flex flex-col gap-2 bg-white p-2 rounded-lg border border-emerald-200">
            <div className="flex gap-2">
              <label className="sr-only" htmlFor="waitlist-add-search">
                Search customers by name, phone or dog
              </label>
              <input
                id="waitlist-add-search"
                type="search"
                autoFocus
                autoComplete="off"
                value={term}
                onChange={(e) => setTerm(e.target.value)}
                placeholder="Name, phone or dog…"
                className="flex-1 min-w-0 p-2 rounded-md border border-slate-200 text-sm"
              />
              <button
                type="button"
                onClick={closeAdd}
                className="text-xs font-bold text-brand-coral bg-brand-coral-light border-none rounded-md px-3 py-1.5 cursor-pointer"
              >
                Cancel
              </button>
            </div>
            {term.trim().length > 0 && (
              <ul aria-label="Matching customers" className="list-none m-0 p-0 flex flex-col gap-1 max-h-64 overflow-y-auto">
                {candidates.map((person) => {
                  const already = waitingIds.has(person.id);
                  return (
                    <li key={person.id}>
                      <button
                        type="button"
                        disabled={already || addingId !== null}
                        onClick={() => handleJoin(person.id)}
                        className="w-full text-left min-h-[44px] px-3 py-2 rounded-md border border-slate-100 bg-white hover:bg-emerald-50 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer font-[inherit]"
                      >
                        <span className="block text-body font-bold text-slate-800 truncate">
                          {person.fullName || "Unnamed customer"}
                          {already && <span className="ml-2 text-caption font-semibold text-emerald-700">Already waiting</span>}
                          {addingId === person.id && <span className="ml-2 text-caption font-semibold text-slate-500">Adding…</span>}
                        </span>
                        <span className="block text-caption text-slate-500 truncate">
                          {[person.phone, person.dogNames.join(", ")].filter(Boolean).join(" · ") || "No phone or dogs on file"}
                        </span>
                      </button>
                    </li>
                  );
                })}
                {searching && (
                  <li role="status" className="text-caption italic text-slate-500 px-1 py-1">Searching all customers…</li>
                )}
                {failed && (
                  <li role="alert" className="text-caption text-brand-coral px-1 py-1">
                    Couldn’t search all customers. Showing only the ones already loaded.
                  </li>
                )}
                {!searching && candidates.length === 0 && (
                  <li className="text-caption italic text-slate-500 px-1 py-1">
                    {term.trim().length < 2 && !failed ? "Keep typing…" : "No customers or dogs match that."}
                  </li>
                )}
              </ul>
            )}
          </div>
        )}

        <InlineError message={error} />

        {loading && (waitlist || []).length === 0 ? (
          <div className="text-center text-xs italic text-slate-500 py-6" role="status">
            Loading the waitlist…
          </div>
        ) : (waitlist || []).length > 0 ? (
          <ul className="list-none m-0 p-0 flex flex-col gap-1">
            {waitlist.map((entry) => {
              const h = entry.humans;
              const theirDogs =
                dogsByHumanId?.[h.id] ||
                Object.values(dogs || {}).filter((d) => d._humanId === h.id);
              const requested = entry.requested_services || {};
              const dogNames = theirDogs.filter(d => !Object.keys(requested).length || requested[d.id]).map(d => [d.name, SERVICES.find(s => s.id === requested[d.id])?.name].filter(Boolean).join(" · ")).join(", ") || "No dogs";
              return (
                <li
                  key={entry.id}
                  className="group flex items-center gap-2 bg-white py-2 px-3 rounded-lg border border-emerald-100 transition-colors hover:border-emerald-300"
                >
                  <button
                    type="button"
                    onClick={() => onOpenHuman && onOpenHuman(h.id)}
                    className="min-w-0 flex-1 text-left bg-transparent border-none cursor-pointer p-0 font-[inherit]"
                  >
                    <div className="text-body font-bold text-slate-800 truncate">
                      {h.name} {h.surname}
                    </div>
                    <div className="text-caption text-slate-500">
                      {h.phone} · {dogNames} · {entry.preference}
                      {entry.offered_until && <div>{Date.parse(entry.offered_until)>Date.now()
                        ? "Held until "+new Date(entry.offered_until).toLocaleTimeString("en-GB",{timeZone:"Europe/London",hour:"2-digit",minute:"2-digit"})
                        : "Offer ended"} · Notification {entry.offer_delivery}</div>}
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setConfirmRemove({
                        id: entry.id,
                        humanId: h.id,
                        name: `${h.name} ${h.surname}`,
                      })
                    }
                    aria-label="Remove from waitlist"
                    title="Remove"
                    className="text-caption font-bold text-brand-coral bg-transparent border-none cursor-pointer hover:underline shrink-0"
                  >
                    Remove
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="text-center text-xs italic text-slate-500 py-3">
            All caught up — no one waiting today
          </div>
        )}
    </ModalShell>

      {confirmRemove && (
        <ConfirmDialog
          title="Remove from waitlist?"
          message={`${confirmRemove.name} will be removed from this date's waitlist.`}
          confirmLabel="Remove"
          variant="danger"
          onConfirm={async () => {
            const { name, humanId } = confirmRemove;
            const dateStr = toDateStr(currentDateObj);
            await leaveWaitlist(confirmRemove.id);
            setConfirmRemove(null);
            toast.show(`${name} removed from waitlist`, "success", () =>
              joinWaitlist(humanId, dateStr),
            );
          }}
          onCancel={() => setConfirmRemove(null)}
        />
      )}
    </>
  );
}
