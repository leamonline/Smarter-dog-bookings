import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCustomerBookingActions } from "../../supabase/hooks/useCustomerBookingActions";
import { useCustomerDepositSettings } from "../../supabase/hooks/useDepositSettings";
import { outstandingDeposits } from "../../engine/deposits";
import { ConfirmDialog } from "../shared/ConfirmDialog.jsx";
import { AddToCalendarButton } from "./AddToCalendarButton.tsx";
import { DepositNotices } from "./DepositHoldInstructions";
import { ArrowRight, CalendarClock, PawPrint, RefreshCw, Scissors, X } from "lucide-react";
import { groupUpcomingBookings } from "./groupUpcomingBookings";
import { SERVICE_LABELS, formatSlot, formatDate } from "./dashboardConstants.js";
import { Input, Select } from "../ui/index.js";
import { BOOKING_STATUS } from "../../constants/salon";
import { SALON_WHATSAPP_URL } from "../../constants/salonContact";
import { appointmentCountdown, daysBetween, isAwaited, visitStage } from "../../engine/customerAppointments";
import { useOnlineMove } from "../../supabase/hooks/useOnlineMove";
import { toDateStr } from "../../supabase/transforms";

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

/** The year only when the date is far enough off to need it. */
function headlineDate(dateStr, todayStr) {
  const label = longDate(dateStr);
  return daysBetween(todayStr, dateStr) > 180 ? `${label} ${dateStr.slice(0, 4)}` : label;
}

/** The server's London wall-clock deadline, read out rather than recalculated. */
function deadlineLabel(deadline) {
  const [date, time = ""] = deadline.split("T");
  return `${formatSlot(time.slice(0, 5))} on ${longDate(date)}`;
}

function WhatsAppLink() {
  return (
    <a href={SALON_WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="portal-text-link">
      Message us on WhatsApp
    </a>
  );
}

/** What the customer can still do about this appointment, and who to ask when they can't. */
function ChangeNote({ changeable, asksForApproval, move, isNext }) {
  if (!changeable) {
    return <p className="portal-booking-card-note">Need to tell us something? <WhatsAppLink />.</p>;
  }
  if (asksForApproval) return null;
  if (move.state === "closed") {
    return (
      <p className="portal-booking-card-note">
        {move.reason === "tooLate" ? "It’s too close to move this online." : "Moving appointments online is switched off for now."}{" "}
        <WhatsAppLink /> and we’ll help.
      </p>
    );
  }
  if (move.state === "open" && isNext) {
    return <p className="portal-booking-card-note">You can move this online until {deadlineLabel(move.until)}.</p>;
  }
  return null;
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
            <button type="button" className="portal-btn portal-btn--secondary" onClick={() => onChoose(nextSlot.slot)}>Choose this time</button>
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

function AppointmentCard({ humanId, upcomingBookings, visitBookings, bookings, dogs, onBook, onBookAgain, onBookingChanged, isNext, nextSlot, nextSlotDogName, onChooseSlot, bookActionRef }) {
  const navigate = useNavigate();
  const { cancelBooking } = useCustomerBookingActions();
  const [confirmingReschedule, setConfirmingReschedule] = useState(false);

  const deposits = outstandingDeposits(bookings);
  const { bank: depositBank } = useCustomerDepositSettings(Boolean(deposits?.length));
  const [checkingDeposit, setCheckingDeposit] = useState(false);

  async function recheckDeposit() {
    setCheckingDeposit(true);
    try {
      await onBookingChanged();
    } catch {
      // Keep the same saved guidance until a complete refresh succeeds.
    } finally {
      setCheckingDeposit(false);
    }
  }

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
  const canChangeOnline =
    bookings.length > 0 && visitRows.every((booking) => isCancellableStatus(booking.status));
  const namesOf = (rows) => new Intl.ListFormat("en-GB", { style: "long", type: "conjunction" })
    .format(rows.map((booking) => booking.dog?.name || "your dog"));
  const dogName = namesOf(bookings);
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

  const stage = visitStage(bookings);
  // Dogs in one visit can arrive at different times.
  const here = bookings.filter((booking) => !isAwaited(booking));
  const awaited = bookings.filter(isAwaited);
  // The server measures the deadline from the earliest dog in the visit.
  const move = useOnlineMove(
    canChangeOnline && !requiresStaffApproval ? next.bookingDate : null,
    visitRows.map((booking) => booking.slot).sort()[0] ?? null,
  );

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
            <button ref={bookActionRef} className="portal-btn portal-btn--cta" onClick={onBook}>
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
  const several = bookings.length > 1;
  const today = toDateStr(new Date());
  const countdown = appointmentCountdown(next.bookingDate, today);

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
          humanId,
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
    const cleaned = rawReason.split(/<[^<>]*>/).join("").replace(/[<>]/g, "").trim().slice(0, 500);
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
      <div role="region" aria-label={`Appointment for ${dogName} on ${dateStr} at ${timeStr}`} className={`portal-booking-card portal-booking-card--booked portal-section--full${cancelling || stage !== "booked" ? "" : " portal-booking-card--split portal-booking-card--split-actions"}`}>
        <div className="portal-booking-card-main">
        <div className="flex items-start gap-3">
          <span className="portal-card-iconbadge portal-card-iconbadge--mint">
            <Scissors size={18} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            {stage === "booked" ? (
              <>
                {countdown && <p className="portal-booking-card-when">{countdown}</p>}
                <h2 className="portal-booking-card-title">
                  {isNext ? "Next groom" : "Upcoming groom"}: {headlineDate(next.bookingDate, today)}, {timeStr}
                </h2>
              </>
            ) : (
              <h2 className="portal-booking-card-title">
                {namesOf(here)} {here.length > 1 ? "are" : "is"} {stage === "ready" ? "nearly ready to go home" : "with us"}
              </h2>
            )}
          </div>
        </div>

        {/* A deposit is the one thing that can lose the appointment, so it comes first. */}
        {deposits === null && (
          <div role="status">
            <strong>Appointment saved</strong>
            <p>We couldn’t check the deposit. Please check again before treating this appointment as confirmed.</p>
            <button type="button" className="portal-btn portal-btn--secondary" disabled={checkingDeposit} onClick={recheckDeposit}>
              {checkingDeposit ? "Checking deposit…" : "Check deposit again"}
            </button>
          </div>
        )}
        {deposits && <DepositNotices deposits={deposits} bank={depositBank} />}

        <ul className="space-y-2 text-sm text-[var(--color-ink-muted)]">
          {bookings.map((booking) => (
            <li key={booking.id}>
              <strong>{booking.dog?.name || "Your dog"}</strong>
              {booking.service && <> · {SERVICE_LABELS[booking.service] || booking.service}</>}
              {isAwaited(booking)
                ? <>{" · Drop off at "}{formatSlot(booking.slot)}</>
                : awaited.length > 0 && " · With us"}
            </li>
          ))}
        </ul>
        {stage === "booked" && isNext && (
          <p className="portal-booking-card-body">
            Please ring the doorbell on arrival. We&apos;ll message you when your {several ? "dogs are" : "dog is"} ready.
          </p>
        )}
        {stage === "arrived" && (
          <p className="portal-booking-card-body">
            {awaited.length > 0 && <>Please ring the doorbell when you bring {namesOf(awaited)}. </>}
            We&apos;ll message you when it&apos;s time to collect.
          </p>
        )}
        {stage === "ready" && (
          <p className="portal-booking-card-body">Please check your messages for your collection time.</p>
        )}
        {!cancelling && (
          <ChangeNote changeable={canChangeOnline} asksForApproval={requiresStaffApproval} move={move} isNext={isNext} />
        )}
        </div>

        {!cancelling && stage === "booked" && (
          <div
            className={`portal-booking-card-actions portal-booking-card-actions--stack ${
              requiresStaffApproval
                ? "portal-booking-card-actions--request"
                : ""
            }`}
          >
            <AddToCalendarButton bookingId={next.id} pill />
            {canChangeOnline && move.state !== "closed" && (
              <button
                type="button"
                className="portal-booking-action"
                onClick={() => setConfirmingReschedule(true)}
                disabled={saving}
              >
                <RefreshCw size={14} aria-hidden="true" />
                {requiresStaffApproval ? "Request a change" : "Reschedule"}
              </button>
            )}
            {canChangeOnline && (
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
