import { Button } from "../../ui/Button";
import type { WizardDog, ServiceId } from "../../../types/index";
import { SERVICES } from "../../../constants/salon";

export function RepeatBookingNotice({
  ask,
  carryOn,
  startFromLastVisit,
  repeatSkipped,
  selectedDogs,
  services,
  change,
}: {
  ask: boolean;
  carryOn: () => void;
  startFromLastVisit: () => void;
  repeatSkipped: number | null;
  selectedDogs: WizardDog[];
  services: Record<string, ServiceId>;
  change: () => void;
}) {
  return (
    <>
      {ask && (
        <div
          role="group"
          aria-labelledby="repeat-choice-title"
          className="wizard-card"
        >
          <h2 id="repeat-choice-title" className="font-bold mb-2">
            You have a booking half-finished
          </h2>
          <p className="wizard-helper">
            Carry on with it, or start again from the dogs and services of your
            last visit? Starting again replaces what you picked.
          </p>
          <div className="wizard-actions" style={{ flexDirection: "column" }}>
            <Button
              variant="unstyled"
              type="button"
              className="wizard-btn wizard-btn--primary"
              onClick={carryOn}
            >
              Carry on with my booking
            </Button>
            <Button
              variant="unstyled"
              type="button"
              className="wizard-btn wizard-btn--back"
              onClick={startFromLastVisit}
            >
              Start from my last visit
            </Button>
          </div>
        </div>
      )}

      {repeatSkipped !== null && (
        <div
          role="status"
          className="portal-alert portal-alert--info"
          style={{ justifyContent: "space-between" }}
        >
          <span>
            <strong>Booking the same again:</strong>{" "}
            {selectedDogs
              .map((d) => {
                const service = SERVICES.find(
                  (s) => s.id === services[d.dogId],
                );
                return service
                  ? `${d.name} (${service.name})`
                  : `${d.name} (pick a service)`;
              })
              .join(", ")}
            .
            {repeatSkipped > 0 &&
              " Some dogs from last time couldn't be added, so check the list."}
          </span>
          <Button
            variant="unstyled"
            type="button"
            className="portal-btn portal-btn--small"
            onClick={change}
          >
            Change dogs or services
          </Button>
        </div>
      )}
    </>
  );
}
