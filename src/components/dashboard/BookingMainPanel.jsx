import { useEffect, useRef, useState } from "react";
import { currentSlotIndex } from "../../engine/utilisation";
import { EmptyDayPanel } from "./EmptyDayPanel.jsx";
import { BookingGridControls } from "./BookingGridControls.jsx";
import { SlotGrid } from "../booking/SlotGrid.jsx";
import { ClosedDayView } from "../layout/ClosedDayView.jsx";
import { ErrorBanner } from "../ui/ErrorBanner.jsx";

export function BookingMainPanel({
  currentDateObj,
  currentDateStr,
  bookings,
  bookingsLoading,
  bookingsError,
  onRetry,
  isOpen,
  activeSlots,
  overrides,
  immediateSlots,
  draftPick,
  onOpenNewBooking,
  requestNewBooking,
  onOpenOverview,
  onMoveBooking,
  onOverride,
  onToggleImmediate,
  onOpenWaitlist,
  onCloseDay,
  onOpenDay,
  onOpenDaySettings,
  reminderCount = 0,
  waitlistCount = 0,
  todoCount = 0,
  onOpenReminders,
  onOpenTodos,
  onMessageDay,
  onOpenEmergencyRebooking,
  searchQuery,
  closures = [],
  onReopenClosure,
  onEditClosureReason,
  onCloseFromSlot,
}) {
  // Share one clock and one target between the jump control and the grid,
  // including when a closure stands in for the current slot.
  const nowRowRef = useRef(null);
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const refresh = () => setNow(new Date());
    const timer = setInterval(refresh, 30_000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  const nowIdx = isOpen && currentDateObj.toDateString() === now.toDateString()
    ? currentSlotIndex(activeSlots, now)
    : -1;
  const hasBookings = (bookings || []).length > 0;
  // Only surface the inline error when this day's grid would otherwise
  // look empty. If bookings did load for the day, suppress the inline
  // banner — the global page-level banner is already covering the
  // upstream issue and we don't want to double up.
  const showError = isOpen && !hasBookings && !bookingsLoading && bookingsError;
  const showEmpty = isOpen && !hasBookings && !bookingsLoading && !bookingsError;

  return (
    <section
      className="flex flex-col gap-3 min-w-0 lg:flex-1 lg:min-h-0 lg:h-full"
      aria-label="Booking schedule"
    >
      {/* Controls row renders on closed days too — staff still need the
          status pill and Day settings (to reopen) without leaving the day. */}
      <BookingGridControls
        bookingCount={(bookings || []).length}
        isOpen={isOpen}
        onOpenDaySettings={onOpenDaySettings}
        onOpenOverview={onOpenOverview}
        onJumpToNow={nowIdx >= 0 && (hasBookings || !bookingsLoading)
          ? () => nowRowRef.current?.scrollIntoView({ block: "center" })
          : undefined}
        reminderCount={reminderCount}
        waitlistCount={waitlistCount}
        todoCount={todoCount}
        onOpenReminders={onOpenReminders}
        onOpenWaitlist={onOpenWaitlist}
        onOpenTodos={onOpenTodos}
        onMessageDay={onMessageDay}
        onOpenEmergencyRebooking={onOpenEmergencyRebooking}
      />

      {isOpen ? (
        <>
          {showError && (
            <ErrorBanner
              title="Couldn't load the day's bookings"
              message={typeof bookingsError === "string" ? bookingsError : "Check your connection and try again."}
              retry={onRetry}
              retryLabel="Reload appointments"
            />
          )}

          {showEmpty && (
            <EmptyDayPanel
              currentDateObj={currentDateObj}
              onAddBooking={() => onOpenNewBooking(currentDateStr, "")}
              onOpenWaitlist={onOpenWaitlist}
              onCloseDay={onCloseDay}
            />
          )}

          {/* Booking grid card. On xl, it claims the remaining
              vertical space in the middle column and scrolls
              internally so the bottom edge lines up with the
              Revenue card on the left. */}
          <div className="bg-white rounded-card border border-gray-100 shadow-card-resting overflow-hidden lg:flex-1 lg:min-h-0 lg:flex lg:flex-col">
            <div className="lg:flex-1 lg:min-h-0 lg:overflow-y-auto">
              <SlotGrid
                nowIdx={nowIdx}
                currentRowRef={nowRowRef}
                requestNewBooking={requestNewBooking}
                bookings={bookings}
                loading={bookingsLoading && bookings.length === 0}
                activeSlots={activeSlots}
                onOpenNewBooking={onOpenNewBooking}
                draftPick={draftPick}
                onMoveBooking={onMoveBooking}
                currentDateStr={currentDateStr}
                overrides={overrides}
                onOverride={onOverride}
                immediateSlots={immediateSlots}
                onToggleImmediate={onToggleImmediate}
                searchQuery={searchQuery}
                closures={closures}
                onReopenClosure={onReopenClosure}
                onEditClosureReason={onEditClosureReason}
                onCloseFromSlot={onCloseFromSlot}
              />
            </div>
          </div>
        </>
      ) : (
        <ClosedDayView onOpen={onOpenDay} bookings={bookings} dateObj={currentDateObj} />
      )}
    </section>
  );
}
