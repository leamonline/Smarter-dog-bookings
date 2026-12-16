import type { WizardDog, ServiceId } from "../../../types/index";
import { SERVICES } from "../../../constants/salon";
import { estimatedTotalPounds } from "../../../engine/estimatedTotal";

export function MobileBookingEstimate({
  selectedDogs,
  services,
}: {
  selectedDogs: WizardDog[];
  services: Record<string, ServiceId>;
}) {
  const total = estimatedTotalPounds(selectedDogs, services);
  if (total === null) return null;
  return (
    <div className="booking-wizard-inline-total text-body font-semibold text-[var(--color-ink-muted)]">
      <details>
        <summary>
          {selectedDogs.length} {selectedDogs.length === 1 ? "dog" : "dogs"} ·
          Estimated total: from {"£"}
          {total}
        </summary>
        {selectedDogs.map((d) => (
          <p key={d.dogId}>
            {d.name} ·{" "}
            {SERVICES.find((s) => s.id === services[d.dogId])?.name ??
              "Choose a service"}
          </p>
        ))}
        <p>Final price confirmed at your appointment.</p>
      </details>
    </div>
  );
}
