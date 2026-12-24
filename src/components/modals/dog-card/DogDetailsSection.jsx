import { Dog as DogIcon } from "lucide-react";
import { ALERT_OPTIONS } from "../../../constants/index";
import { IconSearch } from "../../icons/index.jsx";
import { PanelShell } from "../shell/index.js";
import { Input, Select, Textarea } from "../../ui/index.js";

const SECTION_LABEL_CLS = "font-extrabold text-xs uppercase tracking-wide text-ink-muted";
const INPUT_CLS = "w-full px-3 py-2 rounded-lg border border-slate-200 text-body outline-none font-inherit text-slate-800 box-border";

export function DogDetailsSection({
  notesOnly,
  // Owner edit
  editOwnerLabel,
  showOwnerSearch,
  setShowOwnerSearch,
  ownerSearchQuery,
  setOwnerSearchQuery,
  ownerSearchResults,
  setEditOwnerId,
  // Groom notes
  editNotes,
  setEditNotes,
  // Optional profile fields (staff-only)
  editSex,
  setEditSex,
  editColour,
  setEditColour,
  editNeutered,
  setEditNeutered,
  editIsPregnant,
  setEditIsPregnant,
  editMicrochip,
  setEditMicrochip,
  editVet,
  setEditVet,
  // Alerts
  editAlerts,
  setEditAlerts,
  hasAllergy,
  setHasAllergy,
  allergyInput,
  setAllergyInput,
  // Price
  editPrice,
  setEditPrice,
  // Size (staff-only — modal is only mounted in the staff app)
  editSize,
  setEditSize,
  sizeAutoSet,
  sizeOverridden,
}) {
  const notes = (
    <div className="py-2.5 border-b border-slate-100">
      <div className={`${SECTION_LABEL_CLS} mb-1.5`}>
        Grooming notes · All visits
      </div>
      <Textarea
        autoFocus={notesOnly}
        aria-label="Grooming notes"
        value={editNotes}
        onChange={(e) => setEditNotes(e.target.value)}
        className="resize-y min-h-[60px]"
      />
    </div>
  );
  if (notesOnly) return <section className="bg-white px-4 rounded-card">{notes}</section>;

  const alertsEdit = (
    <div className="mb-3">
      <div
        className={`${SECTION_LABEL_CLS} mb-2.5 text-center`}
       
      >
        Alerts
      </div>
      <div className="flex flex-wrap gap-2 justify-center">
        {ALERT_OPTIONS.map((opt) => {
          const active = editAlerts.includes(opt.label);
          return (
            <button
              key={opt.label}
              type="button"
              onClick={() => {
                if (active)
                  setEditAlerts(editAlerts.filter((a) => a !== opt.label));
                else setEditAlerts([...editAlerts, opt.label]);
              }}
              className="px-3 py-1.5 rounded-card text-xs font-bold cursor-pointer transition-all"
              style={{
                background: active ? opt.color : "var(--color-surface-card)",
                color: active ? "var(--color-surface-card)" : opt.color,
                border: `2px solid ${opt.color}`,
              }}
            >
              {opt.label}
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setHasAllergy(!hasAllergy)}
          className="px-3 py-1.5 rounded-card text-xs font-bold cursor-pointer transition-all"
          style={{
            background: hasAllergy ? "var(--color-brand-coral)" : "var(--color-surface-card)",
            color: hasAllergy ? "var(--color-surface-card)" : "var(--color-brand-coral)",
            border: "2px solid var(--color-brand-coral)",
          }}
        >
          Allergy
        </button>
      </div>
      {hasAllergy && (
        <div className="mt-2.5 flex justify-center">
          <Input
            type="text"
            placeholder="Allergic to..."
            aria-label="Allergic to"
            value={allergyInput}
            onChange={(e) => setAllergyInput(e.target.value)}
            className="text-center"
            style={{ borderColor: "var(--color-brand-coral)", borderWidth: 2 }}
          />
        </div>
      )}
    </div>
  );

  return (
    <>
      {alertsEdit}
        <PanelShell eyebrow="Dog details" icon={DogIcon} accent="slate" className="mb-3">
          {notes}
          {/* Owner edit */}
          <div className="py-2.5 border-b border-slate-100">
            <div className={`${SECTION_LABEL_CLS} mb-1.5`}>Customer</div>
            <div
              onClick={() => setShowOwnerSearch(!showOwnerSearch)}
              className={`${INPUT_CLS} cursor-pointer flex justify-between items-center ${showOwnerSearch ? "bg-blue-50" : "bg-white"}`}
            >
              <span className="font-semibold">{editOwnerLabel || "Select customer..."}</span>
              <span className="text-caption text-slate-500">
                {showOwnerSearch ? "\u25b2" : "\u25bc"}
              </span>
            </div>
            {showOwnerSearch && (
              <div className="mt-1.5">
                <div className="relative">
                  <div className="absolute left-2.5 top-1/2 -translate-y-1/2 flex">
                    <IconSearch size={14} />
                  </div>
                  <Input
                    type="text"
                    placeholder="Search by name or phone..."
                    aria-label="Search customers"
                    value={ownerSearchQuery}
                    onChange={(e) => setOwnerSearchQuery(e.target.value)}
                    autoFocus
                    className="pl-8"
                    style={{ borderColor: "var(--color-brand-cyan)" }}
                  />
                </div>
                {ownerSearchResults.length > 0 && (
                  <div className="mt-1 border border-slate-200 rounded-lg overflow-hidden">
                    {ownerSearchResults.map((candidate) => {
                      const fullName = candidate.fullName || `${candidate.name || ""} ${candidate.surname || ""}`.trim();
                      return (
                        <div
                          key={candidate.id}
                          onClick={() => {
                            setEditOwnerId(candidate.id);
                            setOwnerSearchQuery("");
                            setShowOwnerSearch(false);
                          }}
                          className="px-3 py-2 cursor-pointer border-b border-slate-200 transition-colors hover:bg-blue-50"
                        >
                          <div className="text-body font-semibold text-slate-800">{fullName}</div>
                          {candidate.phone && (
                            <div className="text-xs text-slate-500">{candidate.phone}</div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
                {ownerSearchQuery.trim() && ownerSearchResults.length === 0 && (
                  <div className="text-xs text-slate-500 mt-1.5 text-center">
                    No matching customers found
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Size edit (staff-only — controls grooming workflow + pricing) */}
          <div className="py-2.5 border-b border-slate-100">
            <div className={`${SECTION_LABEL_CLS} mb-1.5 flex items-center gap-1.5`}>
              <span>Size</span>
              {sizeAutoSet && !sizeOverridden && (
                <span className="font-medium normal-case tracking-normal text-brand-green text-caption">
                  auto
                </span>
              )}
            </div>
            <Select
              value={editSize}
              onChange={(e) => setEditSize(e.target.value)}
              aria-label="Dog size"
              className="cursor-pointer w-[140px]"
            >
              {!editSize && <option value="">Select size</option>}
              <option value="small">Small</option>
              <option value="medium">Medium</option>
              <option value="large">Large</option>
            </Select>
          </div>

          {/* Sex & Neutered edit */}
          <div className="py-2.5 border-b border-slate-100 grid grid-cols-2 gap-2.5">
            <div>
              <div className={`${SECTION_LABEL_CLS} mb-1.5`}>Sex</div>
              <Select
                value={editSex}
                onChange={(e) => setEditSex(e.target.value)}
                aria-label="Dog sex"
                className="cursor-pointer"
              >
                <option value="">Select</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
              </Select>
            </div>
            <div>
              <div className={`${SECTION_LABEL_CLS} mb-1.5`}>Neutered</div>
              <Select
                value={editNeutered}
                onChange={(e) => setEditNeutered(e.target.value)}
                aria-label="Neutered"
                className="cursor-pointer"
              >
                <option value="">Select</option>
                <option value="yes">Neutered</option>
                <option value="no">Not neutered</option>
              </Select>
            </div>
          </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={editIsPregnant}
                onChange={(e) => setEditIsPregnant(e.target.checked)}
                aria-label="Pregnant"
              />
              <span className={SECTION_LABEL_CLS}>Pregnant</span>
            </label>

          {/* Colour edit */}
          <div className="py-2.5 border-b border-slate-100">
            <div className={`${SECTION_LABEL_CLS} mb-1.5`}>
              Colour & markings
            </div>
            <Input
              type="text"
              value={editColour}
              onChange={(e) => setEditColour(e.target.value)}
              placeholder="Black &amp; tan"
              
            />
          </div>

          {/* Microchip edit */}
          <div className="py-2.5 border-b border-slate-100">
            <div className={`${SECTION_LABEL_CLS} mb-1.5`}>
              Microchip
            </div>
            <Input
              type="text"
              value={editMicrochip}
              onChange={(e) => setEditMicrochip(e.target.value)}
              placeholder="985..."
              
            />
          </div>

          {/* Vet edit */}
          <div className="py-2.5 border-b border-slate-100">
            <div className={`${SECTION_LABEL_CLS} mb-1.5`}>
              Vet
            </div>
            <Input
              type="text"
              value={editVet}
              onChange={(e) => setEditVet(e.target.value)}
              placeholder="Vet practice"
              
            />
          </div>

          {/* Price edit */}
          <div className="py-2.5">
            <div className={`${SECTION_LABEL_CLS} mb-1.5`}>
              Usual price ({"\u00a3"})
            </div>
            <Input
              type="number"
              min="0"
              step="1"
              value={editPrice}
              onChange={(e) => setEditPrice(e.target.value)}
              placeholder="e.g. 42"
              className="w-[120px]"
            />
          </div>
        </PanelShell>
    </>
  );
}
