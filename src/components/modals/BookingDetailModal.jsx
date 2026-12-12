import { useMemo, useEffect, useCallback, useState, lazy, Suspense } from "react";
import { useBookingEditState } from "../../hooks/useBookingEditState.ts";
import { useSlotAvailability } from "../../hooks/useSlotAvailability.ts";
import { useBookingSave } from "../../hooks/useBookingSave.ts";
import { useToast } from "../../contexts/ToastContext.jsx";
import {
  SIZE_THEME,
  SIZE_FALLBACK,
  BOOKING_STATUS,
  getStatusDisplay,
} from "../../constants/index";
import {
  getAllowedServicesForSize,
  getDogByIdOrName,
  getHumanByIdOrName,
  computeBookingPricing,
} from "../../engine/bookingRules";
import { useBookingDeliveryFailure } from "../../supabase/hooks/useDeliveryFailures";

import { BookingHeader } from "./booking-detail/BookingHeader.jsx";
import { BookingStatusBar } from "./booking-detail/BookingStatusBar.jsx";
import { BookingAlerts } from "./booking-detail/BookingAlerts.jsx";
import { DepositSection } from "./booking-detail/DepositSection.jsx";
import { BookingActions } from "./booking-detail/BookingActions.jsx";
import { AppointmentDetailsCard } from "./booking-detail/AppointmentDetailsCard.jsx";
import { ServicesPaymentCard } from "./booking-detail/ServicesPaymentCard.jsx";
import { ReminderCard } from "./booking-detail/ReminderCard.jsx";
import { BookingMetaFooters } from "./booking-detail/BookingMetaFooters.jsx";
import { BookingDetailOverlays } from "./booking-detail/BookingDetailOverlays.jsx";
import { DeliveryFailureCard } from "./booking-detail/DeliveryFailureCard.jsx";
import { resolveEditDay } from "./booking-detail/resolveEditDay";
import { useBookingDetailAutosave } from "./booking-detail/useBookingDetailAutosave";
import { useBookingDetailClose } from "./booking-detail/useBookingDetailClose";
import { useReminderSentOverride } from "./booking-detail/useReminderSentOverride";
import { TrustedHumansPanel } from "./shared/TrustedHumansPanel.jsx";
import { useSalonPricing } from "../../contexts/SalonContext";
import { bookingToReminderRow } from "./send-reminder/bookingToReminderRow.js";
import { ModalShell } from "../ui";

// Lazy so the channel composers don't load until staff first send from here.
const SendReminderModal = lazy(() =>
  import("./send-reminder/SendReminderModal.jsx").then((m) => ({
    default: m.SendReminderModal,
  })),
);

export function BookingDetailModal({
  booking,
  onClose,
  onBookAgain,
  onAdd,
  onRemove,
  onOpenHuman,
  onMessageOwner,
  onOpenDog,
  onUpdate,
  currentDateStr,
  currentDateObj,
  bookingsByDate,
  dayOpenState,
  dogs,
  humans,
  onUpdateDog,
  onUpdateHuman,
  onAddHuman,
  findHumanByFullName,
  searchHumansByTerm,
  fetchHumanById,
  daySettings = {},
  onRefresh,
  initialReschedule = false,
}) {
  const configPricing = useSalonPricing();
  const dogData = useMemo(
    () => getDogByIdOrName(dogs, booking._dogId || booking.dogName) || {},
    [dogs, booking._dogId, booking.dogName],
  );

  const {
    editData,
    setEditData,
    isEditing,
    setIsEditing,
    saving,
    setSaving,
    saveError,
    setSaveError,
    allergyState: { hasAllergy, setHasAllergy, allergyInput, setAllergyInput },
    modalFlags: {
      showDatePicker,
      setShowDatePicker,
      showExitConfirm,
      setShowExitConfirm,
    },
    resetEditState,
  } = useBookingEditState(booking, dogData, currentDateObj, configPricing);

  const primaryHuman = useMemo(
    () => getHumanByIdOrName(humans, booking._ownerId || booking.owner) || null,
    [humans, booking._ownerId, booking.owner],
  );

  const primaryHumanId = primaryHuman?.id || booking._ownerId || null;
  useEffect(() => {
    if (primaryHumanId && fetchHumanById) {
      fetchHumanById(primaryHumanId);
    }
  }, [primaryHumanId, fetchHumanById]);

  const pickupHuman = useMemo(
    () =>
      getHumanByIdOrName(humans, booking.pickupBy || booking._ownerId || booking.owner) ||
      primaryHuman,
    [humans, booking.pickupBy, booking._ownerId, booking.owner, primaryHuman],
  );

  // Failed customer notifications for THIS booking (null when all delivered).
  const deliveryFailures = useBookingDeliveryFailure(booking.id);

  const sizeTheme = SIZE_THEME[booking.size] || SIZE_FALLBACK;
  // The booking's status colour — same map as the dashboard card pill — drives
  // the header accent bar, the active stepper step and the primary button so
  // the pop-up colour-matches the card it was opened from.
  const statusObj = getStatusDisplay(booking.status || BOOKING_STATUS.BOOKED);
  const [showSeries, setShowSeries] = useState(false);
  const [showReschedule, setShowReschedule] = useState(initialReschedule);
  const [showPhotoUpload, setShowPhotoUpload] = useState(false);

  // The modal stays mounted while staff open another visit, including a
  // Reschedule link from the inbox. Initial state alone would keep the
  // previous step: reschedule would not open, or View booking would leave it open.
  useEffect(() => {
    setShowReschedule(Boolean(initialReschedule));
  }, [booking.id, initialReschedule]);

  // Optimistic "reminder sent" flip + the send modal flag; both reset when a
  // different booking is shown (see useReminderSentOverride).
  const {
    reminderBooking,
    showSendReminder,
    openSendReminder,
    closeSendReminder,
    handleReminderSent,
  } = useReminderSentOverride(booking);

  // A different booking opened in the same modal instance must not inherit
  // the previous booking's edit-mode state. resetEditState() rebuilds
  // editData for the new booking and flips isEditing back off, so staff
  // can't land in edit mode for the wrong booking.
  useEffect(() => {
    resetEditState();
    // Keyed on booking.id only: resetEditState's identity also changes with
    // date/dog props, and depending on it would wipe an in-progress edit on
    // unrelated re-renders. We only want a reset when the booking itself swaps.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [booking.id]);

  // The day being edited: its settings, open/closed state and the other live
  // bookings competing for its seats (cancelled rows and this booking excluded).
  const { editDateStr, editSettings, editDayOpen, otherBookings } = resolveEditDay({
    editDate: editData.date,
    bookingId: booking.id,
    daySettings,
    dayOpenState,
    bookingsByDate,
  });

  const { editActiveSlots } = useSlotAvailability({
    editDateStr,
    editSettings,
    editDayOpen,
    otherBookings,
    bookingSize: booking.size,
    bookingSlot: editData.slot,
    bookingDogId: booking._dogId,
    isEditing,
  });

  const allowedServices = useMemo(
    () => getAllowedServicesForSize(booking.size || dogData?.size || "small"),
    [booking.size, dogData?.size],
  );

  const activeAddons = isEditing ? editData.addons : booking.addons || [];
  const activePayment = isEditing
    ? editData.payment
    : booking.payment || "Due at Pick-up";

  const activeDepositAmount = isEditing
    ? editData.depositAmount
    : booking.depositAmount ?? 10;

  const pricing = computeBookingPricing({
    service: booking.service,
    size: booking.size,
    addons: activeAddons,
    payment: activePayment,
    depositAmount: activeDepositAmount,
    // While editing, the typed price IS this booking's price (it becomes a
    // per-booking override on save unless "Save as usual" is ticked).
    priceOverride: isEditing ? editData.price : booking.priceOverride,
    customPrice: dogData?.customPrice,
    configPricing,
  });

  // Close requests (X, backdrop, Escape) ask before discarding an edit.
  const { handleCloseAttempt } = useBookingDetailClose({
    isEditing,
    onClose,
    setShowExitConfirm,
  });

  const toast = useToast();

  const setIsEditingWithToast = useCallback((value) => {
    setIsEditing(value);
    if (value === false) {
      toast.show("Booking updated — all saved", "success");
    }
  }, [setIsEditing, toast]);

  const {
    save: handleSave,
    pendingOverride: pendingSaveOverride,
    confirmOverride: confirmSaveOverride,
    cancelOverride: cancelSaveOverride,
  } = useBookingSave({
    editData,
    setSaving,
    setSaveError,
    setIsEditing: setIsEditingWithToast,
    hasAllergy,
    allergyInput,
    booking,
    dogData,
    humans,
    currentDateObj,
    currentDateStr,
    editDayOpen,
    editSettings,
    editActiveSlots,
    otherBookings,
    allowedServices,
    configPricing,
    onUpdate,
    onUpdateDog,
  });

  // Autosave — lightweight save of booking fields while editing.
  const { autosaveStatus } = useBookingDetailAutosave({
    booking,
    editData,
    isEditing,
    humans,
    currentDateStr,
    subtotal: pricing.subtotal,
    setSaveError,
    onUpdate,
  });

  return (
    <ModalShell
      onClose={handleCloseAttempt}
      titleId="booking-detail-title"
      accent={statusObj.border}
      widthClass="w-[min(480px,93vw)]"
      maxHeightClass="max-h-[90vh]"
      dismissOnEscape={false}
      bodyClassName="px-5 max-[400px]:px-3 pt-1 pb-2"
      // Marks every field in this modal for the iOS focus-zoom fix (≥16px
      // on touch, 13px only on mouse/desktop). See `.bm-fields` in index.css.
      rootClassName="bm-fields"
      header={
        <BookingHeader
          booking={booking}
          dogData={dogData}
          dogs={dogs}
          humans={humans}
          isEditing={isEditing}
          editData={editData}
          setEditData={setEditData}
          setSaveError={setSaveError}
          allowedServices={allowedServices}
          pricing={pricing}
          onClose={handleCloseAttempt}
          onEnterEdit={() => { resetEditState(); setIsEditing(true); }}
          onOpenCamera={() => setShowPhotoUpload(true)}
          onOpenDog={onOpenDog}
          primaryHuman={primaryHuman}
          onOpenHuman={onOpenHuman}
          onMessageOwner={onMessageOwner}
          titleId="booking-detail-title"
          alerts={dogData?.alerts || []}
          allergyText={hasAllergy && allergyInput ? allergyInput : ""}
        />
      }
      footer={
        <BookingActions
          isEditing={isEditing}
          editData={editData}
          saving={saving}
          booking={booking}
          onSave={handleSave}
          onCancelEdit={() => {
            resetEditState();
            setIsEditing(false);
          }}
          onAdd={onAdd}
          onRemove={onRemove}
          onUpdate={onUpdate}
          currentDateStr={currentDateStr}
          onClose={onClose}
          onReschedule={() => setShowReschedule(true)}
          autosaveStatus={autosaveStatus}
        />
      }
    >
        <div>
          <BookingStatusBar
            booking={booking}
            currentDateStr={currentDateStr}
            onUpdate={onUpdate}
          />

          {!isEditing && onBookAgain && booking._dogId && (
            <button
              type="button"
              className="mb-3 w-full rounded-control border border-brand-paper-line bg-white py-3 text-sm font-bold text-brand-teal-text hover:bg-slate-50"
              disabled={saving}
              onClick={() => { onClose(); onBookAgain(booking); }}
            >
              Book again for {booking.dogName}
            </button>
          )}

          <DeliveryFailureCard
            booking={booking}
            failures={deliveryFailures}
            primaryHuman={primaryHuman}
            onUpdateHuman={onUpdateHuman}
          />

          {booking._groupId && (
            <button
              onClick={() => setShowSeries(true)}
              className="w-full mb-3 px-3 py-2 rounded-full text-xs font-bold cursor-pointer font-inherit flex items-center justify-center gap-2 border-[1.5px] border-slate-200 text-brand-ink transition-colors bg-white hover:bg-slate-50"
            >
              <span className="text-sm">{"🔁"}</span>
              Part of recurring series — View all
            </button>
          )}

          <BookingAlerts
            isEditing={isEditing}
            editData={editData}
            setEditData={setEditData}
            dogData={dogData}
            hasAllergy={hasAllergy}
            setHasAllergy={setHasAllergy}
            allergyInput={allergyInput}
            setAllergyInput={setAllergyInput}
          />

          {/* ── Card 1: Appointment Summary ── */}
          <AppointmentDetailsCard
            booking={booking}
            isEditing={isEditing}
            editData={editData}
            setEditData={setEditData}
            setSaveError={setSaveError}
            currentDateObj={currentDateObj}
            humans={humans}
            primaryHuman={primaryHuman}
            onOpenHuman={onOpenHuman}
            onOpenDatePicker={() => setShowDatePicker(true)}
            editActiveSlots={editActiveSlots}
            otherBookings={otherBookings}
            editSettings={editSettings}
            sizeTheme={sizeTheme}
          />

          <TrustedHumansPanel
            human={primaryHuman}
            humans={humans}
            onClose={onClose}
            onOpenHuman={onOpenHuman}
            onUpdateHuman={onUpdateHuman}
            onAddHuman={onAddHuman}
            findHumanByFullName={findHumanByFullName}
            searchHumansByTerm={searchHumansByTerm}
            className="mb-3"
            missingHumanMessage="Link an owner to manage trusted humans."
          />

          {/* Awaiting-deposit strip: reference + copy line + one-tap
              received. "Received" just sets the Deposit Paid payment state —
              deposit_received_at is stamped by the DB trigger. */}
          {!isEditing && (
            <DepositSection
              booking={booking}
              onMarkReceived={
                onUpdate
                  ? async () => {
                      const result = await onUpdate(
                        { ...booking, payment: "Deposit Paid" },
                        currentDateStr,
                        currentDateStr,
                      );
                      if (result !== null) toast.show("Deposit recorded", "success");
                    }
                  : undefined
              }
            />
          )}

          {/* ── Card 2: Services & Payment ── */}
          <ServicesPaymentCard
            booking={booking}
            isEditing={isEditing}
            editData={editData}
            setEditData={setEditData}
            setSaveError={setSaveError}
            dogData={dogData}
            allowedServices={allowedServices}
            sizeTheme={sizeTheme}
            pricing={pricing}
            activeAddons={activeAddons}
            onUpdate={onUpdate}
            currentDateStr={currentDateStr}
            onPaymentRestored={onRefresh}
          />

          {/* ── Card 3: Reminder ── (between Services & Payment and the
              footer actions). The pickup-message action targets the saved
              pick-up human (pickupHuman) and only shows in view mode, so it
              always reflects the persisted pick-up selection. */}
          <ReminderCard
            booking={reminderBooking}
            pickupHuman={pickupHuman}
            isEditing={isEditing}
            onSendReminder={openSendReminder}
          />

          {saveError && (
            <div className="px-3 py-2.5 bg-white text-brand-coral rounded-tile text-body font-bold mb-3 shadow-sm">
              {saveError}
            </div>
          )}

          <BookingMetaFooters booking={booking} />
        </div>

      <BookingDetailOverlays
        booking={booking}
        dogData={dogData}
        sizeTheme={sizeTheme}
        editData={editData}
        setEditData={setEditData}
        setSaveError={setSaveError}
        bookingsByDate={bookingsByDate}
        daySettings={daySettings}
        dayOpenState={dayOpenState}
        currentDateObj={currentDateObj}
        currentDateStr={currentDateStr}
        showDatePicker={showDatePicker}
        setShowDatePicker={setShowDatePicker}
        showExitConfirm={showExitConfirm}
        setShowExitConfirm={setShowExitConfirm}
        showReschedule={showReschedule}
        setShowReschedule={setShowReschedule}
        showSeries={showSeries}
        setShowSeries={setShowSeries}
        showPhotoUpload={showPhotoUpload}
        setShowPhotoUpload={setShowPhotoUpload}
        pendingSaveOverride={pendingSaveOverride}
        confirmSaveOverride={confirmSaveOverride}
        cancelSaveOverride={cancelSaveOverride}
        onUpdate={onUpdate}
        onRemove={onRemove}
        onClose={onClose}
      />
      {showSendReminder && (
        <Suspense fallback={null}>
          <SendReminderModal
            row={bookingToReminderRow(booking)}
            targetDate={booking._bookingDate}
            onClose={closeSendReminder}
            onSent={handleReminderSent}
          />
        </Suspense>
      )}
    </ModalShell>
  );
}
