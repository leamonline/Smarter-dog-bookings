import type { Ref } from "react";
import { PawPrint } from "lucide-react";
import { MESSAGE_CHANNEL_NOTICE } from "../../../constants/salonPolicies";
import type { DepositInfo, TerminalSummary } from "../../../engine/bookingReceipt";
import { useDogPhotoUrl } from "../../../supabase/hooks/useCustomerDogPhoto";
import { AddToCalendarButton } from "../AddToCalendarButton";
import { DepositHoldInstructions } from "../DepositHoldInstructions";
import { ScribbleUnderline } from "../../ui/ScribbleUnderline.jsx";
import { ServiceMascot } from "../../ui/ServiceMascot.jsx";
import { BackToDashboardButton, SuccessShell } from "./SuccessShell";

// The booked moment's picture (flyer visual language, decisions 9 and 10):
// the dog's own photo in the taped polaroid when the customer has added one,
// the paw placeholder when not, and the service's mascot on the corner,
// bouncing once. It replaced a loop of floating paws, because the approved
// motion is three single moves and nothing that keeps going. Decorative: the
// heading and sentence below say everything it shows.
function SuccessFigure({ photoPath, serviceId }: { photoPath: string | null; serviceId: string | null }) {
  const { url, onLoadError } = useDogPhotoUrl(photoPath);
  return (
    <div className="booking-success-figure" aria-hidden="true">
      <div className="booking-success-polaroid">
        <div className="booking-success-polaroid-photo">
          {url ? <img src={url} alt="" onError={onLoadError} /> : <PawPrint size={48} />}
        </div>
      </div>
      {serviceId && <ServiceMascot serviceId={serviceId} size={68} bounce />}
    </div>
  );
}

export interface BookedScreenProps {
  headingRef: Ref<HTMLHeadingElement>;
  /** The polaroid's subject: the first chosen dog with a photo, and the service for the mascot. */
  hero: { photoPath: string | null; serviceId: string | null };
  depositInfo: DepositInfo | null;
  depositStatusUnknown: boolean;
  summary: TerminalSummary;
  bookedIds: string[];
  /** Already worked out by the wizard from the change-deadline preview and policy. */
  changeGuidance: string;
  onComplete: () => void;
}

export function BookedScreen({
  headingRef,
  hero,
  depositInfo,
  depositStatusUnknown,
  summary,
  bookedIds,
  changeGuidance,
  onComplete,
}: BookedScreenProps) {
  const { dogNameStr, dateLabel, timeLabel } = summary;
  // Keep the full server-issued identity; truncating UUIDs risks collisions.
  const bookingRef = bookedIds[0] ?? "";
  return (
    <SuccessShell>
      <div className="booking-success">
        <SuccessFigure photoPath={hero.photoPath} serviceId={hero.serviceId} />
        <h1 ref={headingRef} tabIndex={-1} className="booking-success-title">
          {depositInfo ? "Deposit needed" : depositStatusUnknown ? "Appointment saved" : "All booked in!"}
          <ScribbleUnderline draw />
        </h1>
        {!depositInfo && !depositStatusUnknown && <span className="booking-success-hand">See you soon!</span>}
        <p className="booking-success-subtitle">
          {depositInfo ? (
            <>
              We&apos;re holding {dogNameStr}&apos;s appointment on <strong>{dateLabel}</strong> at{" "}
              <strong>{timeLabel}</strong> until the deposit deadline below.
            </>
          ) : depositStatusUnknown ? (
            <>
              Your appointment has been saved. Please check your dashboard for any deposit step before treating it
              as confirmed.
            </>
          ) : (
            <>
              Can&apos;t wait to see {dogNameStr} on <strong>{dateLabel}</strong> at <strong>{timeLabel}</strong>.
            </>
          )}
        </p>
        {depositInfo && (
          <div
            role="status"
            aria-label="Deposit needed"
            className="wizard-card"
            style={{ textAlign: "left", marginTop: 12 }}
          >
            <h2 style={{ fontSize: 16, marginTop: 0 }}>Your £{depositInfo.amount} deposit</h2>
            <DepositHoldInstructions
              amount={depositInfo.amount}
              reference={depositInfo.reference}
              dueBy={depositInfo.dueBy}
              bank={depositInfo.bank}
              compact
            />
          </div>
        )}
        {bookingRef && (
          <div className="booking-success-ref">
            Booking ref · <code>{bookingRef}</code>
          </div>
        )}
        <div className="booking-success-actions">
          {bookedIds.map((id) => (
            <AddToCalendarButton key={id} bookingId={id} />
          ))}
          <BackToDashboardButton onClick={onComplete} />
        </div>
        <p className="booking-success-footnote">
          We&apos;ll send a reminder the day before. {MESSAGE_CHANNEL_NOTICE} {changeGuidance}
        </p>
      </div>
    </SuccessShell>
  );
}
