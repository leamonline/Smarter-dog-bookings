import { WaitlistDialog } from "./CustomerWaitlist";
import { useCustomerWaitlist } from "../../../supabase/hooks/useCustomerWaitlist";
import { captureBooking, completeBookingIds, knownBookingRefusal, pendingBooking, type PendingBooking } from "../../../engine/bookingRecovery";
import { BookingRecovery } from "./BookingRecovery";
import { formatSlot } from "./formatSlot";
import { useState, useEffect, useCallback, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useCustomerBookingWizard } from "../../../supabase/hooks/useCustomerBookingWizard";
import { useDraftPersistence } from "../../../hooks/useDraftPersistence";
import {
  SALON_SLOTS,
  DAILY_DOG_CAP,
  depositForDogsPence,
} from "../../../constants/index";
import { findGroupedSlots } from "../../../engine/capacity";
import { allocationIsImmediate } from "../../../engine/immediateBooking";
import { buildSlotGrid } from "../../../engine/slotGrid";
import { toDateStr } from "../../../supabase/transforms";
import { clearFunnelSession } from "../../../lib/funnelSession";
import { useWizardTelemetry } from "../../../hooks/customerBooking/useWizardTelemetry";
import { useBookingDraftAutosave } from "../../../hooks/customerBooking/useBookingDraftAutosave";
import { useCustomerDogs } from "../../../hooks/customerBooking/useCustomerDogs";
import { useRepeatBooking } from "../../../hooks/customerBooking/useRepeatBooking";
import { usePortalPolicy } from "../../../hooks/customerBooking/usePortalPolicy";
import { useChangeDeadlinePreview } from "../../../hooks/customerBooking/useChangeDeadlinePreview";
import { useDepositRequirement } from "../../../hooks/customerBooking/useDepositRequirement";
import {
  categoriseConfirmFailure,
  HANDLED_RESCHEDULE_CODES,
  type RepoErrorShape,
} from "../../../engine/confirmFailure";
import {
  buildTerminalSummary,
  pickHero,
  receiptChangeGuidance,
  terminalKind,
  restoredBooking,
  type SavedBooking,
} from "../../../engine/bookingReceipt";
import { estimatedTotalPounds } from "../../../engine/estimatedTotal";
import { toggleDogSelection } from "../../../engine/wizardSelection";
import { bookingDraftKey, draftHasDogs, type BookingDraft, type WizardStep } from "../../../engine/wizardDraft";
import {
  isApprovalRequired,
  parseRescheduleSource,
  readRepeatRequest,
  readSuggestedSlot,
  type RescheduleFromState,
} from "../../../engine/wizardEntry";
import { changeAppointmentCopy } from "../../../supabase/customerBookingRules";
import { mapDenialReason, friendlyDenialMessage, isAccountRefusal } from "../../../engine/denials";
import { logger } from "../../../lib/logger";
import type { WizardDog, ServiceId, SlotAllocation } from "../../../types/index";
import { DogSelection } from "./DogSelection";
import { useCustomerDogActions } from "../../../supabase/hooks/useCustomerDogActions";
import { ServiceSelection } from "./ServiceSelection";
import { DateSelection, type DatePageAvailability } from "./DateSelection";
import { SlotSelection } from "./SlotSelection";
import { BookingConfirmation } from "./BookingConfirmation";
import { BookingSummarySidebar } from "./BookingSummarySidebar";
import { SavedBookingReceipt } from "./SavedBookingReceipt";
import { BookingTerminalScreen } from "./BookingTerminalScreen";
import { InvalidRescheduleScreen } from "./NoticeScreens";
import { ScribbleUnderline } from "../../ui/ScribbleUnderline.jsx";

import { SERVICES } from "../../../constants/salon";
import {
  repeatLandingStep,
  type RepeatSeed,
  type RepeatEntry,
} from "../../../engine/repeatBooking";
import { PawPrint, Check, ChevronLeft } from "lucide-react";
import "./booking-wizard.css";

interface HumanRecord {
  id: string;
  name: string;
  surname: string;
  phone?: string | null;
}

interface BookingWizardProps {
  humanRecord: HumanRecord;
  onComplete: () => void;
  onCancel: () => void;
}

function fmtDateForReason(dateStr: string): string {
  return new Date(dateStr + "T00:00:00").toLocaleDateString("en-GB", {
    day: "numeric", month: "short", year: "numeric",
  });
}

const STEP_TITLES = [
  "Select dogs",
  "Choose services",
  "Pick a date",
  "Choose a time",
  "Confirm booking",
];

export function BookingWizard(props: BookingWizardProps) {
  const location = useLocation();
  // Only consult history on entry. A refresh must not mount the editable
  // wizard, restore a draft or start another booking attempt.
  const [restored] = useState(() => restoredBooking(location.state, props.humanRecord.id));
  const [pending] = useState(() => pendingBooking(location.state, props.humanRecord.id));
  if (pending && pending.humanId === props.humanRecord.id) {
    return <BookingRecovery pending={pending} onComplete={props.onComplete} />;
  }
  if (restored && restored.humanId === props.humanRecord.id) {
    return <SavedBookingReceipt saved={restored} onComplete={props.onComplete} />;
  }
  return <BookingForm key={props.humanRecord.id} {...props} />;
}

function BookingForm({ humanRecord, onComplete, onCancel }: BookingWizardProps) {
  const navigate = useNavigate();
  const location = useLocation();
  // The original booking ID lives in the URL so a refresh or auth redirect
  // cannot silently turn a reschedule into an ordinary second booking.
  const offerId = new URLSearchParams(location.search).get("offer");
  const [rescheduleFrom] = useState<RescheduleFromState | null>(() =>
    parseRescheduleSource(location.search, location.state, humanRecord.id),
  );
  const approvalRequired = isApprovalRequired(location.search, rescheduleFrom);

  // Persist an in-progress booking to localStorage so navigating away (back
  // button, refresh) doesn't wipe the customer's selections. Disabled during a
  // reschedule: a leftover draft from an abandoned normal booking must not
  // bleed into the visit being moved.
  const {
    restored: draft,
    save: saveDraft,
    clear: clearDraft,
  } = useDraftPersistence<BookingDraft>(bookingDraftKey(humanRecord.id), {
    enabled: !rescheduleFrom && !offerId,
  });
  const wizard = useCustomerBookingWizard();
  const { requestDogSizeCheck } = useCustomerDogActions();

  const [step, setStep] = useState<WizardStep>(() => draft?.step ?? 1);

  // "Book the same groom again" (#1073). The dashboard names dogs and services
  // from the last visit in route state; nothing is trusted until the fresh dog
  // list arrives (see the effect below). Never during a reschedule, and never
  // over a draft the customer hasn't agreed to replace: with a draft in hand
  // the customer chooses, and carrying on with the draft is the safe default.
  const [repeatEntries] = useState<RepeatEntry[]>(() =>
    readRepeatRequest(location.search, location.state, rescheduleFrom !== null),
  );
  const suggestion = !rescheduleFrom && !draft ? readSuggestedSlot(location.search) : null;
  const validSuggestedDate = suggestion?.date ?? null;
  const [editDog,setEditDog] = useState<string>();
  const [offerTime,setOfferTime] = useState<string>();
  const suggestedTime = suggestion?.time;
  const [requestSent, setRequestSent] = useState(false);
  const [selectedDogs, setSelectedDogs] = useState<WizardDog[]>(() => draft?.selectedDogs ?? []);
  const [services, setServices] = useState<Record<string, ServiceId>>(() => draft?.services ?? {});
  const [selectedDate, setSelectedDate] = useState<string | null>(() => draft?.selectedDate ?? validSuggestedDate);
  const [slotAllocation, setSlotAllocation] = useState<SlotAllocation | null>(
    () => draft?.slotAllocation ?? null,
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<PendingBooking | null>(null);
  const [saved, setSaved] = useState<SavedBooking | null>(null);
  const booked = saved !== null;
  useEffect(() => {
    if (saved) {
      void navigate(location.pathname, { replace: true, state: { savedBooking: saved } });
    }
  }, [saved, navigate, location.pathname]);
  const waiting = useCustomerWaitlist(humanRecord.id, !!offerId || step === 3 || step === 4);
  const [waitingDate, showWaiting] = useState<string>();
  const waitingEntry = waiting.entries.find(entry => entry.date === waitingDate);
  const requested = Object.fromEntries(selectedDogs.map(d => [d.dogId,services[d.dogId]]));
  const [datePage, setDatePage] = useState(0);
  const datePageCache = useRef(new Map<string, DatePageAvailability>());
  const [waitlistJoined, setWaitlistJoined] = useState(false);
  const stepHeadingRef = useRef<HTMLHeadingElement>(null);

  // Keep advisory reads ahead of the focus effect. The date picker labels
  // partial results while the booking horizon is unknown.
  const {
    policy: portalPolicy, pending: policyPending, error: policyError, retry: retryPolicy,
  } = usePortalPolicy(wizard, humanRecord.id);
  const bookingHorizonDays = portalPolicy.horizonDays;
  const changeDeadline = useChangeDeadlinePreview({ wizard, enabled: step === 5, selectedDate, slotAllocation });
  const depositRequired = useDepositRequirement(wizard, humanRecord.id);

  // Focus the step heading when the step changes (A2: focus management)
  useEffect(() => {
    stepHeadingRef.current?.focus();
  }, [step, booked, waitlistJoined, requestSent]);

  // Warn before navigating away mid-wizard (U5). With the draft persistence
  // below this is now a backstop rather than the only protection.
  useEffect(() => {
    if (step <= 1 || booked || waitlistJoined || requestSent) return;
    const handler = (e: BeforeUnloadEvent) => { e.preventDefault(); };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [step, booked, waitlistJoined, requestSent]);

  useBookingDraftAutosave({
    save: saveDraft,
    clear: clearDraft,
    finished: booked || waitlistJoined || pending !== null,
    step,
    selectedDogs,
    services,
    selectedDate,
    slotAllocation,
  });

  const {
    dogs,
    loading: dogsLoading,
    error: dogsError,
    refetch: fetchDogs,
    addDog: handleDogAdded,
  } = useCustomerDogs(wizard, humanRecord.id);

  const offer = waiting.entries.find(e=>e.id===offerId);
  const loadedOffer = useRef(false);
  useEffect(()=>{
    if(loadedOffer.current || !offer?.time || !offer.until || Date.parse(offer.until)<=Date.now() || !dogs.length)return;
    const selection: WizardDog[]=[];
    for(const id of Object.keys(offer.services)){
      const dog=dogs.find(d=>d.id===id);
      if(!dog?.size || dog.isPregnant)return;
      selection.push({dogId:id,name:dog.name,size:dog.size});
    }
    loadedOffer.current=true;
    setSelectedDogs(selection);
    setServices(offer.services as Record<string,ServiceId>);
    setSelectedDate(offer.date);
    setOfferTime(offer.time);
    setSlotAllocation(null);
    setStep(4);
  },[dogs,offer]);

  const applyRepeatSeed = useCallback(
    (seed: RepeatSeed) => {
      setSelectedDogs(seed.selectedDogs);
      setServices(seed.services);
      setSelectedDate(null);
      setSlotAllocation(null);
      setStep(repeatLandingStep(seed));
    },
    [],
  );
  const { repeatMode, repeatSkipped, carryOn, startFromLastVisit } = useRepeatBooking({
    entries: repeatEntries,
    draftHasDogs: draftHasDogs(draft),
    dogs,
    dogsLoading,
    dogsError,
    onApply: applyRepeatSeed,
  });

  const toggleDog = (dog: WizardDog) => {
    setSlotAllocation(null);
    setSelectedDogs((prev) => toggleDogSelection(prev, dog));
  };

  const selectService = (dogId: string, serviceId: ServiceId) => {
    setSlotAllocation(null);
    setServices((prev) => ({ ...prev, [dogId]: serviceId }));
  };


  const {
    fireDenialLog,
    handleNoAvailability,
    fireFunnel,
    fireConfirmFailed,
    handleDateAvailability,
  } = useWizardTelemetry({
    wizard,
    humanId: humanRecord.id,
    step,
    selectedDogs,
    services,
    dogs,
    dogsLoading,
  });

  const creating = useRef(false);
  const handleConfirm = async () => {
    if (creating.current || pending) return;
    if (!slotAllocation || !selectedDate) return;
    if(offerId && (!offer?.until || Date.parse(offer.until)<=Date.now() || offer.date!==selectedDate ||
      offer.time!==slotAllocation.dropOffTime || selectedDogs.length!==Object.keys(offer.services).length ||
      selectedDogs.some(d=>offer.services[d.dogId]!==services[d.dogId]))) {
      setError("This selection doesn’t match an active offer. Return to your dashboard to check availability.");
      return;
    }
    // Logged from the confirm click itself, synchronously before any await,
    // so the captured occurred_at orders it correctly against "booked".
    creating.current = true;
    let attempt: PendingBooking | null = null;
    fireFunnel("confirm");
    setSubmitting(true);
    setError(null);
    try {
      if (!wizard.connected) throw new Error("Not connected");

      const [{ bookings, error: rereadError }, { byDate: blockedByDate }, immediate] =
        await wizard.loadConfirmAvailability(selectedDate);
      if (rereadError) throw rereadError;

      const dogsForSlots = selectedDogs.map((d) => ({ id: d.dogId, size: d.size }));
      // Re-check against the same blocked-seat overrides the slot picker used,
      // so a seat blocked after the customer picked it is caught here too.
      // Same-day re-checks run on the extended grid (canonical + flagged
      // extras), mirroring SlotSelection.
      let stillAvailable = findGroupedSlots(
        dogsForSlots,
        bookings,
        selectedDate === immediate.date ? buildSlotGrid(immediate.slots) : SALON_SLOTS,
        DAILY_DOG_CAP,
        blockedByDate[selectedDate] || {},
      );
      // Same-day rule, mirroring SlotSelection: a today booking must sit
      // wholly on staff-flagged last-minute slots (the RPC re-applies the
      // 30-minute cutoff, so a flag that lapsed while the customer dawdled
      // is caught here and bounces them back to the time step). Fails
      // closed on a device-local today when the RPC errored.
      if (selectedDate === immediate.date || selectedDate === toDateStr(new Date())) {
        const flagged = new Set(selectedDate === immediate.date ? immediate.slots : []);
        stillAvailable = stillAvailable.filter((a) => allocationIsImmediate(a, flagged));
      }
      const match = stillAvailable.find((a) => a.dropOffTime === slotAllocation.dropOffTime);

      if (!match) {
        fireDenialLog({
          reasonCode: "slot_full",
          requestedDate: selectedDate,
          slot: slotAllocation.dropOffTime,
          size: selectedDogs[0]?.size ?? null,
          service: selectedDogs[0] ? services[selectedDogs[0].dogId] : null,
          dogCount: selectedDogs.length,
          reasonDetail: "Chosen slot no longer available at final confirm (client re-check).",
          alternativeShown: true,
        });
        fireConfirmFailed({
          code: "slot_taken_recheck",
          detail: "Chosen slot no longer available at final confirm (client re-check).",
        });
        setError("Sorry, that time slot is no longer available — please choose another.");
        setSlotAllocation(null);
        setStep(4);
        setSubmitting(false);
        return;
      }

      const groupId = slotAllocation.groupId;

      const inputs = selectedDogs.map((dog) => {
        const assignment = slotAllocation.assignments.find((a) => a.dogId === dog.dogId);
        const slot = assignment?.slot ?? slotAllocation.dropOffTime;
        return {
          bookingDate: selectedDate,
          slot,
          dogId: dog.dogId,
          size: dog.size,
          service: services[dog.dogId],
          groupId: selectedDogs.length > 1 ? groupId : null,
        };
      });

      const reason = `Rescheduled to ${fmtDateForReason(selectedDate)} at ${formatSlot(slotAllocation.dropOffTime)}`;
      if (rescheduleFrom && approvalRequired) {
        const { request, error: requestError } =
          await wizard.requestOverrideReschedule({
            bookingId: rescheduleFrom.id,
            bookingDate: selectedDate,
            bookings: inputs,
            reason,
          });
        if (requestError || !request) {
          const err = new Error(
            requestError?.message || "The reschedule request could not be saved.",
          );
          (err as { code?: string }).code = requestError?.code;
          // Same catch block, same denial log — so this path must carry the
          // emitted reason code too, or it silently reverts to prose (#665).
          (err as { details?: string | null }).details = requestError?.details ?? null;
          throw err;
        }
        setRequestSent(true);
        return;
      }

      if (!rescheduleFrom) {
        const entry = captureBooking(humanRecord.id, selectedDate, inputs);
        await navigate(location.pathname, { replace: true, state: { pendingBooking: entry } });
        attempt = entry;
      }
      const { ids: insertedIds, error: insertError } = rescheduleFrom
        ? await wizard.reschedule({
            bookingId: rescheduleFrom.id,
            bookingDate: selectedDate,
            bookings: inputs,
            reason,
          })
        : await wizard.createBookings(inputs);
      if (insertError) {
        if (attempt && knownBookingRefusal(insertError.code)) {
          attempt = null;
          void navigate(location.pathname, { replace: true, state: null });
        }
        // Preserve the original Postgres error code so the catch
        // block's trigger-error matcher (P0001) still fires, and the DETAIL
        // so the gate's own reason code survives (#665). Re-wrapping with
        // only `code` is what kept the emitted code from ever reaching the
        // mapper on this path.
        const err = new Error(insertError.message);
        (err as { code?: string }).code = insertError.code;
        (err as { details?: string | null }).details = insertError.details ?? null;
        throw err;
      }

      if (attempt && !completeBookingIds(insertedIds, inputs.length)) {
        throw new Error("Incomplete booking response");
      }
      attempt = null;
      // Commit the terminal state before any deposit read. Only the receipt
      // can retry that read and it has no submit handler.
      setSaved({
        humanId: humanRecord.id,
        bookingIds: insertedIds,
        dogIds: inputs.map((input) => input.dogId),
      });
      // Terminal funnel event, then end the attempt: clearing the stored
      // session here (and only here) is what stops post-booking remounts
      // minting stub sessions — the next genuine attempt starts fresh.
      fireFunnel("booked");
      clearFunnelSession();
    } catch (err) {
      if (attempt) setPending(attempt);
      // The server-side capacity/calendar triggers raise engineer-facing
      // messages like "Slot is full", "Capped at 1 (2-2-1 rule)",
      // "Back-to-back large dogs only allowed at 12:30 + 13:00". We LOG those
      // verbatim (reasonDetail) but never show them to a customer — friendlyDenialMessage
      // turns them into reassuring, actionable copy. Both go through the same
      // mapDenialReason categoriser so the on-screen text and the logged reason
      // can never drift — which means BOTH must be given the same inputs. Pass
      // `denialDetails` to each: it carries the reason code the gate itself
      // emitted (#665), which outranks anything inferred from the prose. Handing
      // it to only one of them is a drift this comment would still have claimed
      // was impossible, so BookingWizard.denialReasonCode.component.test.tsx
      // holds the two together.
      const cause = err as RepoErrorShape | null;
      const msg: string = cause?.message || "";
      const denialDetails: string | null = cause?.details ?? null;
      const isTriggerError =
        cause?.code === "P0001" ||                          // raise_exception
        /Slot is full|2-2-1|Large dog|Capped at 1|early close|Back-to-back/i.test(msg);
      // An account-state refusal (awaiting approval, profile incomplete, dog
      // size unconfirmed, dog not on the account) is not a slot problem and not
      // lost demand (#1006): say what it is, and keep it out of booking_denials.
      const isAccountRefusalError = isAccountRefusal(msg, denialDetails);
      // A gate rejection is capacity-prevented demand — log it best-effort.
      if (isTriggerError && !isAccountRefusalError) {
        fireDenialLog({
          reasonCode: mapDenialReason(msg, denialDetails),
          requestedDate: selectedDate,
          slot: slotAllocation?.dropOffTime ?? null,
          size: selectedDogs[0]?.size ?? null,
          service: selectedDogs[0] ? services[selectedDogs[0].dogId] : null,
          dogCount: selectedDogs.length,
          reasonDetail: msg,
          alternativeShown: false,
        });
      }
      // EVERY failed confirm gets a confirm_failed funnel row, whatever the
      // cause: it joins against "confirm" on the same session id, so the 21
      // attempts #708 could only count become attempts it can explain. The
      // governed code separates the candidates the client can observe —
      // network vs structured server error vs gate — and total network loss
      // that swallows this write too remains visible as the ABSENCE of any
      // row, which is now a sharper signal, not a lost one.
      fireConfirmFailed(
        categoriseConfirmFailure(cause, {
          isTriggerError,
          isHandledReschedule: HANDLED_RESCHEDULE_CODES.includes(cause?.code ?? ""),
        }),
      );
      // Preserve failure diagnostics even when the write outcome is uncertain.
      // Only capacity refusals belong in booking_denials.
      if (!isTriggerError && !isAccountRefusalError && !HANDLED_RESCHEDULE_CODES.includes(cause?.code ?? "")) {
        logger.error("Customer booking submission failed", err, {
          tags: {
            component: "BookingWizard",
            op: rescheduleFrom ? "reschedule_customer_booking" : "create_customer_booking_group",
            code: cause?.code ?? "none",
          },
          // Operationally useful, and no more identifying than the denial row
          // this failure would have produced had it been a refusal.
          extra: {
            requestedDate: selectedDate,
            slot: slotAllocation?.dropOffTime ?? null,
            dogCount: selectedDogs.length,
          },
        });
      }
      setError(
        cause?.code === "SDC02"
          ? "This appointment is within 24 hours, so it can’t be moved online. Please message us and the team will help."
          : cause?.code === "SDR01"
            ? "This appointment needs staff approval before it can move. Return to your dashboard and choose Request a change."
          : cause?.code === "SDR02"
            ? "You already have a change request waiting for the team."
          : cause?.code === "SDC04"
            ? "Please select the same dog or dogs as the groom you’re moving."
          : cause?.code === "SDR05"
            ? "Appointments can’t be moved online at the moment. Please message us and the team will help."
          : isTriggerError || isAccountRefusalError
            ? friendlyDenialMessage(msg, denialDetails)
            : "Sorry, we couldn’t save that booking change. Please try again, or message us if it keeps happening.",
      );
    } finally {
      creating.current = false;
      setSubmitting(false);
    }
  };

  const handleJoinWaitlist = async (preference?:string) => {
    if (!selectedDate) return;
    setSubmitting(true);
    setError(null);
    try {
      if (!wizard.connected) throw new Error("Not connected");
      const { error: waitErr } = await wizard.joinWaitlist({
        humanId: humanRecord.id,
        targetDate: selectedDate,
        preference: typeof preference==="string" ? preference : undefined,
        services: requested,
      });
      if (waitErr) throw waitErr;
      setWaitlistJoined(true);
    } catch {
      // Don't surface the raw error — a warm, retryable message is friendlier
      // and the failure here is almost always transient (network/RLS).
      setError("Sorry, we couldn’t add you to the waitlist just now. Please try again in a moment.");
    } finally {
      setSubmitting(false);
    }
  };

  if (pending) return <BookingRecovery pending={pending} onComplete={onComplete} />;
  if (rescheduleFrom?.invalid) {
    return <InvalidRescheduleScreen onComplete={onComplete} />;
  }

  // --- Success screens ---
  const terminal = terminalKind({ booked, waitlistJoined, requestSent });
  if (terminal) {
    const summary = buildTerminalSummary({
      dogNames: selectedDogs.map((d) => d.name),
      selectedDate,
      dropOffTime: slotAllocation?.dropOffTime,
    });
    if (terminal === "booked") {
      if (!saved) return null;
      return (
        <SavedBookingReceipt
          saved={saved}
          summary={summary}
          hero={pickHero(selectedDogs, dogs, services)}
          changeGuidance={receiptChangeGuidance(changeDeadline, portalPolicy)}
          onComplete={onComplete}
        />
      );
    }
    return (
      <BookingTerminalScreen
        kind={terminal}
        headingRef={stepHeadingRef}
        summary={summary}
        onComplete={onComplete}
      />
    );
  }

  return (
    <div className="booking-wizard">

      <div className="booking-wizard-inner" data-step={step}>
        <div className="booking-wizard-main">
        {/* Header */}
        <div className="booking-wizard-header">
          <button
            onClick={() => { clearDraft(); onCancel(); }}
            className="booking-wizard-back"
            aria-label="Cancel booking and return to dashboard"
          >
            <ChevronLeft size={16} aria-hidden="true" /> Cancel
          </button>
          <div className="booking-wizard-title">
            <span className="booking-wizard-kicker">Step {step} of 5</span>
            <h1 ref={stepHeadingRef} tabIndex={-1}>
              {STEP_TITLES[step - 1]}
              <ScribbleUnderline />
            </h1>
          </div>
        </div>

        {/* Decorative paw markers; the heading above announces the step count */}
        <ol
          className="booking-wizard-steps"
          aria-hidden="true"
        >
          {[1, 2, 3, 4, 5].map((s) => (
            <li key={s} className={s < step ? "is-done" : s === step ? "is-current" : "is-future"}>
              <span className="booking-wizard-step-dot" aria-hidden="true">
                {s < step ? <Check size={12} /> : <PawPrint size={12} />}
              </span>
              <span className="journey-label">{["Dogs","Services","Date","Time","Review"][s-1]}</span>
            </li>
          ))}
        </ol>

        {/* The UUID in the URL keeps reschedule mode durable. Route state adds
            friendly labels when it survives navigation. */}
        {rescheduleFrom && (
          <div role="status" className="portal-alert portal-alert--info">
            <span>
              <strong>
                {approvalRequired
                  ? <>Requesting a different time for your current groom.</>
                  : rescheduleFrom.dogName && rescheduleFrom.dateLabel && rescheduleFrom.timeLabel
                    ? <>Rescheduling {rescheduleFrom.dogName}&apos;s {rescheduleFrom.dateLabel}, {rescheduleFrom.timeLabel} slot.</>
                    : <>Rescheduling your current groom.</>}
              </strong>
              {" "}
              {approvalRequired
                ? "Your original appointment stays booked until the team approves your preferred time. Cancel out and nothing changes."
                : "Your original booking stays held until you confirm a new time. Cancel out and nothing changes."}
            </span>
          </div>
        )}

        {/* Running price estimate (U3: shows from step 2 once services selected) */}
        {step >= 2 && step < 5 && Object.keys(services).length > 0 && (() => {
          const total = estimatedTotalPounds(selectedDogs, services);
          if (total === null) return null;
          return (
            <div className="booking-wizard-inline-total text-body font-semibold text-[var(--color-ink-muted)]">
              <details><summary>{selectedDogs.length} {selectedDogs.length===1?"dog":"dogs"} · Estimated total: from {"£"}{total}</summary>
                {selectedDogs.map(d=><p key={d.dogId}>{d.name} · {SERVICES.find(s=>s.id===services[d.dogId])?.name ?? "Choose a service"}</p>)}
                <p>Final price confirmed at your appointment.</p>
              </details>
            </div>
          );
        })()}

        {/* Error banner (A4: role=alert for screen reader announcement) */}
        {error && (
          <div role="alert" className="portal-alert portal-alert--error">
            {error}
          </div>
        )}

        {/* Dogs fetch error */}
        {dogsError && step === 1 && (
          <div role="alert" className="portal-alert portal-alert--error" style={{ justifyContent: "space-between" }}>
            <span>{dogsError}</span>
            <button
              onClick={fetchDogs}
              className="portal-btn portal-btn--danger portal-btn--small"
            >
              Retry
            </button>
          </div>
        )}

        {repeatMode === "ask" && (
          <div role="group" aria-labelledby="repeat-choice-title" className="wizard-card">
            <h2 id="repeat-choice-title" className="font-bold mb-2">
              You have a booking half-finished
            </h2>
            <p className="wizard-helper">
              Carry on with it, or start again from the dogs and services of your last visit?
              Starting again replaces what you picked.
            </p>
            <div className="wizard-actions" style={{ flexDirection: "column" }}>
              <button
                type="button"
                className="wizard-btn wizard-btn--primary"
                onClick={carryOn}
              >
                Carry on with my booking
              </button>
              <button
                type="button"
                className="wizard-btn wizard-btn--back"
                onClick={startFromLastVisit}
              >
                Start from my last visit
              </button>
            </div>
          </div>
        )}

        {repeatSkipped !== null && (step === 2 || step === 3) && (
          <div role="status" className="portal-alert portal-alert--info" style={{ justifyContent: "space-between" }}>
            <span>
              <strong>Booking the same again:</strong>{" "}
              {selectedDogs
                .map((d) => {
                  const service = SERVICES.find((s) => s.id === services[d.dogId]);
                  return service ? `${d.name} (${service.name})` : `${d.name} (pick a service)`;
                })
                .join(", ")}
              .
              {repeatSkipped > 0 &&
                " Some dogs from last time couldn't be added, so check the list."}
            </span>
            <button
              type="button"
              className="portal-btn portal-btn--small"
              onClick={() => setStep(1)}
            >
              Change dogs or services
            </button>
          </div>
        )}

        {waitingDate && <WaitlistDialog date={waitingDate} entry={waitingEntry}
          dogs={dogs} services={requested} phone={humanRecord.phone}
          close={() => showWaiting(undefined)}
          save={async preference => {
            if (waitingEntry) return waiting.change(waitingEntry.id, preference);
            const {error} = await wizard.joinWaitlist({
              humanId: humanRecord.id, targetDate: waitingDate, preference, services:requested
            });
            waiting.reload();
            if (error) throw error;
          }}/>}
        {offerId && !offer && <p role="status">Checking your offer. If it’s no longer available, return to your dashboard.</p>}
        {/* Step content */}
        {repeatMode !== "ask" && step === 1 && (
          <DogSelection
            dogs={dogs}
            selectedDogs={selectedDogs}
            onSelect={toggleDog}
            onNext={() => {
              fireFunnel("select_dogs");
              setStep(2);
            }}
            onDogAdded={handleDogAdded}
            humanId={humanRecord.id}
            loading={dogsLoading}
            onRequestSizeCheck={requestDogSizeCheck}
          />
        )}

        {repeatMode !== "ask" && step === 2 && (
          <ServiceSelection
            initialDog={editDog}
            selectedDogs={selectedDogs}
            services={services}
            dogs={dogs}
            onSelect={selectService}
            onNext={() => {
              fireFunnel("select_service");
              setStep(3);
            }}
            onBack={() => setStep(1)}
          />
        )}

        {repeatMode !== "ask" && step === 3 && (
          <DateSelection
            monthly
            onWaitlist={showWaiting}
            waitingDates={waiting.entries.map(e => e.date)}
            bookingHorizonDays={bookingHorizonDays}
            policyPending={policyPending}
            policyError={policyError}
            retryPolicy={retryPolicy}
            selectedDogs={selectedDogs}
            selectedDate={selectedDate}
            onSelect={(date) => { setSelectedDate(date); setSlotAllocation(null); }}
            onNext={() => {
              fireFunnel("select_date");
              setStep(4);
            }}
            onBack={() => setStep(2)}
            page={datePage}
            onPageChange={setDatePage}
            pageCache={datePageCache.current}
            onAvailabilitySummary={handleDateAvailability}
          />
        )}

        {repeatMode !== "ask" && step === 4 && (
          <SlotSelection
            offerOnly={!!offerId}
            selectedDogs={selectedDogs}
            selectedDate={selectedDate}
            slotAllocation={slotAllocation}
            suggestedTime={selectedDate === offer?.date ? offerTime : selectedDate === validSuggestedDate ? suggestedTime : null}
            onSelect={setSlotAllocation}
            onNext={() => {
              fireFunnel("select_slot");
              setStep(5);
            }}
            onBack={() => offerId ? onCancel() : setStep(3)}
            onJoinWaitlist={handleJoinWaitlist}
            onNoAvailability={handleNoAvailability}
            humanId={humanRecord.id}
          />
        )}

        {repeatMode !== "ask" && step === 5 && (
          <BookingConfirmation
            selectedDogs={selectedDogs}
            services={services}
            selectedDate={selectedDate}
            slotAllocation={slotAllocation}
            onEdit={offerId ? undefined : (to,dogId)=>{setEditDog(dogId);setStep(to);}}
            onConfirm={handleConfirm}
            onBack={() => setStep(4)}
            submitting={submitting}
            dogs={dogs}
            approvalRequired={approvalRequired}
            depositTotal={
              depositRequired === true
                ? depositForDogsPence(selectedDogs.length) / 100
                : null
            }
            changeDeadlineNote={
              portalPolicy.allowCancellations === false
                ? null
                : portalPolicy.changeDeadlineDescription
            }
            changeAppointmentText={
              portalPolicy.allowCancellations === false
                ? null
                : changeAppointmentCopy({
                    rule: portalPolicy.changeDeadlineRule,
                    minCancellationHours: changeDeadline?.minCancellationHours,
                    allowCancellations: changeDeadline?.allowCancellations,
                    allowRescheduling: changeDeadline?.allowRescheduling,
                  })
            }
            // Only when the server said so for THIS slot, and only while online
            // changes are a thing at all — a warning that you cannot change
            // something online is noise when nobody can.
            changeAlreadyClosed={
              changeDeadline?.allowCancellations === true && changeDeadline.passed === true
            }
          />
        )}
        </div>

        {step > 1 && step < 5 && <BookingSummarySidebar
          selectedDogs={selectedDogs}
          services={services}
          selectedDate={selectedDate}
          slotAllocation={slotAllocation}
          dogs={dogs}
        />}
      </div>
    </div>
  );
}
