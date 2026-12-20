import { useState, useMemo, useRef, useEffect, lazy, Suspense } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { Button, IconButton, ModalShell } from "../ui";
import { buildSlotGrid } from "../../engine/slotGrid";
import { excludeCancelled } from "../../engine/occupancy";
import { LoadingSpinner } from "../ui/LoadingSpinner.jsx";
import { PullToRefresh } from "../shared/PullToRefresh.jsx";
import { CalendarTabs } from "./CalendarTabs.jsx";
import { ConfirmDialog } from "../shared/ConfirmDialog.jsx";
import { useTodos } from "../../supabase/hooks/useTodos";
import { useWaitlist } from "../../supabase/hooks/useWaitlist";
import { useWaitlistCountsByDate } from "../../supabase/hooks/useWaitlistUpcoming";
import { consumeDiaryWaitlistRequest } from "../../hooks/waitlistIntents";
import { useTomorrowReminders } from "../../supabase/hooks/useTomorrowReminders";
import { useDeliveryFailures } from "../../supabase/hooks/useDeliveryFailures";
import { useToast } from "../../contexts/ToastContext.jsx";
import { useSalon } from "../../contexts/SalonContext";
import { FloatingDecor } from "../decor/index.jsx";
import { BOOKING_STATUS } from "../../constants/index";
import { isEmergencyRebookingEnabled } from "../../lib/emergencyRebookingFlag";

import { DashboardShell } from "../dashboard/DashboardShell.jsx";
import { LeftSidebar } from "../dashboard/LeftSidebar.jsx";
import { BookingMainPanel } from "../dashboard/BookingMainPanel.jsx";
import { StaffRescheduleReviews } from "../dashboard/StaffRescheduleReviews";
import { RightWorkflowSidebar } from "../dashboard/RightWorkflowSidebar.jsx";
import { DaySettingsDrawer } from "../dashboard/DaySettingsDrawer.jsx";
import { OverviewDrawer } from "../dashboard/OverviewDrawer.jsx";
import { MiniCalendarCard } from "../dashboard/MiniCalendarCard.jsx";
import { DeliveryFailuresCard } from "../dashboard/DeliveryFailuresCard.jsx";

const WaitlistModal = lazy(() =>
  import("../modals/WaitlistModal.jsx").then((module) => ({
    default: module.WaitlistModal,
  })),
);
const TodoModal = lazy(() =>
  import("../modals/TodoModal.jsx").then((module) => ({
    default: module.TodoModal,
  })),
);
const RemindersModal = lazy(() =>
  import("../modals/RemindersModal.jsx").then((module) => ({
    default: module.RemindersModal,
  })),
);
const BroadcastMessageModal = lazy(() =>
  import("../modals/day-closure/BroadcastMessageModal.jsx").then((module) => ({
    default: module.BroadcastMessageModal,
  })),
);
const CloseTimesDialog = lazy(() =>
  import("../modals/CloseTimesDialog.jsx").then((module) => ({
    default: module.CloseTimesDialog,
  })),
);
const EmergencyRebookingModal = lazy(() =>
  import("../emergency/EmergencyRebookingModal.jsx").then((module) => ({
    default: module.EmergencyRebookingModal,
  })),
);

export function WeekCalendarView({
  selectedDay,
  setSelectedDay,
  dates,
  currentSettings,
  handleOverride,
  toggleImmediateSlot,
  handleAddSlot,
  handleRemoveSlot,
  addClosure,
  removeClosure,
  updateClosureReason,
  toggleDayOpen,
  showDatePicker,
  setShowDatePicker,
  handleDatePick,
  goToPrevWeek,
  goToNextWeek,
  setShowNewBooking,
  draftPick,
  onOpenClosureVisit,
  onRefresh,
}) {
  // Shared salon data + core actions come from SalonContext (Debt 11): the
  // shell provides them once instead of threading them through 30 props.
  const {
    dogs,
    humans,
    bookingsByDate,
    bookingsLoading,
    bookingsError,
    daySettings,
    dayOpenState,
    dogsByHumanId,
    ensureDogsForHumans,
    currentDateStr,
    currentDateObj,
    onUpdate: handleUpdate,
    onOpenHuman,
  } = useSalon();
  const [searchQuery] = useState("");
  const [confirmRemoveSlot, setConfirmRemoveSlot] = useState(null);
  const [confirmDayToggle, setConfirmDayToggle] = useState(null);
  const [dayTogglePending, setDayTogglePending] = useState(false);
  const dayTogglePendingRef = useRef(false);
  const [showWaitlist, setShowWaitlist] = useState(false);
  // Opened on arrival when the Today screen's waitlist strip sent staff here.
  useEffect(() => {
    if (consumeDiaryWaitlistRequest()) setShowWaitlist(true);
  }, []);
  const [showTodos, setShowTodos] = useState(false);
  const [showDaySettings, setShowDaySettings] = useState(false);
  const [showOverview, setShowOverview] = useState(false);
  const swipe = useRef(null);
  const [showReminders, setShowReminders] = useState(false);
  const [showBroadcast, setShowBroadcast] = useState(false);
  const emergencyRebookingEnabled = isEmergencyRebookingEnabled();
  const [showEmergencyRebooking, setShowEmergencyRebooking] = useState(false);
  // Partial-day closures. `closeTimesFrom` is the start slot the authoring
  // dialog opens on (null = shut); `editingClosure` reuses the same dialog to
  // change just the reason on an existing card.
  const [closeTimesFrom, setCloseTimesFrom] = useState(null);
  const [editingClosure, setEditingClosure] = useState(null);

  // Leave vertical scrolling, pull-to-refresh, drag and modal gestures alone.
  const startSwipe = (event) => {
    swipe.current = null;
    if (
      event.touches.length !== 1 || window.innerWidth >= 1024 ||
      !event.currentTarget.contains(event.target) ||
      event.target.closest('input, textarea, select, [role="menu"], [aria-modal="true"]')
    ) return;
    const { clientX, clientY } = event.touches[0];
    swipe.current = { clientX, clientY };
  };

  const finishSwipe = (event) => {
    const start = swipe.current;
    swipe.current = null;
    if (!start || event.touches.length || !event.changedTouches.length) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) < 60 || Math.abs(dx) < 2 * Math.abs(dy)) return;
    const target = new Date(currentDateObj);
    target.setDate(target.getDate() + (dx < 0 ? 1 : -1));
    handleDatePick(target);
  };

  const toast = useToast();
  const { todos } = useTodos();
  const openTodoCount = todos.filter((t) => !t.done).length;
  const {
    waitlist,
    loading: waitlistLoading,
    error: waitlistError,
    joinWaitlist,
    leaveWaitlist,
  } = useWaitlist(currentDateObj);
  const waitlistCounts = useWaitlistCountsByDate();
  const reminders = useTomorrowReminders();
  const pendingReminderCount = reminders.totalCount - reminders.sentCount;
  // Delivery failures (failed confirmations/reminders) only surfaced in the
  // desktop RightWorkflowSidebar; surface them on mobile/tablet too via a
  // banner above the utility tabs so a broken number isn't missed on a phone.
  // Singleton hook — shares one fetch/subscription with the desktop sidebar.
  const failures = useDeliveryFailures();

  const isOpen = currentSettings.isOpen;
  // Cancelled rows are soft-deletes that free their seat. Strip them here so
  // the grid and booking count treat the day as non-cancelled occupancy (what
  // the capacity engine expects).
  const dayBookings = excludeCancelled(bookingsByDate[currentDateStr] || []);
  // The database creates closure work only for non-terminal visits. Keep the
  // confirmation copy aligned: a completed appointment happened and does not
  // need rearranging.
  const bookingsNeedingRearrangement = dayBookings.filter(
    (booking) => booking.status !== BOOKING_STATUS.COMPLETED,
  );

  // Clicking a delivery-failure row jumps the calendar to that booking's day
  // (noon-anchored to dodge TZ rollover) so staff can open it and resend.
  const handleSelectFailure = (failure) => {
    if (failure?.bookingDate) handleDatePick(new Date(`${failure.bookingDate}T12:00:00`));
  };

  const activeSlots = useMemo(() => {
    return buildSlotGrid(currentSettings.extraSlots || []);
  }, [currentSettings.extraSlots]);

  const openNewBooking = (dateStr, slot, options = {}) =>
    setShowNewBooking({
      dateStr: dateStr || currentDateStr,
      slot: slot || "",
      capacityOverride: options.capacityOverride === true,
    });

  const handlePrintDaySheet = () => {
    if (typeof window !== "undefined") window.print();
  };

  // ── Partial-day closures ────────────────────────────────────────
  const dayClosures = currentSettings.closures || [];
  const dayLabel = currentDateObj?.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  // The dialog stays open on a failure and shows the error, so hand the
  // result straight back rather than swallowing it into a toast.
  const handleSaveClosure = async ({ from, to, reason }) => {
    const result = await addClosure?.({ from, to, reason });
    if (result?.ok === false) return result;
    toast.show("Times closed", "success");
    return { ok: true };
  };

  const handleReopenClosure = async (closure) => {
    const result = await removeClosure?.(closure.id);
    if (result?.ok === false) {
      toast.show(result.error || "Couldn't reopen those times", "error");
      return;
    }
    // Undo restores the same closure, reason and all.
    toast.show("Times reopened", "info", () =>
      addClosure?.({ from: closure.from, to: closure.to, reason: closure.reason }),
    );
  };

  const handleSaveClosureReason = async ({ reason }) => {
    const result = await updateClosureReason?.(editingClosure.id, reason);
    if (result?.ok === false) return result;
    toast.show("Reason updated", "success");
    return { ok: true };
  };

  const handleConfirmDayToggle = async (mode) => {
    if (dayTogglePendingRef.current) return;
    dayTogglePendingRef.current = true;
    setDayTogglePending(true);
    try {
      // The online path closes day_settings and creates linked, one-per-visit
      // tasks in a single RPC. Offline/sample mode returns no result and keeps
      // its existing local-only toggle.
      // Send the confirmed target state, not merely "toggle". A realtime
      // update from another device while this dialog is open must not turn a
      // stale "Close" confirmation into an accidental reopen.
      const result = await toggleDayOpen(mode === "open");
      if (result?.ok === false) {
        toast.show(
          result.error ||
            (mode === "close"
              ? "Couldn't close that day — give it another go"
              : "Couldn't open that day — give it another go"),
          "error",
        );
        return;
      }
      setConfirmDayToggle(null);
    } catch (error) {
      toast.show(
        error?.message ||
          (mode === "close"
            ? "Couldn't close that day — give it another go"
            : "Couldn't open that day — give it another go"),
        "error",
      );
    } finally {
      dayTogglePendingRef.current = false;
      setDayTogglePending(false);
    }
  };

  return (
    <div
      className="relative flex-1 min-h-0 flex flex-col overflow-y-auto"
      onTouchStart={startSwipe}
      onTouchEnd={finishSwipe}
      onTouchCancel={() => { swipe.current = null; }}
      onDragStart={() => { swipe.current = null; }}
    >
      <FloatingDecor />

      {/* Week jumps preserve the selected weekday. Day arrows and month
          selection live in the date heading. The card stays pinned to the
          top of this scroll container: opening today mid-shift scrolls the
          diary to the "now" row, and staff must still see and switch days
          without scrolling back up. The paper background hides rows that
          scroll underneath it. */}
      <div className="diary-week lg:hidden mb-3 shrink-0 sticky top-0 z-20 bg-brand-paper pb-1">
        <div className="bg-white rounded-card border border-gray-100 shadow-card-resting">
          <div className="grid grid-cols-2 items-center border-b border-slate-100 text-caption font-semibold text-brand-ink">
            <Button
              variant="quiet"
              size="sm"
              onClick={goToPrevWeek}
              aria-label="Previous week"
              className="min-h-11 px-1!"
            >
              <ChevronLeft size={16} aria-hidden="true" />
              <span className="min-[400px]:hidden">Prev week</span>
              <span className="hidden min-[400px]:inline">Previous week</span>
            </Button>
            <Button
              variant="quiet"
              size="sm"
              onClick={goToNextWeek}
              aria-label="Next week"
              className="min-h-11 px-1!"
            >
              Next week
              <ChevronRight size={16} aria-hidden="true" />
            </Button>
          </div>
          <div>
            <CalendarTabs
              bare
              dates={dates}
              selectedDay={selectedDay}
              onSelectDay={(i) => setSelectedDay(i)}
              bookingsByDate={bookingsByDate}
              dayOpenState={dayOpenState}
              waitlistCounts={waitlistCounts}
              calendarMode="day"
            />
          </div>
        </div>
      </div>

      {/* Delivery failures must never be missed — surface them above the
          schedule on mobile/tablet/iPad-landscape whenever there are any. The rest of the
          workflow (reminders / waitlist / tasks) now lives as badges on the
          day's controls bar. Desktop (xl+) keeps the full RightWorkflowSidebar. */}
      {failures?.count > 0 && (
        <div className="diary-failures xl:hidden mb-3">
          <DeliveryFailuresCard data={failures} onSelectFailure={handleSelectFailure} />
        </div>
      )}

      <StaffRescheduleReviews />

      <PullToRefresh onRefresh={onRefresh} className="lg:flex-1 lg:min-h-0 lg:flex lg:flex-col">
        <DashboardShell
          left={
            <LeftSidebar
              dates={dates}
              currentDateObj={currentDateObj}
              bookingsByDate={bookingsByDate}
              dogs={dogs}
              onSelectDate={handleDatePick}
              bookingsLoading={bookingsLoading}
            />
          }
          main={
            <BookingMainPanel
              currentDateObj={currentDateObj}
              currentDateStr={currentDateStr}
              bookings={dayBookings}
              bookingsLoading={bookingsLoading}
              bookingsError={bookingsError}
              onRetry={onRefresh}
              dogs={dogs}
              isOpen={isOpen}
              activeSlots={activeSlots}
              overrides={currentSettings.overrides || {}}
              immediateSlots={currentSettings.immediateSlots || []}
              draftPick={draftPick}
              requestNewBooking={setShowNewBooking}
              onOpenNewBooking={openNewBooking}
              onMoveBooking={
                handleUpdate
                  ? (booking, targetSlot) =>
                      handleUpdate(
                        { ...booking, slot: targetSlot },
                        currentDateStr,
                        currentDateStr,
                      )
                  : undefined
              }
              onOverride={handleOverride}
              onToggleImmediate={toggleImmediateSlot}
              closures={dayClosures}
              onReopenClosure={removeClosure ? handleReopenClosure : undefined}
              onEditClosureReason={
                updateClosureReason ? (closure) => setEditingClosure(closure) : undefined
              }
              onCloseFromSlot={addClosure ? (slot) => setCloseTimesFrom(slot) : undefined}
              onOpenWaitlist={() => setShowWaitlist(true)}
              reminderCount={pendingReminderCount}
              waitlistCount={waitlist.length}
              todoCount={openTodoCount}
              onOpenReminders={() => setShowReminders(true)}
              onOpenTodos={() => setShowTodos(true)}
              onMessageDay={() => setShowBroadcast(true)}
              onOpenEmergencyRebooking={
                emergencyRebookingEnabled ? () => setShowEmergencyRebooking(true) : undefined
              }
              onCloseDay={() => setConfirmDayToggle("close")}
              onOpenDay={() => setConfirmDayToggle("open")}
              onOpenDaySettings={() => setShowDaySettings(true)}
              onOpenOverview={() => setShowOverview(true)}
              searchQuery={searchQuery}
            />
          }
          workflow={
            <RightWorkflowSidebar
              onOpenWaitlist={() => setShowWaitlist(true)}
              onOpenTodos={() => setShowTodos(true)}
              onOpenReminders={() => setShowReminders(true)}
              onSelectFailure={handleSelectFailure}
            />
          }
        />
      </PullToRefresh>


      <OverviewDrawer
        open={showOverview}
        onClose={() => setShowOverview(false)}
        dates={dates}
        selectedDay={selectedDay}
        onSelectDay={setSelectedDay}
        currentDateObj={currentDateObj}
        bookingsByDate={bookingsByDate}
        dayOpenState={dayOpenState}
        daySettings={daySettings}
        waitlistCounts={waitlistCounts}
        onSelectDate={handleDatePick}
        onOpenDaySettings={() => setShowDaySettings(true)}
      />

      {/* Day settings drawer */}
      <DaySettingsDrawer
        open={showDaySettings}
        onClose={() => setShowDaySettings(false)}
        currentDateObj={currentDateObj}
        isOpen={isOpen}
        extraSlots={currentSettings.extraSlots || []}
        bookingCount={dayBookings.length}
        onCloseTimes={
          addClosure
            ? () => {
                setShowDaySettings(false);
                setCloseTimesFrom(activeSlots[0] || "08:30");
              }
            : undefined
        }
        onAddSlot={() => {
          handleAddSlot();
        }}
        onRemoveSlot={() => {
          const lastSlot =
            (currentSettings.extraSlots || [])[(currentSettings.extraSlots || []).length - 1];
          if (!lastSlot) return;
          const [h, m] = lastSlot.split(":");
          const hour = parseInt(h, 10);
          const display = `${hour}:${m}`;
          setConfirmRemoveSlot(display);
        }}
        onToggleDayOpen={() => setConfirmDayToggle(isOpen ? "close" : "open")}
        onPrintDaySheet={handlePrintDaySheet}
        onOpenEmergencyRebooking={
          emergencyRebookingEnabled
            ? () => {
                setShowDaySettings(false);
                setShowEmergencyRebooking(true);
              }
            : undefined
        }
      />

      {showDatePicker && (
        <ModalShell
          titleId="bookings-month-title"
          onClose={() => setShowDatePicker(false)}
          widthClass="w-[min(380px,95vw)]"
          mobilePresentation="sheet"
          header={
            <div className="flex items-center justify-between px-4 py-2">
              <h2 id="bookings-month-title" className="font-display font-bold">Choose date</h2>
              <IconButton label="Close date picker" onClick={() => setShowDatePicker(false)}>
                <X size={18} aria-hidden="true" />
              </IconButton>
            </div>
          }
        >
          <MiniCalendarCard bare currentDateObj={currentDateObj} onSelectDate={handleDatePick} />
        </ModalShell>
      )}

      {showWaitlist && (
        <Suspense fallback={<LoadingSpinner />}>
          <WaitlistModal
            currentDateObj={currentDateObj}
            humans={humans}
            dogs={dogs}
            dogsByHumanId={dogsByHumanId}
            ensureDogsForHumans={ensureDogsForHumans}
            onOpenHuman={onOpenHuman}
            waitlist={waitlist}
            loading={waitlistLoading}
            error={waitlistError}
            joinWaitlist={joinWaitlist}
            leaveWaitlist={leaveWaitlist}
            onClose={() => setShowWaitlist(false)}
          />
        </Suspense>
      )}

      {showTodos && (
        <Suspense fallback={<LoadingSpinner />}>
          <TodoModal
            onClose={() => setShowTodos(false)}
            onOpenClosureVisit={onOpenClosureVisit}
          />
        </Suspense>
      )}

      {showReminders && (
        <Suspense fallback={<LoadingSpinner />}>
          <RemindersModal onClose={() => setShowReminders(false)} />
        </Suspense>
      )}

      {showBroadcast && (
        <Suspense fallback={<LoadingSpinner />}>
          <BroadcastMessageModal
            defaultDate={currentDateStr}
            onClose={() => setShowBroadcast(false)}
          />
        </Suspense>
      )}

      {emergencyRebookingEnabled && showEmergencyRebooking && (
        <Suspense fallback={<LoadingSpinner />}>
          <EmergencyRebookingModal
            defaultDateStr={currentDateStr}
            onSelectDate={(isoDate) => {
              const [y, m, d] = isoDate.split("-").map(Number);
              if (y && m && d) {
                handleDatePick(new Date(y, m - 1, d, 12, 0, 0));
              }
            }}
            onRefreshDiary={onRefresh}
            onClose={() => setShowEmergencyRebooking(false)}
          />
        </Suspense>
      )}

      {closeTimesFrom !== null && (
        <Suspense fallback={<LoadingSpinner />}>
          <CloseTimesDialog
            activeSlots={activeSlots}
            closures={dayClosures}
            bookings={dayBookings}
            initialFrom={closeTimesFrom}
            dayLabel={dayLabel}
            onSave={handleSaveClosure}
            onClose={() => setCloseTimesFrom(null)}
          />
        </Suspense>
      )}

      {/* Editing reuses the same dialog: the times are pinned to the closure
          being edited and only the reason is saved. */}
      {editingClosure && (
        <Suspense fallback={<LoadingSpinner />}>
          <CloseTimesDialog
            activeSlots={activeSlots}
            closures={dayClosures.filter((c) => c.id !== editingClosure.id)}
            bookings={dayBookings}
            initialFrom={editingClosure.from}
            initialTo={editingClosure.to}
            initialReason={editingClosure.reason}
            timesLocked
            dayLabel={dayLabel}
            submitLabel="Save reason"
            onSave={handleSaveClosureReason}
            onClose={() => setEditingClosure(null)}
          />
        </Suspense>
      )}

      {confirmRemoveSlot && (
        <ConfirmDialog
          title={`Remove the ${confirmRemoveSlot} timeslot?`}
          message="This will remove the extra slot from today's schedule."
          confirmLabel="Remove"
          variant="danger"
          onConfirm={() => {
            handleRemoveSlot();
            setConfirmRemoveSlot(null);
          }}
          onCancel={() => setConfirmRemoveSlot(null)}
        />
      )}

      {confirmDayToggle && (
        <ConfirmDialog
          title={confirmDayToggle === "close" ? "Close this day?" : "Open this day?"}
          message={
            confirmDayToggle === "close"
              ? bookingsNeedingRearrangement.length > 0
                ? "This will mark the day as closed. Linked to-do items will be created for the visits that need rearranging."
                : "This will mark the day as closed. No bookings to rearrange."
              : "This will open the day for appointments."
          }
          confirmLabel={
            dayTogglePending
              ? confirmDayToggle === "close"
                ? "Closing…"
                : "Opening…"
              : confirmDayToggle === "close"
                ? "Yes, close it"
                : "Yes, open it"
          }
          pending={dayTogglePending}
          variant={confirmDayToggle === "close" ? "danger" : "primary"}
          onConfirm={() => handleConfirmDayToggle(confirmDayToggle)}
          onCancel={() => setConfirmDayToggle(null)}
        />
      )}
    </div>
  );
}
