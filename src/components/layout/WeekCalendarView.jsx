import { useState, useMemo, useEffect, useRef, lazy, Suspense } from "react";
import { ChevronLeft, ChevronRight, CalendarDays } from "lucide-react";
import { buildSlotGrid } from "../../engine/slotGrid";
import { excludeCancelled } from "../../engine/occupancy";
import { LoadingSpinner } from "../ui/LoadingSpinner.jsx";
import { PullToRefresh } from "../shared/PullToRefresh.jsx";
import { CalendarTabs } from "./CalendarTabs.jsx";
import { ConfirmDialog } from "../shared/ConfirmDialog.jsx";
import { useTodos } from "../../supabase/hooks/useTodos";
import { useWaitlist } from "../../supabase/hooks/useWaitlist";
import { useTomorrowReminders } from "../../supabase/hooks/useTomorrowReminders";
import { useDeliveryFailures } from "../../supabase/hooks/useDeliveryFailures";
import { useToast } from "../../contexts/ToastContext.jsx";
import { useSalon } from "../../contexts/SalonContext";
import { FloatingDecor } from "../decor/index.jsx";
import { BOOKING_STATUS } from "../../constants/index";

import { DashboardShell } from "../dashboard/DashboardShell.jsx";
import { LeftSidebar } from "../dashboard/LeftSidebar.jsx";
import { BookingMainPanel } from "../dashboard/BookingMainPanel.jsx";
import { RightWorkflowSidebar } from "../dashboard/RightWorkflowSidebar.jsx";
import { DaySettingsDrawer } from "../dashboard/DaySettingsDrawer.jsx";
import { OverviewDrawer } from "../dashboard/OverviewDrawer.jsx";
import { MiniCalendarCard } from "../dashboard/MiniCalendarCard.jsx";
import { DeliveryFailuresCard } from "../dashboard/DeliveryFailuresCard.jsx";

const DatePickerModal = lazy(() =>
  import("../modals/DatePickerModal.jsx").then((module) => ({
    default: module.DatePickerModal,
  })),
);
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
  const [showTodos, setShowTodos] = useState(false);
  const [showDaySettings, setShowDaySettings] = useState(false);
  const [showOverview, setShowOverview] = useState(false);
  // Mobile week strip can expand into a full month grid (reuses the desktop
  // MiniCalendarCard). Picking a day collapses it back to the week view.
  const [monthExpanded, setMonthExpanded] = useState(false);
  const [showReminders, setShowReminders] = useState(false);
  const [showBroadcast, setShowBroadcast] = useState(false);
  // Partial-day closures. `closeTimesFrom` is the start slot the authoring
  // dialog opens on (null = shut); `editingClosure` reuses the same dialog to
  // change just the reason on an existing card.
  const [closeTimesFrom, setCloseTimesFrom] = useState(null);
  const [editingClosure, setEditingClosure] = useState(null);

  // Listen for the AppToolbar's "Overview" trigger — keeps the
  // toolbar decoupled from dashboard state.
  useEffect(() => {
    const handler = () => setShowOverview(true);
    window.addEventListener("smarterdog:open-overview", handler);
    return () => window.removeEventListener("smarterdog:open-overview", handler);
  }, []);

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
    // Fills the workspace the shell hands it (the track is a flex column on
    // this route) and carries its own scrolling. Below `lg` that scroll is
    // the whole page — week strip, schedule and the capacity block beneath
    // it. From `lg` up DashboardShell fills this box exactly and each of its
    // columns scrolls instead, so there is nothing left here to move.
    <div className="relative flex-1 min-h-0 flex flex-col overflow-y-auto">
      <FloatingDecor />

      {/* Compact week pills on tablet/mobile — desktop uses the
          left-sidebar WeekOverviewCard. The week strip runs full width; the
          arrows either side of it page the strip by a whole week (±7 days,
          same weekday) — the ±1-day arrows live in the AppContextRow header. */}
      <div className="lg:hidden mb-3 shrink-0">
        {monthExpanded ? (
          /* Expanded month grid in its own card. Tapping a day collapses back
             to the week; a slim footer button does the same explicitly. */
          <div className="bg-white rounded-card border border-gray-100 shadow-card-resting overflow-hidden">
            <MiniCalendarCard
              bare
              currentDateObj={currentDateObj}
              onSelectDate={(d) => {
                handleDatePick(d);
                setMonthExpanded(false);
              }}
            />
            <button
              type="button"
              onClick={() => setMonthExpanded(false)}
              className="w-full flex items-center justify-center gap-1.5 min-h-11 py-2 border-t border-slate-100 border-x-0 border-b-0 bg-transparent cursor-pointer text-caption font-bold uppercase tracking-tight text-brand-ink/70 hover:text-brand-ink hover:bg-slate-50 transition-colors font-[inherit]"
            >
              <ChevronLeft size={14} strokeWidth={2.5} aria-hidden="true" />
              Back to week
            </button>
          </div>
        ) : (
          /* Reserve the full card width for the seven days. A week jump
             keeps the selected weekday, independently of the day arrows. */
          <div className="bg-white rounded-card border border-gray-100 shadow-card-resting">
            <div className="grid grid-cols-3 items-center border-b border-slate-100 text-caption font-semibold text-brand-ink">
              <button
                type="button"
                onClick={goToPrevWeek}
                aria-label="Previous week"
                className="flex min-h-11 items-center justify-center gap-1 rounded-control hover:bg-slate-50"
              >
                <ChevronLeft size={16} aria-hidden="true" />
                <span className="min-[400px]:hidden">Prev week</span>
                <span className="hidden min-[400px]:inline">Previous week</span>
              </button>
              <button
                type="button"
                onClick={() => setMonthExpanded(true)}
                aria-label="Month view"
                className="flex min-h-11 items-center justify-center gap-1.5 rounded-control text-brand-cyan hover:bg-sd-sky-tint"
              >
                <CalendarDays size={16} aria-hidden="true" />
                Month
              </button>
              <button
                type="button"
                onClick={goToNextWeek}
                aria-label="Next week"
                className="flex min-h-11 items-center justify-center gap-1 rounded-control hover:bg-slate-50"
              >
                Next week
                <ChevronRight size={16} aria-hidden="true" />
              </button>
            </div>
            <div>
              <CalendarTabs
                bare
                dates={dates}
                selectedDay={selectedDay}
                onSelectDay={(i) => setSelectedDay(i)}
                bookingsByDate={bookingsByDate}
                dayOpenState={dayOpenState}
                calendarMode="day"
              />
            </div>
          </div>
        )}
      </div>

      {/* Delivery failures must never be missed — surface them above the
          schedule on mobile/tablet/iPad-landscape whenever there are any. The rest of the
          workflow (reminders / waitlist / tasks) now lives as badges on the
          day's controls bar. Desktop (xl+) keeps the full RightWorkflowSidebar. */}
      {failures?.count > 0 && (
        <div className="xl:hidden mb-3">
          <DeliveryFailuresCard data={failures} onSelectFailure={handleSelectFailure} />
        </div>
      )}

      <PullToRefresh onRefresh={onRefresh} className="lg:flex-1 lg:min-h-0 lg:flex lg:flex-col">
        <DashboardShell
          left={
            <LeftSidebar
              dates={dates}
              selectedDay={selectedDay}
              onSelectDay={setSelectedDay}
              currentDateObj={currentDateObj}
              bookingsByDate={bookingsByDate}
              dayOpenState={dayOpenState}
              daySettings={daySettings}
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
              onNavigateDay={(delta) => {
                const target = new Date(currentDateObj);
                target.setDate(target.getDate() + delta);
                handleDatePick(target);
              }}
              onOpenCalendar={() => setShowDatePicker(true)}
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
              onCloseDay={() => setConfirmDayToggle("close")}
              onOpenDay={() => setConfirmDayToggle("open")}
              onOpenDaySettings={() => setShowDaySettings(true)}
              onOpenOverview={() => setShowOverview(true)}
              searchQuery={searchQuery}
            />
          }
          right={
            // Desktop (xl+) only: the full stacked workflow sidebar. Below
            // xl the workflow signals live as badges on the day's controls
            // bar (reminders / waitlist / tasks), so this column is empty.
            <div className="hidden xl:block">
              <RightWorkflowSidebar
                onOpenWaitlist={() => setShowWaitlist(true)}
                onOpenTodos={() => setShowTodos(true)}
                onOpenReminders={() => setShowReminders(true)}
                onSelectFailure={handleSelectFailure}
              />
            </div>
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
      />

      {showDatePicker && (
        <Suspense fallback={<LoadingSpinner />}>
          <DatePickerModal
            currentDate={currentDateObj}
            dayOpenState={dayOpenState}
            onSelectDate={handleDatePick}
            onClose={() => setShowDatePicker(false)}
          />
        </Suspense>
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
