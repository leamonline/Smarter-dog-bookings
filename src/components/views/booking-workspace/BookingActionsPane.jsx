// ============================================================
// src/components/views/booking-workspace/BookingActionsPane.jsx
//
// The Booking pane's two staff actions. Composes the entry choice, the dog +
// service picker and the diary, and owns the responsive shape:
//
//   • wide  — everything stacked in one scrolling column, sticky action footer
//   • narrow — a staged flow (dogs → times → review) so an iPhone isn't asked
//              to render a compressed desktop pane
//
// OFFER writes nothing and sends nothing: the composed message is inserted
// into the existing composer, which keeps ownership of the WhatsApp 24-hour
// window and template rules.
//
// BOOK also writes nothing here. Staff choose dogs, services and one drop-off
// time, and the pane hands those to the shared New booking drawer, which owns
// the real write (capacity gates, deposits, confirmation choice, overrides).
// See docs/booking-pane-actions-spec.md.
// ============================================================

import { useCallback, useEffect, useMemo, useRef } from "react";
import { CalendarPlus, ChevronRight, Clock3, CornerUpLeft } from "lucide-react";

import { CareList } from "../../StaffCare.jsx";
import { useStaffDogCare } from "../../../supabase/hooks/useStaffDogCare";
import { useMediaQuery } from "../../../hooks/useMediaQuery";
import { BookingPane } from "./BookingPane.jsx";
import { DogServicePicker } from "./DogServicePicker.jsx";
import { MAX_OFFER_SLOTS } from "./bookingComposerModel.js";
import { Button, Card, SectionLabel } from "../../ui/index.js";
import { AppointmentSummary, AppointmentSummaryLine } from "../inbox/appointment/AppointmentSummary.jsx";
import { appointmentEntryLayout } from "../inbox/appointment/appointmentEntry";
import { nextAppointment } from "../inbox/appointment/appointmentDate";
import { londonDateStr } from "../../../engine/londonTime";
import { useBookingComposer } from "./useBookingComposer.js";

// Below the inbox's `md` breakpoint the pane is full-screen, so the flow is
// staged rather than scrolled. Width-based, never user-agent based.
const NARROW_QUERY = "(max-width: 767px)";

const PRIMARY_BTN =
  "inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-brand-ink px-4 text-sm font-bold text-white transition-colors hover:bg-brand-purple-light disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-ink focus-visible:ring-offset-2";
const GHOST_BTN =
  "inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full px-3 text-sm font-bold text-brand-ink transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-ink focus-visible:ring-offset-2";
// The panel header already says when the customer seems to want an
// appointment (BookingCustomerPane, fed from the same signal). Nothing here
// repeats it.
function formatChoice(choice) {
  const [year, month, day] = String(choice.dateStr).split("-").map(Number);
  const date = new Date(year, month - 1, day).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
  return `${date} at ${choice.slot}`;
}

function replyActionLabel(count) {
  if (!count) return "Add times to reply";
  return `Add ${count} ${count === 1 ? "time" : "times"} to reply`;
}

const ENTRY_ROWS = {
  offer: {
    title: "Available appointments",
    detail: "Find suitable times to suggest to customer.",
    Icon: Clock3,
  },
  book: {
    title: "Book appointments",
    detail: "Pick dogs, book a time and send a confirmation.",
    Icon: CalendarPlus,
  },
};

function EntryRow({ action, onChoose }) {
  const { title, detail, Icon } = ENTRY_ROWS[action];
  return (
    <li className="border-b border-slate-200 last:border-b-0">
      <button
        type="button"
        onClick={() => onChoose(action)}
        className="flex min-h-16 w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-ink"
      >
        <span aria-hidden="true" className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-brand-ink">
          <Icon size={18} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-bold text-brand-ink">{title}</span>
          <span className="block text-xs text-ink-muted">{detail}</span>
        </span>
        <ChevronRight aria-hidden="true" size={18} className="shrink-0 text-ink-muted" />
      </button>
    </li>
  );
}

// The Appointment tab before a flow starts: the next appointment, then the
// ways to make another. Which actions show, and which one is primary, is
// appointmentEntryLayout's call.
function AppointmentHome({ visit, care, todayStr, dogSizeById, onViewBooking, onReschedule, onChoose, canBook }) {
  const layout = appointmentEntryLayout({ hasUpcoming: visit.length > 0, canBook });
  return (
    <div className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain px-4 py-4">
      {visit.length > 0 ? (
        <AppointmentSummary
          visit={visit}
          todayStr={todayStr}
          dogSizeById={dogSizeById}
          onView={onViewBooking}
          onReschedule={onReschedule}
        />
      ) : (
        <p className="text-sm font-semibold text-ink-muted">No upcoming appointment</p>
      )}
      {visit.map(item => (
        <CareList key={item.id} care={care} dogId={item.dogId} bookingId={item.id} name={item.dogName} />
      ))}
      {layout.primaryOffer ? (
        <Button variant="primary" className="w-full" onClick={() => onChoose("offer")}>
          Available appointments
        </Button>
      ) : null}
      {layout.rows.length > 0 ? (
        <section aria-labelledby={layout.rowsLabel ? "inbox-another-appointment" : undefined}>
          {layout.rowsLabel ? (
            <SectionLabel as="h3" id="inbox-another-appointment" className="mb-2">
              {layout.rowsLabel}
            </SectionLabel>
          ) : null}
          <Card padding="none" className="overflow-hidden">
            <ul className="m-0 list-none p-0">
              {layout.rows.map((action) => (
                <EntryRow key={action} action={action} onChoose={onChoose} />
              ))}
            </ul>
          </Card>
        </section>
      ) : null}
    </div>
  );
}

export function BookingActionsPane({
  conversationId,
  customerName,
  dogs,
  lastServiceByDogId,
  dates,
  currentDateStr,
  daySettings,
  bookingsByDate,
  dailyDogCap,
  onPickDate,
  onInsertIntoReply,
  upcomingBookings = [],
  onViewBooking,
  onReschedule,
  requestedDates = [],
  onBookFromInbox,
  todayStr = londonDateStr(),
  dogSizeById = {},
  // Bumped by the caller when a booking started here is saved. Clears the
  // half-made selection so the pane is ready for the next request.
  bookedSignal = 0,
}) {
  const narrow = useMediaQuery(NARROW_QUERY);
  const headingRef = useRef(null);
  const composer = useBookingComposer({ conversationId, dogs, lastServiceByDogId });
  const { actions, mode, stage, selectedDogs, slotChoices } = composer;
  const booking = mode === "book";

  const lastBookedSignal = useRef(bookedSignal);
  useEffect(() => {
    if (lastBookedSignal.current === bookedSignal) return;
    lastBookedSignal.current = bookedSignal;
    actions.cancel();
  }, [actions, bookedSignal]);

  const handleInsert = useCallback(() => {
    const text = composer.offerText(customerName);
    if (!text) return;
    onInsertIntoReply(text);
    actions.cancel();
  }, [actions, composer, customerName, onInsertIntoReply]);

  // Hand the choices to New booking, which owns the real write (capacity,
  // deposits, confirmation). Nothing is booked from this pane. Selections are
  // kept so closing New booking without booking returns staff to them.
  const handleContinueToBooking = useCallback(() => {
    if (!composer.bookingHandoff || !onBookFromInbox) return;
    onBookFromInbox(composer.bookingHandoff);
  }, [composer.bookingHandoff, onBookFromInbox]);

  const selectionSummary = useMemo(() => {
    if (selectedDogs.length === 0) return "No dogs chosen yet";
    const names = selectedDogs.map((dog) => dog.name).join(", ");
    if (booking) {
      const choice = slotChoices[0];
      return choice
        ? `${names} · ${formatChoice(choice)}`
        : `${names} · no time chosen`;
    }
    const times = slotChoices.length;
    return `${names} · ${times} of ${MAX_OFFER_SLOTS} times chosen`;
  }, [booking, selectedDogs, slotChoices]);

  const diaryDogs = selectedDogs.map((dog) => ({
    ...dog,
    service: composer.servicesByDogId[dog.id] || null,
  }));
  const offerDisabledReason = selectedDogs.length === 0
    ? booking
      ? "Choose at least one dog before choosing a time."
      : "Choose at least one dog before adding times."
    : slotChoices.length === 0
      ? booking
        ? "Choose the drop-off time to book."
        : "Choose at least one time to include in your reply."
      : null;

  const visit = nextAppointment(upcomingBookings);
  const care = useStaffDogCare(mode ? selectedDogs.map(dog => dog.id) : visit.map(item => item.dogId));
  const home = !mode ? (
    <AppointmentHome
      care={care}
      visit={visit}
      todayStr={todayStr}
      dogSizeById={dogSizeById}
      onViewBooking={onViewBooking}
      onReschedule={onReschedule}
      onChoose={actions.setMode}
      canBook={Boolean(onBookFromInbox)}
    />
  ) : null;

  // Narrow layouts show one stage at a time; wide shows the lot in one scroller.
  const showDogs = !narrow || stage === "dogs";
  const showSlots = !narrow || stage === "slots";

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {mode && visit.length > 0 ? (
        <AppointmentSummaryLine
          visit={visit}
          todayStr={todayStr}
          className="shrink-0 border-b border-slate-200 px-3 py-2"
        />
      ) : null}
      {home}
      {mode ? (
      <>
      {/* One compact line on narrow — the shell already shows a "Booking"
          header above this, so a second stacked two-line header would cost
          scarce phone height for no new information. */}
      <div className="flex shrink-0 items-baseline gap-2 border-b border-slate-200 px-3 py-1.5 sm:block sm:py-2">
        <h2 ref={headingRef} tabIndex={-1} className="shrink-0 text-sm font-extrabold text-brand-ink">
          {narrow && stage === "slots" ? (booking ? "Choose a time" : "Choose times") : "Choose dogs"}
        </h2>
        <p className="min-w-0 truncate text-micro text-slate-500 sm:mt-0.5">{customerName}</p>
      </div>

      {/* The only scrolling region. */}
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        {selectedDogs.map(dog => (
          <CareList key={dog.id} care={care} dogId={dog.id} name={dog.name} />
        ))}
        {showDogs ? (
          <DogServicePicker
            dogs={dogs}
            selectedDogIds={composer.selectedDogIds}
            servicesByDogId={composer.servicesByDogId}
            lastServiceByDogId={lastServiceByDogId}
            onToggleDog={actions.toggleDog}
            onSetService={actions.setService}
          />
        ) : null}

        {showSlots ? (
          <BookingPane
            dogs={diaryDogs}
            emptyStateTitle="Choose a dog to see availability"
            emptyStateBody="Bookings checks capacity against each dog's recorded size."
            offerActionLabel={booking ? "Book this time" : "Offer this time"}
            {...(booking
              ? {
                diaryTitle: "Choose a drop-off time",
                diaryHint: "Choose one time to book.",
                // New booking puts every dog in the one slot handed over.
                sameSlotOnly: true,
              }
              : {})}
            requestedDates={requestedDates}
            dates={dates}
            currentDateStr={currentDateStr}
            daySettings={daySettings}
            bookingsByDate={bookingsByDate}
            dailyDogCap={dailyDogCap}
            choices={slotChoices}
            onToggleChoice={actions.toggleSlot}
            onPickDate={onPickDate}
            atLimit={composer.atSlotLimit}
          />
        ) : null}
      </div>

      <div className="shrink-0 border-t border-slate-200 bg-white px-3 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-[0_-5px_20px_rgba(31,31,31,0.08)]">
        <p
          role="status"
          aria-live="polite"
          className={`mb-2 truncate text-xs ${
            selectedDogs.length > 0 ? "font-bold text-brand-ink" : "font-semibold text-slate-500"
          }`}
        >
          {selectionSummary}
        </p>
        <div className="flex items-center gap-2">
          <button type="button" onClick={actions.cancel} className={GHOST_BTN}>
            Cancel
          </button>
          {narrow && stage === "slots" ? (
            <button
              type="button"
              onClick={() => actions.goToStage("dogs")}
              className={GHOST_BTN}
            >
              Back
            </button>
          ) : null}
          {narrow && stage === "dogs" ? (
            <button
              type="button"
              disabled={selectedDogs.length === 0}
              onClick={() => actions.goToStage("slots")}
              className={PRIMARY_BTN}
            >
              {booking ? "Choose a time" : "Choose times"}
            </button>
          ) : (
            <button
              type="button"
              disabled={booking ? !composer.bookingHandoff : !composer.canSubmitOffer}
              onClick={booking ? handleContinueToBooking : handleInsert}
              aria-describedby={offerDisabledReason ? "offer-disabled-reason" : undefined}
              className={PRIMARY_BTN}
            >
              {booking ? (
                <CalendarPlus aria-hidden="true" size={15} />
              ) : (
                <CornerUpLeft aria-hidden="true" size={15} />
              )}
              {booking ? "Continue to booking" : replyActionLabel(slotChoices.length)}
            </button>
          )}
        </div>
        {!(narrow && stage === "dogs") && offerDisabledReason ? (
          <p id="offer-disabled-reason" className="mt-2 text-xs font-semibold text-ink-muted">
            {offerDisabledReason}
          </p>
        ) : null}
        {!(narrow && stage === "dogs") && !offerDisabledReason ? (
          <p className="mt-2 text-xs font-semibold text-ink-muted">
            {booking
              ? "Opens New booking to check and confirm. Nothing is booked until you press Book there."
              : "Adds the times to your reply. It does not send the message or confirm a booking."}
          </p>
        ) : null}
      </div>
      </>
      ) : null}
    </div>
  );
}
