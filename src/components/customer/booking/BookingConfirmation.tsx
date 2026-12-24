import { formatSlot } from "./formatSlot";
import { SERVICES, DEPOSIT_PER_DOG_PENCE } from "../../../constants/index";
import { getServicePriceLabel, getServicePriceAmount } from "../../../engine/bookingRules";
import type { WizardDog, ServiceId, SlotAllocation } from "../../../types/index";
import type { CustomerDog } from "../../../supabase/repositories/dogsRepo";
import { PawPrint } from "lucide-react";
import { Button } from "../../ui/Button";
import { ESSENTIAL_MESSAGES_HEADING, ESSENTIAL_MESSAGES_NOTICE } from "../../../constants/salonPolicies";

interface BookingConfirmationProps {
  selectedDogs: WizardDog[];
  services: Record<string, ServiceId>;
  selectedDate: string | null;
  slotAllocation: SlotAllocation | null;
  onEdit?: (step: 1 | 2 | 3 | 4, dogId?:string) => void;
  /** False for a reschedule, which has to keep the dogs it started with. */
  canChangeDogs?: boolean;
  onConfirm: () => void;
  onBack: () => void;
  submitting: boolean;
  dogs: CustomerDog[];
  approvalRequired?: boolean;
  /**
   * Total deposit in pounds for this visit (flat per dog), or null when no deposit
   * is due OR when the per-owner rule could not be read. Null renders nothing:
   * the rule fails open, so silence here is not a promise that nothing is owed.
   */
  depositTotal?: number | null;
  /**
   * Staff-configured sentence describing the change deadline, straight from
   * `current_customer_booking_rules()`. Null when online customer actions are switched off or
   * the policy could not be read — in both cases no promise is displayed.
   */
  changeDeadlineNote?: string | null;
  /**
   * True when the server has confirmed that THIS date and slot is already past
   * the point where the customer could reschedule it online — a booking
   * made inside the change window. It replaces the generic sentence, which is
   * true in general and misleading here.
   *
   * False also covers "not established": the wizard only sets it from a server
   * answer, so silence is silence, never a promise that changes stay open.
   */
  changeAlreadyClosed?: boolean;
  /**
   * The owner's "Need to change your appointment?" wording with the notice period
   * filled in from the server (`changeAppointmentCopy`). Null when the server has
   * not stated every fact it relies on; the server's own sentence shows instead.
   */
  changeAppointmentText?: string | null;
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

function getServiceLabel(serviceId: ServiceId): string {
  const allServices = SERVICES as Array<{ id: string; name: string }>;
  return allServices.find((s) => s.id === serviceId)?.name || serviceId;
}

function getPriceLabel(serviceId: string, size: string): string {
  const label = getServicePriceLabel(serviceId, size);
  return label === "N/A" ? "" : label;
}

function priceNumber(serviceId: string, size: string): number {
  return getServicePriceAmount(serviceId, size);
}

export function BookingConfirmation({
  selectedDogs,
  services,
  selectedDate,
  slotAllocation,
  onEdit,
  canChangeDogs = true,
  onConfirm,
  onBack,
  submitting,
  dogs,
  approvalRequired = false,
  depositTotal = null,
  changeDeadlineNote = null,
  changeAlreadyClosed = false,
  changeAppointmentText = null,
}: BookingConfirmationProps) {
  const dogMap = Object.fromEntries(dogs.map((d) => [d.id, d]));
  const total = selectedDogs.reduce((sum, dog) => {
    const serviceId = services[dog.dogId];
    if (!serviceId) return sum;
    const size = dogMap[dog.dogId]?.size || dog.size;
    return sum + priceNumber(serviceId, size);
  }, 0);

  return (
    <>
      <p className="wizard-helper">
        {approvalRequired
          ? "One last check before we send your preferred time to the team."
          : "One last check before we book it in."}
      </p>

      {selectedDogs.length > 1 && <p>Bring all your dogs together at the drop-off time below.</p>}
      <div className="wizard-card wizard-confirm-polaroid">
        <div className="portal-detail-row">
          <span className="portal-detail-label">Drop-off
            {onEdit && <span className="flex flex-wrap gap-x-4">
              <Button variant="unstyled" disabled={submitting} className="journey-edit" onClick={() => onEdit(3)}>Edit date</Button>
              <Button variant="unstyled" disabled={submitting} className="journey-edit" onClick={() => onEdit(4)}>Edit time</Button>
            </span>}
          </span>
          <span className="portal-detail-value">
            {selectedDate ? formatDate(selectedDate) : "—"}
            {slotAllocation && (
              <>
                {" "}at <strong>{formatSlot(slotAllocation.dropOffTime)}</strong>
              </>
            )}
          </span>
        </div>

        {selectedDogs.map((dog) => {
          const serviceId = services[dog.dogId];
          const rawDog = dogMap[dog.dogId];
          const size = rawDog?.size || dog.size;
          const sizeLabel = size ? `${size.charAt(0).toUpperCase()}${size.slice(1)}` : "—";
          return (
            <div key={dog.dogId} className="portal-detail-row" style={{ alignItems: "flex-start" }}>
              <span className="portal-detail-label">{dog.name}
                {onEdit && <button disabled={submitting} className="journey-edit" onClick={() => onEdit(2,dog.dogId)}>Edit service</button>}
              </span>
              <span className="portal-detail-value">
                {serviceId ? getServiceLabel(serviceId) : "—"}
                {serviceId && size && (
                  <>
                    {" · "}
                    From {getPriceLabel(serviceId, size).replace(/\+$/, "")}
                  </>
                )}
                <div className="text-xs font-medium text-[var(--color-ink-muted)] mt-0.5">
                  {rawDog?.breed || "—"}
                  {" · "}
                  {sizeLabel}
                </div>
              </span>
            </div>
          );
        })}

        {onEdit && canChangeDogs && (
          <div className="portal-detail-row">
            <Button variant="unstyled" disabled={submitting} className="journey-edit" onClick={() => onEdit(1)}>Add or change dogs</Button>
          </div>
        )}

        {total > 0 && (
          <div className="portal-detail-row">
            <span className="portal-detail-label">Total</span>
            <span className="portal-detail-value">
              From {"£"}{total}
              {depositTotal == null ? " (paid at pick-up)" : ""}
            </span>
          </div>
        )}

        {/* A deposit changes what confirming means — the appointment is HELD, not
            booked outright — so it belongs beside the total, before the commit,
            rather than only on the success screen after it. */}
        {depositTotal != null && (
          <div className="portal-detail-row">
            <span className="portal-detail-label">Deposit</span>
            <span className="portal-detail-value">
              <strong>{"£"}{depositTotal}</strong> to hold this appointment
              <div className="text-xs font-medium text-[var(--color-ink-muted)] mt-0.5">
                {selectedDogs.length > 1
                  ? `£${DEPOSIT_PER_DOG_PENCE / 100} per pup · the rest is paid at pick-up`
                  : "The rest is paid at pick-up"}
              </div>
            </span>
          </div>
        )}
      </div>

      {changeAlreadyClosed ? (
        <p
          className="text-body text-[var(--color-brand-dark)] rounded-xl px-4 py-3 text-center"
          style={{
            alignSelf: "center",
            background: "var(--color-sd-buttercup-tint)",
            border: "1px solid var(--color-brand-yellow-dark)",
          }}
        >
          <PawPrint size={13} aria-hidden="true" className="inline-block mr-1.5 align-[-2px]" />
          Heads up — this one&rsquo;s too close to the day to reschedule online.
          You can still cancel from your dashboard before the appointment starts. Cancellations on the day are recorded as a no-show. For a different time, message us if anything changes.
        </p>
      ) : (
        (changeAppointmentText || changeDeadlineNote) && (
          <div className="wizard-note">
            <h2 className="wizard-note-title">Need to change your appointment?</h2>
            <p>{changeAppointmentText ? <>No problem! {changeAppointmentText}</> : changeDeadlineNote}</p>
          </div>
        )
      )}

      <div className="wizard-note">
        <h2 className="wizard-note-title">{ESSENTIAL_MESSAGES_HEADING}</h2>
        <p data-testid="essential-messages-notice">{ESSENTIAL_MESSAGES_NOTICE}</p>
      </div>

      <div className="wizard-actions">
        <button
          type="button"
          className="wizard-btn wizard-btn--back"
          onClick={onBack}
          disabled={submitting}
        >
          Back
        </button>
        <button
          type="button"
          className="wizard-btn wizard-btn--confirm"
          onClick={onConfirm}
          disabled={submitting}
        >
          {submitting
            ? approvalRequired
              ? "Sending…"
              : "Booking…"
            : approvalRequired
              ? "Send request"
              : "Confirm booking"}
        </button>
      </div>
    </>
  );
}
