import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCustomerBookingActions } from "../../supabase/hooks/useCustomerBookingActions";
import { useCustomerDepositSettings } from "../../supabase/hooks/useDepositSettings";
import { isAwaitingDeposit } from "../../engine/deposits";
import { ConfirmDialog } from "../shared/ConfirmDialog.jsx";
import { AddToCalendarButton } from "./AddToCalendarButton.tsx";
import { DepositHoldInstructions } from "./DepositHoldInstructions";
import { ArrowRight, CalendarClock, PawPrint, RefreshCw, Scissors, X } from "lucide-react";
import { groupUpcomingBookings } from "./groupUpcomingBookings";
import { SERVICE_LABELS, formatSlot, formatDate } from "./dashboardConstants.js";
import { Input, Select } from "../ui/index.js";
import { BOOKING_STATUS } from "../../constants/salon";

/**
 * Upcoming appointments, grouped by the existing customer command boundary.
 * Each card owns its action state and keeps the authoritative booking ID.
 * An empty list retains the existing booking prompt, with the next free slot
 * (when one is known) beside it.
 */

function longDate(dateStr) {
  return new Date(`${dateStr}T00:00:00`).toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

/**
 * `nextSlot` is the useNextAvailableSlot state. Only "loading", "found" and
 * "none" have anything to say — an idle or failed preview shows nothing rather
 * than a guess, and the card stays single-column.
 */
function showsNextSlot(nextSlot) {
  return ["loading", "found", "none"].includes(nextSlot?.status);
}

/** The right-hand side of the empty booking card. */
function NextSlotPanel({ nextSlot, dogName, onChoose }) {
  return (
    <section className="portal-booking-card-side" aria-label="Next free slot" aria-busy={nextSlot.status === "loading" || undefined}>
      <span className="portal-card-iconbadge portal-card-iconbadge--sky">
        <CalendarClock size={18} aria-hidden="true" />
      </span>
      <div className="portal-next-slot">
        <p className="portal-text-kicker">Next free slot{dogName ? ` for ${dogName}` : ""}</p>
        {nextSlot.status === "loading" && (
          <p className="portal-next-slot-help">Checking the diary…</p>
        )}
        {nextSlot.status === "found" && (
          <>
            <p className="portal-next-slot-date">{longDate(nextSlot.slot.date)}</p>
            <p className="portal-next-slot-time">{formatSlot(nextSlot.slot.dropOffTime)} drop-off</p>
            <button type="button" className="portal-btn portal-btn--cta" onClick={() => onChoose(nextSlot.slot)}>Choose this time</button>
            <p className="portal-next-slot-help">
              We’ll check this time again for the dogs you choose.
            </p>
          </>
        )}
        {nextSlot.status === "none" && (
          <>
            <p className="portal-next-slot-date">Nothing free in the next four weeks</p>
            <p className="portal-next-slot-help">
              Tap Book a groom to look further ahead or join the waitlist.
            </p>
          </>
        )}
      </div>
    </section>
  );
}

function friendlyCancellationError(error) {
  if (error?.code === "SDC01") {
    return "Online cancellation is currently unavailable. Please contact us and we’ll help.";
  }
  if (error?.code === "SDC02") {
    return "It’s too close to your appointment to cancel online. Please contact us and we’ll help.";
  }
  return "We couldn’t cancel your booking. Please try again, or contact us if it keeps happening.";
}

export function BookingCard(props) {
  const appointments = groupUpcomingBookings(props.upcomingBookings);
  if (appointments.length === 0) {
    // An empty list only means "nothing booked" once the fetch has succeeded.
    // After a failure the caller's error banner is the whole message; offering
    // "Ready to book?" here would tell someone with an appointment tomorrow
    // that they have none, and invite a duplicate booking.
    if (props.dataLoaded === false) return null;
    return <AppointmentCard {...props} bookings={[]} isNext />;
  }
  return appointments.map((appointment, index) => (
    <AppointmentCard
      {...props}
      key={appointment.key}
      bookings={appointment.bookings}
      isNext={index === 0}
    />
  ));
}

function AppointmentCard({ upcomingBookings, visitBookings, bookings, dogs, onBook, onBookAgain, onBookingChanged, isNext, nextSlot, nextSlotDogName, onChooseSlot }) {
  const navigate = useNavigate();
  const { cancelBooking } = useCustomerBookingActions();
  const [confirmingReschedule, setConfirmingReschedule] = useState(false);

  // Bookings arrive app-shaped (CustomerBookingSummary) from the repository —
  // isAwaitingDeposit reads the camelCase fields directly.
  const depositBookings = bookings.filter((booking) => isAwaitingDeposit(booking));
  const awaitingDeposit = depositBookings.length > 0;

  const { bank: depositBank } = useCustomerDepositSettings(awaitingDeposit);
  const [cancelling, setCancelling] = useState(false);
  const [reason, setReason] = useState("");
  const [otherReason, setOtherReason] = useState("");
  const [saving, setSaving] = useState(false);
  const [cancelError, setCancelError] = useState(null);
  const [cancellationCommitted, setCancellationCommitted] = useState(false);

  const next = bookings[0];
  // cancel_customer_booking cancels a visit whose bookings are all Booked or
  // Reconfirmed; an arrived or no-show visit is refused (SDC03). The server
  // counts every row in the visit, including a dog staff have already cancelled,
  // which this card does not show, so the check also reads `visitBookings` (the
  // customer's rows before Cancelled ones are dropped) when the caller passes it.
  // Offer Cancel only when the server would accept it, as the iPhone app does.
  const sameVisit = (booking) =>
    next?.groupId
      ? booking.groupId === next.groupId && booking.bookingDate === next.bookingDate
      : booking.id === next?.id;
  const visitRows = [...bookings, ...(visitBookings ?? []).filter(sameVisit)];
  const isCancellableStatus = (status) =>
    status === BOOKING_STATUS.BOOKED || status === BOOKING_STATUS.RECONFIRMED;
  const canCancelOnline =
    bookings.length > 0 && visitRows.every((booking) => isCancellableStatus(booking.status));
  const dogName = new Intl.ListFormat("en-GB", { style: "long", type: "conjunction" })
    .format(bookings.map((booking) => booking.dog?.name || "your dog"));
  const requiresStaffApproval = upcomingBookings.some((booking) => {
    const sameVisit =
      next?.visitId && booking.visitId && booking.visitId === next.visitId;
    const sameLegacyGroup =
      next?.groupId &&
      booking.groupId === next.groupId &&
      booking.bookingDate === next.bookingDate;
    return (
      booking.staffCapacityOverride === true &&
      (booking.id === next?.id || sameVisit || sameLegacyGroup)
    );
  });

  // ----- Empty state -----
  if (!next) {
    const friendlyName = dogs[0]?.name || "your pup";
    const hasPanel = showsNextSlot(nextSlot);
    return (
      <div className={`portal-booking-card portal-booking-card--empty portal-section--full${hasPanel ? " portal-booking-card--split" : ""}`}>
        <div className="portal-booking-card-main">
          <h2 className="portal-booking-card-title">
            Ready to book {friendlyName} in?
          </h2>
          <p className="portal-booking-card-body">
            Pick a date that suits you.
          </p>
          <div className="portal-booking-card-actions portal-booking-card-actions--single">
            <button className="portal-btn portal-btn--cta" onClick={onBook}>
              <PawPrint size={18} aria-hidden="true" />
              Book a groom
              <ArrowRight size={18} aria-hidden="true" className="portal-btn-arrow" />
            </button>
            {onBookAgain && (
              <button className="portal-btn portal-btn--secondary" onClick={onBookAgain}>
                Book the same groom again
              </button>
            )}
          </div>
        </div>
        {hasPanel && <NextSlotPanel nextSlot={nextSlot} dogName={nextSlotDogName} onChoose={onChooseSlot ?? onBook} />}
      </div>
    );
  }

  // ----- Booked state -----
  const dateStr = formatDate(next.bookingDate);
  const timeStr = formatSlot(next.slot);

  const handleRescheduleConfirm = () => {
    // Keep the authoritative booking ID in the URL so refresh/auth navigation
    // cannot turn this into a second ordinary booking. Route state supplies
    // display labels only.
    setConfirmingReschedule(false);
    const approvalQuery = requiresStaffApproval ? "&approval=request" : "";
    navigate(
      `/new?reschedule=${encodeURIComponent(next.id)}${approvalQuery}`,
      {
        state: {
          rescheduleFrom: {
            id: next.id,
            dateLabel: dateStr,
            timeLabel: timeStr,
            dogName,
          },
        },
      },
    );
  };

  const startCancel = () => {
    setCancelling(true);
    setReason("");
    setOtherReason("");
    setCancelError(null);
    setCancellationCommitted(false);
  };

  const handleCancelConfirm = async () => {
    const rawReason = reason === "Other" ? otherReason.trim() : reason;
    const cleaned = rawReason.replace(/<[^>]*>/g, "").slice(0, 500);
    if (!cleaned) return;
    setSaving(true);
    setCancelError(null);
    try {
      const { receipt, error } = await cancelBooking({
        bookingId: next.id,
        reason: cleaned,
      });
      if (error || !receipt) {
        setCancelError(friendlyCancellationError(error));
        return;
      }

      setCancellationCommitted(true);
      try {
        await onBookingChanged?.();
      } catch {
        setCancelError(
          "Your cancellation was saved, but we couldn't refresh your bookings. Refresh the page to see the latest status.",
        );
        return;
      }

      setCancelling(false);
      setReason("");
      setOtherReason("");
      setCancelError(null);
      setCancellationCommitted(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div role="region" aria-label={`Appointment for ${dogName} on ${dateStr} at ${timeStr}`} className={`portal-booking-card portal-booking-card--booked portal-section--full${cancelling ? "" : " portal-booking-card--split portal-booking-card--split-actions"}`}>
        <div className="portal-booking-card-main">
        <div className="flex items-center gap-2">
          <span className="portal-card-iconbadge portal-card-iconbadge--mint">
            <Scissors size={18} aria-hidden="true" />
          </span>
          <h2 className="portal-booking-card-title">
            {isNext ? "Next groom" : "Upcoming groom"}: {dateStr}, {timeStr}
          </h2>
        </div>
        <p className="portal-booking-card-body">
          Booked for {dogName}. Please ring the doorbell on arrival. We&apos;ll text you when your {bookings.length > 1 ? "dogs are" : "dog is"} ready.
        </p>
        <ul className="mb-3 space-y-2 text-sm text-[var(--color-ink-muted)]">
          {bookings.map((booking) => (
            <li key={booking.id}>
              <strong>{booking.dog?.name || "Your dog"}</strong>
              {booking.service && <> · {SERVICE_LABELS[booking.service] || booking.service}</>}
              {" · Drop off at "}{formatSlot(booking.slot)}
            </li>
          ))}
        </ul>

        {depositBookings.map((booking) => (
          <div
            key={booking.id}
            role="status"
            aria-label="Deposit needed"
            className="mt-1 mb-2 p-3.5 rounded-xl border-l-[3px] border-l-brand-mustard bg-feedback-warning-tint text-body text-[var(--color-ink)]"
          >
            <strong>Deposit needed to hold this booking.</strong>
            <p>For {booking.dog?.name || "your dog"}.</p>
            <DepositHoldInstructions
              amount={booking.depositAmount ?? 10}
              reference={booking.depositReference ?? null}
              dueBy={booking.depositDueBy ?? null}
              bank={depositBank}
              compact
            />
          </div>
        ))}
        </div>

        {!cancelling && (
          <div
            className={`portal-booking-card-actions portal-booking-card-actions--stack ${
              requiresStaffApproval
                ? "portal-booking-card-actions--request"
                : ""
            }`}
          >
            <AddToCalendarButton bookingId={next.id} pill />
            <button
              type="button"
              className="portal-booking-action"
              onClick={() => setConfirmingReschedule(true)}
              disabled={saving}
            >
              <RefreshCw size={14} aria-hidden="true" />
              {requiresStaffApproval ? "Request a change" : "Reschedule"}
            </button>
            {canCancelOnline && (
              <button
                type="button"
                className="portal-booking-action portal-booking-action--danger"
                onClick={startCancel}
                disabled={saving}
              >
                <X size={14} aria-hidden="true" />
                Cancel
              </button>
            )}
          </div>
        )}

        {cancelling && (
          <div
            className="mt-1 p-3.5 rounded-xl border-l-[3px] border-l-brand-coral bg-pink-50"
            role="region"
            aria-label="Cancel booking"
          >
            <div className="text-sm font-semibold text-[var(--color-ink)] mb-2.5">
              Cancel the appointment for {dogName}?
            </div>
            <Select
              aria-label="Reason for cancelling"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              surface="paper" size="portal" className="mb-2.5"
            >
              <option value="">Select a reason…</option>
              <option value="Changed plans">Changed plans</option>
              <option value="Dog unwell">Dog unwell</option>
              <option value="Found another date">Found another date</option>
              <option value="Other">Other</option>
            </Select>
            {reason === "Other" && (
              <Input
                type="text"
                aria-label="Tell us why you're cancelling"
                value={otherReason}
                onChange={(e) => setOtherReason(e.target.value)}
                placeholder="Please tell us why…"
                surface="paper" size="portal" className="mb-2.5"
              />
            )}
            {cancelError && (
              <div role="alert" className="portal-inline-error mb-2.5">
                {cancelError}
              </div>
            )}
            <div className="flex gap-2">
              <button
                type="button"
                className="portal-btn portal-btn--danger flex-1 text-body"
                onClick={handleCancelConfirm}
                disabled={saving || cancellationCommitted || !reason || (reason === "Other" && !otherReason.trim())}
              >
                {saving
                  ? "Cancelling…"
                  : cancellationCommitted
                    ? "Cancellation saved"
                    : "Confirm cancellation"}
              </button>
              <button
                type="button"
                className="portal-btn portal-btn--secondary portal-btn--small"
                onClick={() => {
                  if (!cancellationCommitted) setCancelling(false);
                }}
                disabled={saving || cancellationCommitted}
              >
                <X size={14} aria-hidden="true" />
                Back
              </button>
            </div>
          </div>
        )}
      </div>

      {confirmingReschedule && (
        <ConfirmDialog
          title={
            requiresStaffApproval
              ? "Request a different time?"
              : "Reschedule this groom?"
          }
          message={
            requiresStaffApproval
              ? `Choose the time you’d prefer for ${dogName}. Your current appointment stays booked unless the team approves the change.`
              : `Pick a new time for ${dogName}. We’ll move the appointment for ${bookings.length > 1 ? "all these dogs" : "this dog"} once you confirm.`
          }
          confirmLabel={
            requiresStaffApproval
              ? "Choose a preferred time"
              : "Pick a new time"
          }
          cancelLabel="Keep this slot"
          variant="primary"
          onConfirm={handleRescheduleConfirm}
          onCancel={() => setConfirmingReschedule(false)}
        />
      )}
    </>
  );
}
