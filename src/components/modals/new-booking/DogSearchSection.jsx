import { StaffCare } from "../../StaffCare.jsx";
import { useMemo, useRef, useEffect } from "react";
import { SERVICES, SIZE_THEME, SIZE_FALLBACK } from "../../../constants/index";
import { getServicePriceLabel } from "../../../engine/bookingRules";
import { AVAILABLE_ADDONS, getAddonPrice } from "../../../constants/salon";
import { IconSearch } from "../../icons/index.jsx";
import { SkeletonBlock } from "../../ui/Skeleton.jsx";
import { titleCase, buildSearchEntries } from "./helpers.js";
import { getDogsForHuman } from "../../../utils/directorySearch";

export function DogSearchSection({
  dogs,
  humans,
  dogsByHumanId,
  ensureDogsForHumans,
  dogEntries,
  selectedDateStr,
  dogQuery,
  setDogQuery,
  selectedHumanKey,
  selectedHumanId,
  addingAnotherDog,
  setAddingAnotherDog,
  primaryTheme,
  onSelectEntry,
  onAddAnotherDog,
  onRemoveDog,
  onServiceChange,
  onSizeChange,
  onAddonsChange,
  onClearAll,
  onOpenAddDog,
  onOpenNewClient,
  draftLocked = false,
  onSearchDogs,
  isSearchingDogs,
  setError,
}) {
  const searchRef = useRef(null);
  const hasDogs = dogEntries.length > 0;

  // Auto-focus the search field
  useEffect(() => {
    if (!hasDogs && searchRef.current) {
      searchRef.current.focus();
    }
  }, [hasDogs]);

  // Build search entries from current dogs state, filtered by query.
  // One entry per dog; owner + trusted humans are nested inside `entry.humans`.
  const filteredEntries = useMemo(() => {
    if (hasDogs) return [];
    // Quiet open: no pre-filled roster. Results appear only once staff
    // actually type — the resting state is the two-avenue choice below.
    if (!dogQuery.trim()) return [];
    const all = buildSearchEntries(dogs, humans);
    const q = dogQuery.toLowerCase().trim();
    return all.filter(e =>
      e.dog.name?.toLowerCase().includes(q) ||
      e.dog.breed?.toLowerCase().includes(q) ||
      e.humans.some(h => h.key?.toLowerCase().includes(q))
    ).slice(0, 8);
  }, [dogs, humans, hasDogs, dogQuery]);

  // Load the owner's full dog list on demand. The paginated `dogs` map (and
  // the last dog-name search that replaced it) often won't contain the
  // owner's other dogs, so we fetch them into dogsByHumanId — same pattern
  // HumanCardModal uses.
  useEffect(() => {
    if (selectedHumanId && ensureDogsForHumans) {
      ensureDogsForHumans([selectedHumanId]);
    }
  }, [selectedHumanId, ensureDogsForHumans]);

  // Same owner's other dogs for "add another" picker. Source the list from
  // dogsByHumanId (pagination-proof, populated above) and fall back to the
  // in-memory map only when we don't have the owner UUID.
  const sameOwnerDogs = useMemo(() => {
    if (!selectedHumanId && !selectedHumanKey) return [];
    const ownerDogs = selectedHumanId
      ? getDogsForHuman(
          { id: selectedHumanId, fullName: selectedHumanKey },
          dogs || {},
          dogsByHumanId || {},
        )
      : Object.values(dogs || {}).filter(d => d.humanId === selectedHumanKey);
    return ownerDogs.filter(d => !dogEntries.some(e => e.dog.id === d.id));
  }, [dogs, dogsByHumanId, selectedHumanId, selectedHumanKey, dogEntries]);

  return (
    <div className="px-6 pt-5 overflow-visible shrink-0 relative z-10">

      {/* ─── STEP 1: Dog Search / Dog Cards ─── */}
      {hasDogs ? (
        <div className="flex flex-col gap-2">
          {dogEntries.map((entry) => {
            // No fabricated size: an unsized dog gets the neutral theme and is
            // labelled honestly below (issue #683).
            const effectiveSize = entry.dog.size || entry.chosenSize || null;
            const dogTheme = SIZE_THEME[effectiveSize] || SIZE_FALLBACK;
            return (
            <div
              key={entry.dog.id}
              className="rounded-tile p-2.5 px-3.5 border-[1.5px]"
              style={{ background: dogTheme.light, borderColor: dogTheme.gradient[0] }}
            >
              <div className="flex items-center gap-2.5">
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center text-lg shrink-0"
                  style={{ background: dogTheme.gradient[0] }}
                >🐕</div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-extrabold" style={{ color: dogTheme.primary }}>
                    {titleCase(entry.dog.name)}
                    {entry.dog.alerts?.length > 0 && <span className="ml-1.5">⚠️</span>}
                  </div>
                  <div className="text-caption text-slate-800 flex items-center gap-1.5 flex-wrap">
                    {effectiveSize ? (
                      <span
                        className="text-micro font-bold uppercase tracking-wide rounded px-1.5 py-0.5 bg-white/80"
                        style={{ color: dogTheme.primary }}
                      >
                        {effectiveSize}
                      </span>
                    ) : (
                      <label className="text-micro font-bold uppercase tracking-wide flex items-center gap-1 text-brand-coral">
                        Size not set
                        <select
                          aria-label={`Set ${titleCase(entry.dog.name)}'s size`}
                          value=""
                          onChange={(e) => onSizeChange(entry.dog.id, e.target.value)}
                          className="text-micro font-bold uppercase rounded border-[1.5px] border-brand-coral bg-white px-1 py-0.5"
                        >
                          <option value="" disabled>Choose…</option>
                          <option value="small">Small</option>
                          <option value="medium">Medium</option>
                          <option value="large">Large</option>
                        </select>
                      </label>
                    )}
                    <span>{titleCase(entry.dog.breed)} · {titleCase(entry.humanKey)}</span>
                  </div>
                  <StaffCare dogId={entry.dog.id} />
                  {entry.dog.alerts?.length > 0 && (
                    <div className="text-micro text-brand-coral font-semibold mt-px">
                      {entry.dog.alerts.join(", ")}
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => onRemoveDog(entry.dog.id)}
                  disabled={draftLocked}
                  aria-label={`Remove ${titleCase(entry.dog.name)}`}
                  className="bg-transparent border-none cursor-pointer text-lg text-slate-500 font-bold py-1 px-2 rounded-md transition-all hover:text-brand-coral"
                >
                  ×
                </button>
              </div>
              {/* Inline service dropdown */}
              <select
                value={entry.service}
                onChange={(e) => onServiceChange(entry.dog.id, e.target.value)}
                aria-label={`Service for ${titleCase(entry.dog.name)}`}
                className="w-full mt-2 px-2.5 py-2 rounded-lg border border-slate-200 text-xs font-inherit font-semibold cursor-pointer bg-white text-slate-800 box-border"
              >
                {SERVICES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}{effectiveSize ? ` — ${getServicePriceLabel(s.id, effectiveSize)}` : ""}
                  </option>
                ))}
              </select>

              {/* Add-ons chips */}
              <div className="flex flex-wrap gap-1 mt-2" role="group" aria-label={`Add-ons for ${titleCase(entry.dog.name)}`}>
                {AVAILABLE_ADDONS.map((addon) => {
                  const active = (entry.addons || []).includes(addon);
                  const price = getAddonPrice(addon, selectedDateStr);
                  return (
                    <button
                      key={addon}
                      type="button"
                      onClick={() => onAddonsChange(entry.dog.id, addon)}
                      aria-pressed={active}
                      className={`px-2 py-[3px] rounded-full text-micro font-semibold border transition-colors ${
                        active
                          ? "bg-brand-cyan text-white border-brand-cyan"
                          : "bg-white text-slate-600 border-slate-200"
                      }`}
                    >
                      {addon}
                      {price > 0 ? ` +\u00A3${price}` : ""}
                    </button>
                  );
                })}
              </div>
            </div>
          );
          })}

          {/* Add another dog / Start over buttons */}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setAddingAnotherDog(true)}
              disabled={draftLocked}
              className="flex-1 py-2 px-3 rounded-lg border-[1.5px] border-dashed bg-white text-xs font-bold cursor-pointer font-inherit transition-all disabled:cursor-not-allowed disabled:opacity-60"
              style={{ borderColor: primaryTheme.gradient[0], color: primaryTheme.gradient[0] }}
              onMouseEnter={(e) => { e.currentTarget.style.background = primaryTheme.light; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = "var(--color-surface-card)"; }}
            >
              + Add another dog
            </button>
            <button
              type="button"
              onClick={onClearAll}
              disabled={draftLocked}
              className="py-2 px-3 rounded-lg border-[1.5px] border-slate-200 bg-white text-slate-500 text-xs font-bold cursor-pointer font-inherit transition-all hover:border-brand-coral hover:text-brand-coral disabled:cursor-not-allowed disabled:opacity-60"
            >
              Start over
            </button>
          </div>

          {/* Same-owner dog picker */}
          {addingAnotherDog && (
            <div className="bg-white border border-brand-paper-line rounded-tile shadow-[0_4px_16px_rgba(0,0,0,0.08)] overflow-hidden">
              <div className="px-3 py-2 text-caption font-bold text-slate-500 border-b border-slate-200">
                {titleCase(selectedHumanKey)}'s other dogs
              </div>
              {sameOwnerDogs.length === 0 ? (
                <div className="p-3 text-xs text-slate-500">
                  Just this one dog for them
                </div>
              ) : (
                sameOwnerDogs.map(dog => (
                  <div key={dog.id}
                    onMouseDown={() => onAddAnotherDog(dog)}
                    className="px-3 py-2.5 cursor-pointer border-b border-slate-200 transition-colors"
                    onMouseEnter={(e) => (e.currentTarget.style.background = primaryTheme.light)}
                    onMouseLeave={(e) => (e.currentTarget.style.background = "var(--color-surface-card)")}
                  >
                    <span className="text-body font-bold text-slate-800">{titleCase(dog.name)}</span>
                    <span className="text-xs text-slate-500 ml-1.5">
                      {titleCase(dog.breed)} · {dog.size || "size not set"}
                    </span>
                  </div>
                ))
              )}
              <div
                onMouseDown={() => onOpenAddDog?.()}
                className="px-3 py-2.5 cursor-pointer text-xs font-bold transition-colors"
                style={{ color: primaryTheme.gradient[0] }}
                onMouseEnter={(e) => (e.currentTarget.style.background = primaryTheme.light)}
                onMouseLeave={(e) => (e.currentTarget.style.background = "var(--color-surface-card)")}
              >
                + New dog for {titleCase(selectedHumanKey)}
              </div>
              <div className="px-3 py-1.5 border-t border-slate-200">
                <button type="button" onClick={() => setAddingAnotherDog(false)} className="bg-transparent border-none text-caption text-slate-500 cursor-pointer font-inherit p-0">Cancel</button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-2.5">
          {/* Two equal avenues, card for card. Returning customers: the
              search (auto-focused, results only once staff type). Brand-new
              customers: straight into the guided New Client wizard. Neither
              path reads as the afterthought. */}
          <div className="min-h-[104px] rounded-card border border-brand-teal/30 bg-brand-teal-tint p-3 flex flex-col justify-center">
            <label htmlFor="dog-search-input" className="text-caption font-extrabold text-brand-teal-text uppercase tracking-wide block mb-1.5">Returning customer</label>
            <div className="relative">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 flex pointer-events-none z-[1]">
              <IconSearch size={15} />
            </div>
            <input
              ref={searchRef}
              id="dog-search-input"
              placeholder="Start typing a dog's name, breed, or owner..."
              value={dogQuery}
              onChange={(e) => { setDogQuery(e.target.value); setError(""); onSearchDogs?.(e.target.value); }}
              className="w-full py-3 pl-9 pr-3.5 rounded-control border-[1.5px] border-slate-200 text-[15px] font-inherit box-border outline-none text-slate-800 transition-colors focus:border-brand-teal"
            />

            {/* Searching indicator — only when no local results */}
            {isSearchingDogs && dogQuery.trim().length > 0 && filteredEntries.length === 0 && (
              <div className="absolute top-full left-0 right-0 mt-1 z-30 bg-white border border-brand-paper-line rounded-tile shadow-[0_8px_24px_rgba(0,0,0,0.12)] px-3.5 py-3 text-body text-slate-500 italic">
                Looking for matches…
              </div>
            )}

            {/* Dropdown results — one card per dog, humans nested inside */}
            {filteredEntries.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1 z-30 bg-white border border-brand-paper-line rounded-tile shadow-[0_8px_24px_rgba(0,0,0,0.12)] max-h-[320px] overflow-auto">
                {filteredEntries.map((entry, idx) => {
                  const primaryHuman = entry.humans[0];
                  const selectPrimary = () =>
                    onSelectEntry({
                      dog: entry.dog,
                      humanKey: primaryHuman?.key || "",
                      humanPhone: primaryHuman?.phone || "",
                      isTrusted: primaryHuman?.isTrusted || false,
                      hasAlerts: entry.hasAlerts,
                    });
                  return (
                  <div
                    key={entry.dog.id}
                    className="px-3.5 py-2.5"
                    style={{ borderBottom: idx < filteredEntries.length - 1 ? "1px solid var(--color-slate-200)" : "none" }}
                  >
                    {/* Dog header — clickable, picks the primary owner by default */}
                    <button
                      type="button"
                      onMouseDown={selectPrimary}
                      aria-label={`Book ${titleCase(entry.dog.name)}${primaryHuman ? ` with ${titleCase(primaryHuman.key)}` : ""}`}
                      className="flex items-center gap-1.5 min-w-0 mb-1.5 w-full text-left bg-transparent border-none cursor-pointer p-0 font-[inherit] rounded-md transition-colors hover:bg-slate-50"
                    >
                      <span className="text-sm font-bold text-slate-800">{titleCase(entry.dog.name)}</span>
                      <span className="text-xs text-slate-400">—</span>
                      <span className="text-xs text-slate-500">{titleCase(entry.dog.breed)}</span>
                      {entry.hasAlerts && <span className="text-body" aria-label="Has alerts">⚠️</span>}
                    </button>

                    {/* Humans — each row is clickable to pick that (dog, human) pair */}
                    {entry.humans.length === 0 ? (
                      <button
                        type="button"
                        onMouseDown={() => onSelectEntry({ dog: entry.dog, humanKey: "", humanPhone: "", isTrusted: false, hasAlerts: entry.hasAlerts })}
                        className="w-full text-left px-2 py-1.5 rounded-md text-xs font-semibold text-slate-500 italic bg-transparent border-none cursor-pointer font-[inherit] hover:bg-slate-50"
                      >
                        No human listed — that's fine, carry on
                      </button>
                    ) : (
                      <div className="flex flex-col gap-1">
                        {entry.humans.map((human) => {
                          const labelBg = human.isTrusted ? "var(--color-brand-teal-tint)" : "#E0F7FC";
                          const labelColor = human.isTrusted ? "var(--color-brand-teal)" : "#0099BD";
                          const hoverBg = human.isTrusted ? "var(--color-brand-teal-tint)" : "#E0F7FC";
                          // When the humans map hasn't loaded yet, the entry is
                          // marked missing. Show a shimmer instead of the
                          // misleading "Unknown owner" text — the row will
                          // re-render once humans hydrate.
                          const stillLoading = human.missing && Object.keys(humans || {}).length === 0;
                          return (
                            <button
                              key={human.key}
                              type="button"
                              aria-label={`Book ${titleCase(entry.dog.name)} with ${stillLoading ? "this owner" : titleCase(human.key)}${human.isTrusted ? " (trusted)" : " (owner)"}`}
                              onMouseDown={() => onSelectEntry({ dog: entry.dog, humanKey: human.key, humanPhone: human.phone, isTrusted: human.isTrusted, hasAlerts: entry.hasAlerts })}
                              className="flex items-center gap-2 w-full text-left px-2 py-1.5 rounded-md transition-colors bg-transparent border-none cursor-pointer font-[inherit]"
                              onMouseEnter={(e) => (e.currentTarget.style.background = hoverBg)}
                              onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                            >
                              <span
                                className="text-[9px] font-bold py-0.5 px-[7px] rounded-md shrink-0 uppercase tracking-wide"
                                style={{ background: labelBg, color: labelColor }}
                              >{human.isTrusted ? "Trusted" : "Customer"}</span>
                              {stillLoading ? (
                                <SkeletonBlock className="h-3 w-24" />
                              ) : (
                                <span className="text-xs font-semibold text-slate-800 truncate">{titleCase(human.key)}</span>
                              )}
                              {human.phone && (
                                <span className="text-xs text-slate-500 truncate">· {human.phone}</span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                  );
                })}
              </div>
            )}

            {/* No results + add buttons */}
            {!isSearchingDogs && dogQuery.trim().length >= 2 && filteredEntries.length === 0 && (
              <div className="absolute top-full left-0 right-0 mt-1 z-30 bg-white border border-brand-paper-line rounded-tile shadow-[0_8px_24px_rgba(0,0,0,0.12)] p-3.5">
                <div className="text-body text-slate-500 mb-2.5">
                  Can't find anyone with "{dogQuery}" — try another name
                </div>
                {/* Two create paths: "+ New Dog" is the quick single-dog add
                    (owner created inline, resumes this booking); "New customer"
                    hands off to the guided New Client wizard for a brand-new
                    client. */}
                <button type="button" onClick={() => onOpenAddDog?.()} className="w-full py-[10px] px-3 rounded-lg border-none bg-brand-cyan text-white text-sm font-bold cursor-pointer font-inherit">+ New Dog</button>
                <div className="mt-2 pt-2 border-t border-slate-100 text-center">
                  <button type="button" onClick={() => onOpenNewClient?.()} className="bg-transparent border-none text-brand-teal-text text-caption font-bold cursor-pointer font-inherit hover:underline">New customer</button>
                </div>
              </div>
            )}
            </div>
          </div>

          {/* The second avenue: a card-weight button into the guided New
              Client wizard. aria-label pins the accessible name to "New
              customer" (the subtitle is decoration, hidden from AT). */}
          <button
            type="button"
            onClick={() => onOpenNewClient?.()}
            aria-label="New customer"
            className="w-full min-h-[104px] text-left rounded-card border border-brand-yellow-dark/40 bg-[#FFF8E0] p-3 cursor-pointer font-inherit transition-colors hover:border-brand-yellow-dark hover:bg-[#FFF3C7] focus-visible:ring-2 focus-visible:ring-brand-yellow-dark/50 flex flex-col justify-center"
          >
            <span className="text-caption font-extrabold text-[#5C4600] uppercase tracking-wide block mb-0.5">New customer</span>
            <span aria-hidden="true" className="text-body text-[#5C4600]/75 block">
              Set them up & take their first booking
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
