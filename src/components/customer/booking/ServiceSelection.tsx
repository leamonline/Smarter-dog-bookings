import { ToggleChip } from "../../ui/ToggleChip";
import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { getServicePriceLabel } from "../../../engine/bookingRules";
import { getAllowedServicesForSize } from "../../../engine/bookingRules";
import type { WizardDog, ServiceId } from "../../../types/index";
import { ArrowRight, Sparkles } from "lucide-react";
import { WizardTick } from "./WizardTick";
import { ServiceMascot } from "../../ui/ServiceMascot.jsx";

interface ServiceSelectionProps {
  initialDog?: string;
  dogs?: Array<{ id: string; dob?: string | null }>;
  selectedDogs: WizardDog[];
  services: Record<string, ServiceId>;
  onSelect: (dogId: string, serviceId: ServiceId) => void;
  onNext: () => void;
  /** Absent while editing from Review, where the main button is the way back. */
  onBack?: () => void;
}

const SERVICE_DESCRIPTIONS: Record<string, string> = {
  "full-groom": "Bath, dry, and full clip to breed standard",
  "bath-and-brush": "Bath, blow-dry, and a thorough brush-out",
  "bath-and-deshed": "Bath, blow-dry, and de-shedding treatment",
  "puppy-groom": "A gentle introduction to grooming for pups under 6 months",
};

function getPriceLabel(serviceId: string, size: string): string {
  return getServicePriceLabel(serviceId, size);
}

export function ServiceSelection({
  initialDog,
  dogs,
  selectedDogs,
  services,
  onSelect,
  onNext,
  onBack,
}: ServiceSelectionProps) {
  const [active, setActive] = useState(
    selectedDogs.find((d) => d.dogId === initialDog)?.dogId ??
      selectedDogs.find((d) => !services[d.dogId])?.dogId ??
      selectedDogs[0]?.dogId,
  );
  function allowedFor(dog: WizardDog) {
    const dob = dogs?.find((d) => d.id === dog.dogId)?.dob;
    const cutoff = dob && new Date(dob + "T12:00:00");
    if (cutoff) cutoff.setMonth(cutoff.getMonth() + 6);
    return getAllowedServicesForSize(dog.size).filter(
      (s) => s.id !== "puppy-groom" || !cutoff || cutoff > new Date(),
    );
  }
  const missing = selectedDogs.find(
    (d) => !allowedFor(d).some((s) => s.id === services[d.dogId]),
  );
  const allServiced = !missing && selectedDogs.length > 0;

  const allowedForCommon =
    selectedDogs.length > 1
      ? allowedFor(selectedDogs[0]).filter((service) =>
          selectedDogs.every((d) =>
            allowedFor(d).some((s) => s.id === service.id),
          ),
        )
      : [];

  const cardHeading = useRef<HTMLHeadingElement>(null);
  // Swapping dogs changes the list above the button, so go to it.
  const showDog = (dogId: string) => {
    flushSync(() => setActive(dogId));
    cardHeading.current?.focus();
  };

  const applyToAll = (serviceId: ServiceId) => {
    selectedDogs.forEach((dog) => onSelect(dog.dogId, serviceId));
  };

  return (
    <>
      <p className="wizard-helper">
        Choose a service for each pup. Prices shown are starting prices &mdash;
        the final cost depends on coat condition and any extras.
      </p>

      {selectedDogs.length > 1 && (
        <div className="journey-dogs">
          {selectedDogs.map((d) => (
            <ToggleChip
              key={d.dogId}
              pressed={active === d.dogId}
              onClick={() => setActive(d.dogId)}
            >
              <strong>{d.name}</strong>
              <span>
                {allowedFor(d).find((s) => s.id === services[d.dogId])?.name ??
                  "Choose a service"}
              </span>
            </ToggleChip>
          ))}
        </div>
      )}

      {selectedDogs
        .filter((d) => d.dogId === active)
        .map((dog) => {
          const allowed = allowedFor(dog);
          return (
            <div key={dog.dogId} className="wizard-card">
              <h2 ref={cardHeading} tabIndex={-1} className="font-display text-[15px] font-bold text-[var(--color-ink)] mb-2.5">
                {dog.name}
              </h2>
              <div className="journey-services">
                {allowed.map((svc) => {
                  const selected = services[dog.dogId] === svc.id;
                  return (
                    <button
                      key={svc.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => onSelect(dog.dogId, svc.id as ServiceId)}
                      className={`wizard-option wizard-service-tile${selected ? " is-selected" : ""}`}
                    >
                      {/* The flyer's mascot for this service (decorative; the name sits beside it). */}
                      <ServiceMascot serviceId={svc.id} size={52} />
                      <div className="wizard-service-body">
                        <span className="font-display text-[15px] font-bold">
                          {svc.name}
                        </span>
                        {SERVICE_DESCRIPTIONS[svc.id] && (
                          <span className="text-xs text-[var(--color-ink-muted)]">
                            {SERVICE_DESCRIPTIONS[svc.id]}
                          </span>
                        )}
                        <span className="price text-body">
                          From{" "}
                          {getPriceLabel(svc.id, dog.size).replace(/\+$/, "")}
                        </span>
                      </div>
                      <WizardTick selected={selected} />
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}

      {allowedForCommon.some((s) => s.id === services[active]) &&
        selectedDogs.some((d) => services[d.dogId] !== services[active]) && (
          <button
            className="journey-edit"
            onClick={() => applyToAll(services[active])}
          >
            <Sparkles size={16} /> Apply this service to all dogs
          </button>
        )}
      <div className="wizard-actions">
        {onBack && <button
          type="button"
          className="wizard-btn wizard-btn--back"
          onClick={onBack}
        >
          Back
        </button>}
        <button
          type="button"
          className="wizard-btn wizard-btn--primary"
          onClick={() => (missing ? showDog(missing.dogId) : onNext())}
          disabled={!allServiced && missing?.dogId === active}
        >
          {missing ? "Choose for " + missing.name : onBack ? "Find a date" : "Save and review"}
          <ArrowRight size={16} aria-hidden="true" />
        </button>
      </div>
    </>
  );
}
