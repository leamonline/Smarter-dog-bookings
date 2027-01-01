import { careFor, useStaffDogCare } from "../../supabase/hooks/useStaffDogCare";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { resolveBookingDisplay, getDogByIdOrName } from "../../engine/bookingRules";
import { buildSlotGrid } from "../../engine/slotGrid";
import {
  londonDateStr,
  londonWallClockToUtcMs,
  paymentState,
  buildDaySummary,
  buildTakingsByMethod,
  buildSlotOpportunities,
  buildAvailabilityView,
  selectDogsMissingSize,
} from "../../engine/today";
import {
  BOARD_ZONES,
  BOARD_ZONE_META,
  buildAttentionSummary,
  buildBoardTokens,
} from "../../engine/salonBoard";
import { buildCollectedRows, buildDayStack, selectCollected } from "../../engine/dayStack";
import { DAY_CAPACITY } from "../../engine/utilisation";
import { buildDailyBriefBoard } from "../../engine/dailyBrief";
import { bookingsNeedingRearranging, rearrangeSummary } from "../../engine/closedDay";
import { applyChatConfirmations } from "../../engine/replyConfirmation";
import { applyReminderFailures, failedReminderBookingIds } from "../../engine/reminderFailure";
import { useLiveFailuresByBooking } from "../../supabase/hooks/useDeliveryFailures";
import { BOOKING_STATUS } from "../../constants/index";
import { STATUS_TONES } from "../../constants/statusPalette";
import { useToast } from "../../contexts/ToastContext.jsx";
import { useOnTheWaySignals } from "../../hooks/useOnTheWaySignals.ts";
import { useReplyConfirmations } from "../../hooks/useReplyConfirmations.ts";
import { PullToRefresh } from "../shared/PullToRefresh.jsx";
import { ConfirmDialog } from "../modals/ConfirmDialog.jsx";
import { dayOverview } from "./today/dayOverview";
import { ClosingChecklist } from "./today/ClosingChecklist.jsx";
import { NeedsAttentionSummary } from "./today/NeedsAttentionSummary.jsx";
import { TodayHeader } from "./today/TodayHeader.jsx";
import { MiniInvoiceModal } from "./today/MiniInvoiceModal.jsx";
import { AwaitingDepositsCard } from "./today/AwaitingDepositsCard.jsx";
import { AvailabilityModal } from "./today/AvailabilityModal.jsx";
import { TodayEmptyState } from "./today/TodayEmptyState.jsx";
import { addDaysStr } from "../../hooks/useUnpaidFortnight";
import { MissingSizeNotice } from "./today/MissingSizeNotice.jsx";
import { useBookingActions } from "./today/useBookingActions.ts";
import { EndOfDayFacts } from "./today/EndOfDayFacts.jsx";
import { DayStack } from "./today/stack/DayStack.jsx";
import { CollectedSummary } from "./today/stack/CollectedSummary.jsx";
import { SquareTerminalContext } from "./today/stack/terminalContext.js";
import { useSquareTerminal } from "../../supabase/hooks/useSquareTerminal";
import { UnknownStatusRecovery } from "./today/UnknownStatusRecovery.jsx";
import { WaitlistStrip } from "./today/WaitlistStrip.jsx";
import { requestDiaryWaitlist } from "../../hooks/waitlistIntents";

// Mirrors the stack: a few collapsed card ghosts, time on the left.
function StackSkeleton() {
  return (
    <div
      aria-label="Loading today's bookings"
      className="flex flex-col gap-2 motion-safe:animate-pulse"
    >
      {[0, 1, 2].map((index) => (
        <div key={index} className="flex min-h-14 items-center gap-3 rounded-tile bg-slate-200/50 px-3">
          <div className="h-3.5 w-12 rounded bg-slate-200/90" />
          <div className="h-3 w-28 rounded bg-slate-200/80" />
          <div className="ml-auto h-2.5 w-16 rounded bg-slate-200/60" />
        </div>
      ))}
    </div>
  );
}

function zoneEntries(tokens) {
  return ["due", "withUs", "ready", "home"].flatMap((zone) =>
    tokens[zone].map((token) => [String(token.booking.id), {
      zone,
      dogName: token.booking.dogName || "Booking",
    }]),
  );
}

export function TodayView({
  selectedDateObj,
  selectedDateStr,
  onOpenDatePicker,
  /** Moves the shared date selection; receives a Date (local noon). */
  onSelectDate,
  onOpenDog,
  onOpenHuman,
  bookingsByDate,
  bookingsLoading,
  bookingsError,
  dogs,
  humans,
  daySettings,
  dayOpenState,
  isOnline,
  onUpdateBooking,
  onOpenBooking,
  onNewBooking,
  onOpenClosureVisit,
  onSendCollection,
  toggleImmediateSlot,
  onRefresh,
  configPricing,
}) {
  const navigate = useNavigate();
  const toast = useToast();

  // Re-tick every minute so "15 min late" / "waiting 25 min" stay live, and so
  // priority gravity re-ranks on a real clock rather than on every render.
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);

  const [showAvailability, setShowAvailability] = useState(false);
  // Which attention reason is highlighted, or null. Per-reason rather than a
  // single union toggle: "highlight the 2 late dogs" beats "highlight all 11".
  const [attentionReason, setAttentionReason] = useState(null);
  // The dog a pressed attention segment asked the stack to bring forward.
  const [stackFocus, setStackFocus] = useState(null);
  // A colleague's status change on another till, spoken for screen readers.
  // The stack keeps its own open-row state inside DayStack.
  const [boardAnnouncement, setBoardAnnouncement] = useState("");
  const previousZonesRef = useRef(null);

  const realTodayStr = londonDateStr(now);
  const dateStr = selectedDateStr || realTodayStr;
  const dateObj = selectedDateObj || now;
  const isToday = dateStr === realTodayStr;
  const selectedSettings = daySettings?.[dateStr] || {};
  const selectedBookings = useMemo(
    () => bookingsByDate?.[dateStr] || [],
    [bookingsByDate, dateStr],
  );
  const activeSlots = useMemo(
    () => buildSlotGrid(selectedSettings.extraSlots || []),
    [selectedSettings.extraSlots],
  );
  const immediateSet = useMemo(
    () => new Set(selectedSettings.immediateSlots || []),
    [selectedSettings.immediateSlots],
  );
  const isDayOpen = dayOpenState?.[dateStr] !== false;

  // Non-today availability must not inherit the real clock's elapsed slots.
  const availabilityNow = useMemo(
    () => dateStr === realTodayStr
      ? now
      : new Date(londonWallClockToUtcMs(dateStr, "00:00")),
    [dateStr, now, realTodayStr],
  );

  // ---- Display + welfare + payment resolvers ----
  const resolve = useCallback((booking) => resolveBookingDisplay(booking, dogs, humans), [dogs, humans]);
  const care = useStaffDogCare(selectedBookings.map(booking => booking._dogId));
  const getWelfare = useCallback((booking) => {
    const dog = getDogByIdOrName(dogs, booking._dogId || booking.dogName);
    const privateNotes = careFor(care.rows, booking._dogId, booking.id);
    return {
      alerts: [...(dog?.alerts || []), ...privateNotes.filter(row => row.kind === "welfare").map(row => row.body),
        ...(care.failed ? ["Couldn’t check private welfare alerts"] : [])],
      pregnant: !!dog?.isPregnant,
      notes: booking.notes || "",
      groomNotes: dog?.groomNotes || "",
      careNotes: privateNotes.filter(row => row.kind === "grooming"),
    };
  }, [dogs, care.rows, care.failed]);
  const paymentOf = useCallback((booking) => {
    const dog = getDogByIdOrName(dogs, booking._dogId || booking.dogName);
    return paymentState(booking, dog?.customPrice ?? null, configPricing);
  }, [dogs, configPricing]);
  const amountDueFor = useCallback((booking) => paymentOf(booking).amountDue ?? null, [paymentOf]);

  // ---- Engine selectors ----
  const summary = useMemo(
    () => buildDaySummary(selectedBookings, dogs, configPricing),
    [selectedBookings, dogs, configPricing],
  );
  const takings = useMemo(
    () => buildTakingsByMethod(selectedBookings, dogs, configPricing),
    [selectedBookings, dogs, configPricing],
  );
  // Every dog that has gone home, settled or not.
  //
  // Built from the COLLECTED bookings rather than the day's, because `takings`
  // above counts every non-cancelled Paid-in-Full booking — including dogs that
  // paid in advance and are still in the salon. Feeding that to a panel headed
  // "Collected today" listed dogs that had not been collected, and would now
  // put a total above a list that does not add up to it. Two questions, two
  // selections: what is in the drawer, and who has left.
  const collected = useMemo(
    () => selectCollected(selectedBookings, dateStr, now),
    [selectedBookings, dateStr, now],
  );
  const collectedTakings = useMemo(
    () => buildTakingsByMethod(collected, dogs, configPricing),
    [collected, dogs, configPricing],
  );
  const collectedRows = useMemo(
    // The ledger has the paid amounts. For unsettled rows, use the same
    // deposit, custom price and unknown-payment handling as the card.
    () => buildCollectedRows(collected, collectedTakings).map((row) => (
      row.settled ? row : { ...row, amount: paymentOf(row.booking).amountDue }
    )),
    [collected, collectedTakings, paymentOf],
  );
  // Two folds into the built board, applied once so that the token's tier,
  // the card's colour and the attention count all change together:
  //
  //   1. A reminder that never reached the owner counts as unconfirmed — the
  //      owner has not been told, so it needs chasing like an unanswered one.
  //   2. Owners who answered by typing rather than tapping Confirm never stamp
  //      reminder_confirmed_at; their reply clears the flag. Replies are read
  //      only after a reminder that was sent, so a reminder that only ever
  //      failed stays unconfirmed until a resend succeeds or Confirm is tapped.
  const replyConfirmations = useReplyConfirmations(selectedBookings);
  const liveFailures = useLiveFailuresByBooking();
  const failedReminders = useMemo(() => failedReminderBookingIds(liveFailures), [liveFailures]);
  const board = useMemo(() => {
    const built = buildDailyBriefBoard(selectedBookings, dateStr, now);
    const fold = (entries) => applyChatConfirmations(
      applyReminderFailures(entries, failedReminders),
      replyConfirmations,
    );
    return {
      ...built,
      due: fold(built.due),
      withUs: fold(built.withUs),
      ready: fold(built.ready),
      home: fold(built.home),
    };
  }, [dateStr, now, selectedBookings, replyConfirmations, failedReminders]);

  // A welfare flag lifts a mid-groom dog's prominence, so the pure ranking
  // layer is handed the ids rather than the dog records.
  const flaggedBookingIds = useMemo(() => {
    const flagged = new Set();
    for (const zone of ["due", "withUs", "ready", "home"]) {
      for (const entry of board[zone]) {
        const welfare = getWelfare(entry.booking);
        if (welfare.pregnant || welfare.alerts.length > 0) flagged.add(String(entry.booking.id));
      }
    }
    return flagged;
  }, [board, getWelfare]);

  const tokens = useMemo(
    () => buildBoardTokens({ board, now, isToday, flaggedBookingIds }),
    [board, now, isToday, flaggedBookingIds],
  );

  // ---- The stack ----
  // Built from the feed directly rather than from the zoned board: the stack is
  // strict time order, and the board's job is to rank within a zone. Breeds are
  // resolved here so the pure layer needs no dog lookup.
  const breedById = useMemo(() => {
    const map = {};
    for (const booking of selectedBookings) {
      const { breed } = resolve(booking);
      if (breed) map[String(booking.id)] = breed;
    }
    return map;
  }, [selectedBookings, resolve]);

  const stackRows = useMemo(
    () => buildDayStack({ bookings: selectedBookings, dateStr, now, breedById, includeCollected: true }),
    [selectedBookings, dateStr, now, breedById],
  );

  // The stack renders in time order but still asks the board layer what each
  // dog's legal actions are, so `tokenActions` stays the one place that knows.
  const tokensById = useMemo(() => {
    const map = new Map();
    for (const zone of BOARD_ZONES) {
      for (const token of tokens[zone] || []) map.set(String(token.booking.id), token);
    }
    // No-shows are off the board progression, but the stack keeps them visible
    // so staff can correct a mistaken mark. Their null zone is real state,
    // rather than a placeholder that could accidentally unlock board actions.
    for (const row of stackRows) {
      if (row.entry.stage === "noShow" && !map.has(row.id)) {
        map.set(row.id, { booking: row.booking, entry: row.entry, zone: null });
      }
    }
    return map;
  }, [tokens, stackRows]);

  const lastVisitFor = useCallback((booking) => {
    const dog = getDogByIdOrName(dogs, booking._dogId || booking.dogName);
    return dog?.lastGroomedDate || null;
  }, [dogs]);
  const photoPathFor = useCallback((booking) => {
    const dog = getDogByIdOrName(dogs, booking._dogId || booking.dogName);
    return dog?.photoPath || null;
  }, [dogs]);
  const attention = useMemo(() => buildAttentionSummary(tokens, isToday), [tokens, isToday]);

  const opportunities = useMemo(
    () => buildSlotOpportunities({
      bookings: selectedBookings,
      activeSlots,
      overrides: selectedSettings.overrides || {},
      immediateSlots: selectedSettings.immediateSlots || [],
      now: availabilityNow,
      todayStr: dateStr,
    }),
    [selectedBookings, activeSlots, selectedSettings.overrides, selectedSettings.immediateSlots, availabilityNow, dateStr],
  );
  const availabilityView = useMemo(
    () => buildAvailabilityView(opportunities, immediateSet),
    [opportunities, immediateSet],
  );

  // "Owner on the way" — read-only WhatsApp signal for dogs waiting to go home.
  // Read off the stack rather than the board's Ready zone, so the one list the
  // screen renders is also the one the signal is fetched for.
  const readyBookings = useMemo(
    () => stackRows
      .filter((row) => row.booking.status === BOOKING_STATUS.READY_FOR_COLLECTION)
      .map((row) => row.booking),
    [stackRows],
  );
  const onTheWaySignals = useOnTheWaySignals(readyBookings);

  const overview = useMemo(
    () => dayOverview(stackRows, attention, paymentOf, liveFailures, board.excludedBookings),
    [stackRows, attention, paymentOf, liveFailures, board.excludedBookings],
  );
  const { reasons } = overview;
  const highlightIds = useMemo(
    () => (attentionReason ? new Set(reasons[attentionReason]) : null),
    [attentionReason, reasons],
  );

  // ---- Actions (one path, shared by the menu, the sheet and drag-drop) ----
  const onMessageOwner = useCallback((booking) => {
    if (booking._ownerId) navigate(`/inbox?human=${booking._ownerId}`);
    else toast.show("Messaging isn't available for this booking", "info");
  }, [navigate, toast]);

  const actions = useBookingActions({
    dateStr,
    toast,
    onUpdateBooking,
    onSendCollection,
    onOpenBooking,
    onOpenDog,
    onOpenHuman,
    onMessageOwner,
    amountDueFor,
  });

  // Several dogs can be going home at once: name the one the message is about.
  const terminalMessage = (attempt, message) => {
    const booking = selectedBookings.find((entry) => String(entry.id) === attempt.bookingId);
    const display = booking ? resolve(booking) : null;
    return display && !display.dogMissing ? `${display.dogName}: ${message}` : message;
  };

  // The counter card Terminal: "Card £X" goes to it when it is switched on.
  // The server marks the booking paid; Realtime (or this refresh) then moves
  // the dog to Collected.
  const terminal = useSquareTerminal({
    active: isOnline !== false,
    onSettled: (attempt, message) => {
      toast.show(terminalMessage(attempt, message), attempt.phase.kind === "paid" ? "success" : "error");
      onRefresh?.();
    },
    // The dog's card may be closed by now, so say it here too.
    onNotice: (attempt, message) => {
      toast.show(terminalMessage(attempt, message), attempt.phase.kind === "notTaken" ? "info" : "error");
    },
  });

  // The chain hands back a method and the amount taken; the pricing inputs it
  // needs to record the payment are resolved here, where the dog is in scope.
  const refreshTerminal = terminal.refresh;
  const [refundToConfirm, setRefundToConfirm] = useState(null);
  const collectWithPayment = useCallback(async (booking, { method, amountTaken }) => {
    const dog = getDogByIdOrName(dogs, booking._dogId || booking.dogName);
    const saved = await actions.collectWithPayment(
      booking,
      {
        service: booking.service,
        size: booking.size,
        bookingDate: booking._bookingDate,
        addons: booking.addons,
        payment: booking.payment,
        depositAmount: booking.depositAmount,
        priceOverride: booking.priceOverride,
        customPrice: dog?.customPrice,
        configPricing,
      },
      method,
      amountTaken,
    );
    // The database refuses a second payment while the card is on the Terminal.
    // Another screen may have sent it, so look, and show the wait here too.
    if (!saved) void refreshTerminal();
    return saved;
  }, [actions, dogs, configPricing, refreshTerminal]);

  useEffect(() => {
    setAttentionReason(null);
    setStackFocus(null);
  }, [dateStr]);
  useEffect(() => {
    // A reason whose last dog was dealt with clears itself — an empty
    // highlight would dim the whole day for nothing.
    if (attentionReason && reasons[attentionReason].length === 0) {
      setAttentionReason(null);
    }
  }, [reasons, attentionReason]);

  useEffect(() => {
    if (board.excludedCount === 0 || !import.meta.env?.DEV) return;
    // eslint-disable-next-line no-console -- development-only data recovery signal
    console.warn(
      `The day stack excluded ${board.excludedCount} booking(s) with an unknown or missing status.`,
    );
  }, [board.excludedCount]);

  // A dog that changes zone because a colleague moved it must be spoken, since
  // nobody here pressed anything. Moves this session made are already covered
  // by their own toast, so they are consumed silently.
  useEffect(() => {
    const current = new Map(zoneEntries(tokens));
    const previous = previousZonesRef.current;
    previousZonesRef.current = { dateStr, zones: current };
    if (!previous || previous.dateStr !== dateStr) {
      actions.resetLocalMoves();
      return;
    }

    const byId = new Map(selectedBookings.map((booking) => [String(booking.id), booking]));
    const changes = [];
    for (const [id, next] of current) {
      const was = previous.zones.get(id);
      if (was && was.zone !== next.zone) {
        changes.push({ id, dogName: next.dogName, to: BOARD_ZONE_META[next.zone].title });
      }
    }
    for (const [id, was] of previous.zones) {
      if (current.has(id)) continue;
      if (byId.get(id)?.status === BOOKING_STATUS.CANCELLED) {
        changes.push({ id, dogName: was.dogName, to: "cancelled" });
      }
    }

    const remote = changes.filter((change) => !actions.consumeLocalMove(change.id));
    if (remote.length === 0) return;

    const message = remote.length === 1
      ? `${remote[0].dogName} moved to ${remote[0].to}.`
      : `${remote.length} dogs moved to their latest status.`;
    setBoardAnnouncement("");
    requestAnimationFrame(() => setBoardAnnouncement(message));
    toast.show(message, "info");
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reacts to arrangement changes only; `actions` is a stable bag of callbacks
  }, [dateStr, tokens, selectedBookings, toast]);

  // Day stepping. Noon, not midnight, so a clock change can never tip the
  // picked Date into the neighbouring day (same convention as the calendar).
  const goToDate = useCallback(
    (targetStr) => onSelectDate?.(new Date(`${targetStr}T12:00:00`)),
    [onSelectDate],
  );
  const goToPreviousDay = useCallback(() => goToDate(addDaysStr(dateStr, -1)), [goToDate, dateStr]);
  const goToNextDay = useCallback(() => goToDate(addDaysStr(dateStr, 1)), [goToDate, dateStr]);
  const goToToday = useCallback(() => goToDate(realTodayStr), [goToDate, realTodayStr]);
  // The diary owns the waitlist modal: move there on this date and open it.
  const manageWaitlist = useCallback((targetStr) => {
    requestDiaryWaitlist();
    goToDate(targetStr);
    navigate("/");
  }, [goToDate, navigate]);

  // Dogs in this week's diary whose RECORD has no size. Anchored to the REAL
  // today, not the browsed date, so navigating the calendar doesn't change
  // what is outstanding.
  const dogsMissingSize = useMemo(
    () => selectDogsMissingSize(bookingsByDate, dogs, realTodayStr),
    [bookingsByDate, dogs, realTodayStr],
  );

  // [one, many] — "1 late arrival", never "1 late arrivals".
  const ATTENTION_STATUS_COPY = {
    late: ["late arrival", "late arrivals"],
    booked: ["appointment", "appointments"],
    here: ["dog here", "dogs here"],
    ready: ["dog ready for collection", "dogs ready for collection"],
    next: ["next arrival", "next arrivals"],
    expected: ["arrival to resolve", "arrivals to resolve"],
    failed: ["booking with undelivered messages", "bookings with undelivered messages"],
    outstanding: ["outstanding payment", "outstanding payments"],
    waiting: ["dog waiting to be collected", "dogs waiting to be collected"],
    unpaid: ["unpaid balance", "unpaid balances"],
  };
  const highlightedCount = highlightIds?.size ?? 0;

  const dateLabel = dateObj.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  // Phones show "Wed 18 November" (and "Wed 18 Nov" below 360px) so the date
  // fits beside Availability without being cut off (N-06).
  const dateLabelShort = dateObj.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "long",
  });
  const dateLabelNarrow = dateObj.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
  const isEmptyDay = selectedBookings.length === 0
    || (tokens.due.length + tokens.withUs.length + tokens.ready.length + tokens.home.length === 0
      && board.excludedCount === 0
      && stackRows.length === 0);
  const isRefreshing = bookingsLoading && selectedBookings.length > 0;
  // Closing a day moves nothing: its live bookings stay on the stack, flagged.
  const rearrangeCount = bookingsNeedingRearranging(selectedBookings, isDayOpen).length;

  /**
   * Selecting a segment also brings the first dog it names forward in the
   * stack, as a tap on its card would (drawer still closed), and scrolls to it
   * only if it is off screen — the viewport never moves on its own, and the
   * date must stay put. This is the one deliberate exception, on a press.
   */
  const selectAttentionReason = useCallback((reason) => {
    setAttentionReason(reason);
    if (!reason) return;
    const firstId = reasons[reason]?.[0];
    if (!firstId) return;
    setStackFocus((previous) => ({ id: String(firstId), key: (previous?.key ?? 0) + 1 }));
  }, [reasons]);

  return (
    // The warm paper is painted on the scroll area itself (see
    // sectionSurfaceClass), so it runs to the same edges as the header and to
    // the bottom of the screen instead of stopping inside the gutter.
    <PullToRefresh onRefresh={() => Promise.all([onRefresh?.(), refreshTerminal()])}>
      <div data-wallet-background>
        <TodayHeader
          dateLabel={dateLabel}
          dateLabelShort={dateLabelShort}
          dateLabelNarrow={dateLabelNarrow}
          dogsBooked={summary.dogsBooked}
          capacityTotal={DAY_CAPACITY}
          isDayOpen={isDayOpen}
          isToday={isToday}
          nextOnlineSlot={availabilityView.nextOnlineSlot}
          onOpenDatePicker={onOpenDatePicker}
          onPreviousDay={onSelectDate ? goToPreviousDay : undefined}
          onNextDay={onSelectDate ? goToNextDay : undefined}
          onToday={onSelectDate ? goToToday : undefined}
          onManageAvailability={() => setShowAvailability(true)}
        />
      </div>

      <div className="today-queue mx-auto flex w-full max-w-5xl flex-col gap-3 pb-10 sm:gap-4">
        <p className="sr-only" aria-live="polite" aria-atomic="true">{boardAnnouncement}</p>

        {terminal.refunds.map(refund => (
          <section key={refund.checkoutId} role="alert" className="rounded-control bg-white p-4 text-brand-ink shadow-sm">
            <h2 className="font-bold text-brand-coral-text">
              {terminalMessage(refund, "Paid twice — check Square")}
            </h2>
            <p className="break-all">
              £{(refund.takenPence / 100).toFixed(2)} · {new Date(refund.createdAt).toLocaleString("en-GB")}
              {" · "}{refund.paymentId ? "Square payment" : "Checkout"} {refund.paymentId || refund.checkoutId}
            </p>
            <button type="button" className="min-h-11 font-bold underline"
              onClick={() => setRefundToConfirm(refund)}>Confirm existing refund</button>
          </section>
        ))}
        {refundToConfirm && (
          <ConfirmDialog
            title="Has the duplicate payment been refunded in Square?"
            body={`Check £${(refundToConfirm.takenPence / 100).toFixed(2)} · ${refundToConfirm.paymentId || refundToConfirm.checkoutId}. This records your confirmation only. It does not send money.`}
            confirmLabel="Yes, already refunded"
            onClose={() => setRefundToConfirm(null)}
            onConfirm={async () => {
              setRefundToConfirm(null);
              if (!await terminal.confirmRefund(refundToConfirm.checkoutId)) {
                toast.show("Could not record the refund confirmation. Check again.", "error");
              }
            }}
          />
        )}

        {isRefreshing ? (
          <div data-wallet-background role="status" aria-label="Refreshing bookings" className="-mt-3 h-0.5 overflow-hidden rounded-full bg-brand-ink/10">
            <span className="block h-full w-1/3 rounded-full bg-brand-ink/40 motion-safe:animate-[refresh-slide_1.2s_ease-in-out_infinite]" />
          </div>
        ) : null}

        {!bookingsError && (!bookingsLoading || selectedBookings.length > 0) ? (
          <div data-wallet-background className="-mb-2">
            <NeedsAttentionSummary
              overview={overview}
              isToday={isToday}
              activeReason={attentionReason}
              onSelectReason={selectAttentionReason}
            />
          </div>
        ) : null}

        <div data-wallet-background className="contents">
          <WaitlistStrip
            dateStr={dateStr}
            realTodayStr={realTodayStr}
            isToday={isToday}
            onOpenHuman={onOpenHuman}
            onGoToDate={onSelectDate ? goToDate : undefined}
            onManage={onSelectDate ? manageWaitlist : undefined}
          />
        </div>

        {attentionReason ? (
          <p data-wallet-background role="status" className="-mb-2 px-1 text-xs font-semibold text-brand-ink">
            Highlighting {highlightedCount}{" "}
            {ATTENTION_STATUS_COPY[attentionReason][highlightedCount === 1 ? 0 : 1]}.
          </p>
        ) : null}

        {bookingsError && (
          <div data-wallet-background className="flex items-center justify-between gap-3 rounded-tile border border-brand-coral/30 bg-brand-coral/[0.06] px-4 py-3 text-body text-brand-coral-dark">
            <span>Couldn&apos;t load bookings for this date.</span>
            {onRefresh && <button type="button" onClick={onRefresh} className="min-h-11 font-bold underline">Retry</button>}
          </div>
        )}

        {bookingsLoading && selectedBookings.length === 0 ? (
          <StackSkeleton />
        ) : bookingsError && selectedBookings.length === 0 ? null : isEmptyDay ? (
          <TodayEmptyState
            onOpenClosureVisit={onOpenClosureVisit}
            dateStr={dateStr}
            isToday={isToday}
            isDayOpen={isDayOpen}
            hasFreeSlots={availabilityView.rows.length > 0}
            isOnline={isOnline}
            onGoToDate={onSelectDate ? goToDate : undefined}
            onManageAvailability={() => setShowAvailability(true)}
          />
        ) : (
          <>
            <div data-wallet-background className="contents">
              {isToday && (
                <AwaitingDepositsCard
                  bookings={selectedBookings}
                  now={now}
                  onOpenBooking={(booking) => onOpenBooking?.(booking.id)}
                />
              )}
              <UnknownStatusRecovery
                highlighted={attentionReason === "booked"}
                bookings={board.excludedBookings || []}
                resolve={resolve}
                onOpenBooking={onOpenBooking}
              />
              {rearrangeCount > 0 && (
                <div
                  role="status"
                  data-testid="today-rearrange-banner"
                  className="rounded-tile border-2 px-4 py-3 text-body font-bold"
                  style={{
                    borderColor: STATUS_TONES.noShow.edge,
                    backgroundColor: STATUS_TONES.noShow.tint,
                    color: STATUS_TONES.noShow.ink,
                  }}
                >
                  Salon closed — {rearrangeSummary(rearrangeCount)}
                </div>
              )}
            </div>
            <div className={isRefreshing ? "opacity-70 motion-safe:transition-opacity" : "motion-safe:transition-opacity"}>
              <SquareTerminalContext.Provider value={terminal}>
              <DayStack
                nextArrivalId={reasons.next[0] ?? reasons.expected[0]}
                key={dateStr}
                dateLabel={dateLabelShort}
                dayClosed={!isDayOpen}
                rows={stackRows}
                resolve={resolve}
                getWelfare={getWelfare}
                paymentOf={paymentOf}
                lastVisitFor={lastVisitFor}
                photoPathFor={photoPathFor}
                onTheWaySignals={onTheWaySignals}
                highlightIds={highlightIds}
                tokensById={tokensById}
                onAction={actions.runTokenAction}
                onNewBooking={onNewBooking}
                onCheckInHousehold={actions.checkInHousehold}
                onSaveHouseholdPayment={actions.saveHouseholdPayment}
                onCollectWithPayment={collectWithPayment}
                onSetPrice={actions.setPrice}
                onOpenInvoice={actions.setInvoiceBooking}
                busyIds={actions.busyIds}
                focusRequest={stackFocus}
              />
              </SquareTerminalContext.Provider>
            </div>
            <section data-wallet-background aria-label="Day summary" className="rounded-card border border-brand-paper-line bg-white/65">
              {!bookingsError && !bookingsLoading && dateStr <= realTodayStr && (
                <ClosingChecklist
                  onOpenClosureVisit={onOpenClosureVisit}
                  reasons={reasons}
                  activeReason={attentionReason}
                  onSelectReason={selectAttentionReason}
                  excluded={board.excludedCount}
                  rearrange={rearrangeCount}
                  missingSizes={dogsMissingSize.length}
                />
              )}
              {collectedRows.length > 0 && (
                <CollectedSummary takings={collectedTakings} rows={collectedRows} resolve={resolve} />
              )}
              <EndOfDayFacts summary={summary} takings={takings} capacityTotal={DAY_CAPACITY} />
            </section>
            <div data-wallet-background className="contents">
              <MissingSizeNotice dogs={dogsMissingSize} onOpenDog={onOpenDog} />
              {!isOnline && (
                <p className="text-center text-xs text-ink-muted">Sample data preview — changes won&apos;t save.</p>
              )}
            </div>
          </>
        )}

        {showAvailability && (
          <AvailabilityModal
            onClose={() => setShowAvailability(false)}
            view={availabilityView}
            dogsBooked={summary.dogsBooked}
            isDayOpen={isDayOpen}
            isToday={isToday}
            onToggleImmediate={(slot) => toggleImmediateSlot(slot)}
            onNewBooking={(slot) => { setShowAvailability(false); onNewBooking({ dateStr, slot }); }}
          />
        )}
        {actions.pendingCareSkip && (
          <ConfirmDialog
            title={`${actions.pendingCareSkip.booking.dogName} has not ${actions.pendingCareSkip.skippedText}`}
            body="You can continue anyway — the skipped step is simply left unrecorded."
            confirmLabel="Continue anyway"
            cancelLabel="Go back"
            onConfirm={actions.confirmCareSkip}
            onClose={() => actions.setPendingCareSkip(null)}
          />
        )}
        {actions.invoiceBooking && (
          <MiniInvoiceModal
            booking={actions.invoiceBooking}
            dog={getDogByIdOrName(dogs, actions.invoiceBooking._dogId || actions.invoiceBooking.dogName)}
            configPricing={configPricing}
            onSave={(invoicePatch) => actions.saveInvoice(actions.invoiceBooking, invoicePatch)}
            onClose={() => actions.setInvoiceBooking(null)}
          />
        )}
      </div>
    </PullToRefresh>
  );
}
