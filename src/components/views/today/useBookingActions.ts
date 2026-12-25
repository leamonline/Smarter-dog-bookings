// Every write the board can make, in one place.
//
// The board is a new way to LOOK at the day; it is deliberately not a new way
// to change it. Each action here goes down the same `onUpdateBooking` path the
// booking detail modal uses, so the three BEFORE-INSERT/UPDATE database gates,
// the ready-for-collection prompt and the optimistic rollback in `useBookings`
// all behave exactly as they did before — there is no second mutation system
// to keep in step.
//
// What is new is repair. Ordinary workflow moves (check in, start groom, ready,
// collected) now carry Undo in their success toast, which is a better bargain
// than a confirmation dialog on every press: the common case costs one tap, and
// the mistake costs two. Genuinely destructive work keeps its confirmation —
// "Didn't show" cancels a booking, and skipping a care step still asks.
import { useCallback, useMemo, useRef, useState } from "react";
import { BOOKING_STATUS, NO_SHOW_REASON } from "../../../constants/index";
import { buildMarkPaidPatch } from "../../../engine/bookingRules";
import type { BookingPricingInput } from "../../../engine/bookingRules";
import { requiresCareSkipConfirmation } from "../../../engine/dailyBrief";
import {
  BOARD_ZONE_META,
  reverseStatusFor,
  zoneForStatus,
  type TokenActionSubject,
  type TokenAction,
  type TokenActionId,
} from "../../../engine/salonBoard";
import type { Booking } from "../../../types/index";

type UpdateBooking = (
  booking: Booking,
  fromDate: string,
  toDate: string,
) => Promise<Booking | null | false>;

interface ToastAction {
  label: string;
  onClick: () => void;
}

interface Toast {
  show: (message: string, variant?: string, action?: ToastAction | (() => void)) => unknown;
  dismiss?: (id: unknown) => void;
}

export interface PendingCareSkip {
  booking: Booking;
  status: string;
  skippedText: string;
  successMessage: string;
  failureMessage: string;
  options: { skipCollectionPrompt?: boolean };
}

export interface UseBookingActionsInput {
  dateStr: string;
  toast: Toast;
  onUpdateBooking: UpdateBooking;
  onSendCollection: (booking: Booking) => void;
  onOpenBooking?: (id: string) => void;
  onOpenDog?: (id: string | null) => void;
  onOpenHuman?: (id: string | null) => void;
  onMessageOwner: (booking: Booking) => void;
  /** Amount still owed on a booking: a bare `collected` with money owed opens the invoice instead. */
  amountDueFor: (booking: Booking) => number | null;
}

interface PatchOptions {
  showFailureToast?: boolean;
  successAction?: ToastAction | null;
}

export function useBookingActions({
  dateStr,
  toast: appToast,
  onUpdateBooking,
  onSendCollection,
  onOpenBooking,
  onOpenDog,
  onOpenHuman,
  onMessageOwner,
  amountDueFor,
}: UseBookingActionsInput) {
  const [householdIds, setHouseholdIds] = useState<Set<string>>(() => new Set());
  const householdWrites = useRef(new Set<string>());
  const [busyIds, setBusyIds] = useState<Set<string>>(() => new Set());
  const [invoiceBooking, setInvoiceBooking] = useState<Booking | null>(null);
  const [pendingCareSkip, setPendingCareSkip] = useState<PendingCareSkip | null>(null);
  // Zone changes this session caused itself. The view announces only the moves
  // it did NOT cause, so a colleague's check-in on the other till is spoken
  // while your own is not announced twice.
  const localMoves = useRef<Set<string>>(new Set());

  // One toast at a time from the stack (#1001). Three quick state changes used
  // to stack three toasts at the foot of a phone screen, over Check out and the
  // owner's phone link. The newest replaces the last, so the Undo on screen is
  // always the Undo for the most recent action.
  const lastToastId = useRef<unknown>(null);
  const toast = useMemo<Toast>(() => ({
    show: (message, variant, action) => {
      if (lastToastId.current != null) appToast.dismiss?.(lastToastId.current);
      lastToastId.current = appToast.show(message, variant, action);
      return lastToastId.current;
    },
  }), [appToast]);

  /**
   * The one write. Marks the booking busy, sends the change, and on failure
   * leaves the board exactly as it was with an action-specific Retry — a dog
   * must never appear to have moved zone when the save did not land.
   */
  const patch = useCallback(async (
    booking: Booking,
    changes: Partial<Booking>,
    successMessage: string | null,
    failureMessage = "Booking update could not be saved.",
    { showFailureToast = true, successAction = null }: PatchOptions = {},
  ): Promise<Booking | null> => {
    const bookingId = String(booking.id);
    const date = booking._bookingDate || dateStr;
    const movesZone = !!changes.status
      && zoneForStatus(changes.status) !== zoneForStatus(booking.status);
    if (movesZone) localMoves.current.add(bookingId);
    setBusyIds((previous) => new Set(previous).add(bookingId));

    let result: Booking | null | false;
    try {
      // Naming the fields limits the write to them. `booking` can be an old
      // snapshot here (Retry, Undo), and without the names its payment, slot
      // and date would be written back over whatever another device saved.
      result = await onUpdateBooking(
        { ...booking, ...changes, _changedFields: Object.keys(changes) } as Booking,
        date,
        date,
      );
    } catch {
      result = null;
    } finally {
      setBusyIds((previous) => {
        const next = new Set(previous);
        next.delete(bookingId);
        return next;
      });
    }

    if (result !== null && result !== false) {
      if (successMessage) toast.show(successMessage, "success", successAction ?? undefined);
      return result;
    }

    if (movesZone) localMoves.current.delete(bookingId);
    if (showFailureToast) {
      toast.show(failureMessage, "error", booking.staffRevision !== undefined ? undefined : {
        label: "Retry",
        onClick: () => {
          void patch(booking, changes, successMessage, failureMessage, { showFailureToast });
        },
      });
    }
    return null;
  }, [dateStr, onUpdateBooking, toast]);

  /** Put a dog back where it was. Same path, no collection prompt on the way back. */
  const undoStatus = useCallback((persisted: Booking, previousStatus: string, dogName: string) => {
    const zone = zoneForStatus(previousStatus);
    const where = zone ? BOARD_ZONE_META[zone].title.toLowerCase() : "its previous status";
    void patch(
      persisted,
      { status: previousStatus, _skipCollectionPrompt: true } as Partial<Booking>,
      `${dogName} moved back to ${where}`,
      "That change could not be undone.",
    );
  }, [patch]);

  const applyStatus = useCallback(async (
    booking: Booking,
    status: string,
    successMessage: string,
    failureMessage: string,
    options: { skipCollectionPrompt?: boolean; undoFor?: TokenActionId } = {},
  ) => {
    const dogName = booking.dogName || "This dog";
    const previousStatus = booking.status;
    const reversible = options.undoFor ? reverseStatusFor(options.undoFor, previousStatus) : null;

    // The undo closes over the PERSISTED row, so it reverts precisely what the
    // server stored rather than the optimistic copy we sent.
    const saved: { row: Booking | null } = { row: null };
    const successAction: ToastAction | null = reversible
      ? {
        label: "Undo",
        onClick: () => undoStatus(
          saved.row ?? ({ ...booking, status } as Booking),
          reversible,
          dogName,
        ),
      }
      : null;

    const persisted = await patch(
      booking,
      {
        status,
        ...(options.skipCollectionPrompt ? { _skipCollectionPrompt: true } : {}),
      } as Partial<Booking>,
      successMessage,
      failureMessage,
      { successAction },
    );
    saved.row = persisted;
    return persisted;
  }, [patch, undoStatus]);

  /**
   * Care steps run in order. Jumping one (checking a dog straight out as
   * collected, say) is legal but leaves the skipped step unrecorded, so it
   * asks first — through the in-product dialog, never `window.confirm`.
   */
  const changeStatus = useCallback(async (
    booking: Booking,
    status: string,
    successMessage: string,
    failureMessage: string,
    options: { skipCollectionPrompt?: boolean; undoFor?: TokenActionId; skipConfirmation?: boolean } = {},
  ) => {
    const skipped = requiresCareSkipConfirmation(booking.status, status);
    if (skipped && !options.skipConfirmation) {
      setPendingCareSkip({
        booking,
        status,
        skippedText: skipped,
        successMessage,
        failureMessage,
        options: { skipCollectionPrompt: options.skipCollectionPrompt },
      });
      return null;
    }
    return applyStatus(booking, status, successMessage, failureMessage, options);
  }, [applyStatus]);

  const confirmCareSkip = useCallback(async () => {
    const pending = pendingCareSkip;
    setPendingCareSkip(null);
    if (!pending) return;
    await applyStatus(
      pending.booking,
      pending.status,
      pending.successMessage,
      pending.failureMessage,
      pending.options,
    );
  }, [applyStatus, pendingCareSkip]);

  const markCollected = useCallback((booking: Booking) => changeStatus(
    booking,
    BOOKING_STATUS.COMPLETED,
    `${booking.dogName} collected — home today`,
    "Collection could not be saved.",
    { undoFor: "collected" },
  ), [changeStatus]);

  /**
   * A bare `collected` action. Nothing on /today dispatches it any more — the
   * card's check-out chain takes payment and collection in one write — but it
   * is still a legal token action, so it stays safe: with money owed it opens
   * the invoice to take payment first, and never records a dog as collected
   * but unpaid (#1019). The "Mark collected anyway" modal that used to sit
   * here was unreachable from the stack and is gone.
   */
  const requestCollected = useCallback((booking: Booking) => {
    const amountDue = amountDueFor(booking);
    if (amountDue != null && amountDue > 0) {
      setInvoiceBooking(booking);
      return;
    }
    void markCollected(booking);
  }, [amountDueFor, markCollected]);

  const markReady = useCallback(async (booking: Booking) => {
    // Skip the automatic prompt and fire it explicitly after the save lands:
    // a failed write must never open a "tell the owner it's ready" modal.
    const saved = await changeStatus(
      booking,
      BOOKING_STATUS.READY_FOR_COLLECTION,
      `${booking.dogName} is ready to go home`,
      "Ready for collection could not be saved.",
      { skipCollectionPrompt: true, skipConfirmation: true, undoFor: "ready" },
    );
    if (saved) {
      onSendCollection({ ...booking, ...saved, status: BOOKING_STATUS.READY_FOR_COLLECTION });
    }
    return saved;
  }, [changeStatus, onSendCollection]);

  const unconfirmArrival = useCallback(async (booking: Booking, { restoreBooked = false } = {}) => {
    // The write is filtered on reminder_confirmed_source='staff', so a
    // customer confirmation that raced in matches nothing and their word
    // stands. The quiet info toast covers that case and a save failure alike —
    // there is nothing to retry either way.
    const revertState = booking.reminderState === "confirmed"
      ? booking._preConfirmReminderState ?? (booking.reminderSentAt ? "sent" : "none")
      : booking.reminderState ?? "none";
    const result = await patch(
      booking,
      {
        _unconfirmArrival: true,
        _staffConfirmationStamp: booking.reminderConfirmedAt,
        reminderConfirmedAt: null,
        reminderConfirmedBy: null,
        reminderState: revertState,
        // Confirm advances a Booked appointment that is still to come on to
        // Reconfirmed. The write is limited to the fields named here, so when
        // that happened the way back has to be named too. The write path
        // drops it again if the booking has since moved on.
        ...(restoreBooked ? { status: BOOKING_STATUS.BOOKED } : {}),
      } as Partial<Booking>,
      `${booking.dogName}'s booking is unconfirmed again`,
      undefined,
      { showFailureToast: false },
    );
    if (!result) {
      toast.show(
        "Couldn't undo — if the customer has just confirmed themselves, their confirmation stands.",
        "info",
      );
    }
    return result;
  }, [patch, toast]);

  const confirmArrival = useCallback(async (booking: Booking) => {
    // Staff reached the owner off-channel (phone, in person). `_confirmArrival`
    // makes the write path stamp reminder_confirmed_at/_source='staff'; a later
    // real customer confirmation overwrites it server-side, never the reverse.
    // The Undo closes over the PRE-confirm booking, so it reverts exactly.
    // Filled in once the save answers, so the Undo knows whether this
    // Confirm moved the booking on from Booked.
    const saved: { row: Booking | null } = { row: null };
    const persisted = await patch(
      booking,
      {
        _confirmArrival: true,
        reminderConfirmedAt: new Date().toISOString(),
        reminderConfirmedBy: "staff",
        reminderState: "confirmed",
        _preConfirmReminderState: booking.reminderState ?? "none",
      } as Partial<Booking>,
      `${booking.dogName}'s booking confirmed`,
      "Confirming this booking could not be saved.",
      {
        successAction: {
          label: "Undo",
          onClick: () => {
            if (!saved.row) return;
            void unconfirmArrival({
              ...saved.row,
              _preConfirmReminderState: booking.reminderState ?? "none",
            }, {
              restoreBooked: booking.status === BOOKING_STATUS.BOOKED
                && saved.row?.status === BOOKING_STATUS.RECONFIRMED,
            });
          },
        },
      },
    );
    saved.row = persisted;
    return persisted;
  }, [patch, unconfirmArrival]);

  /**
   * The stack's check-out chain, as ONE write.
   *
   * Taking the money and handing the dog back are a single action to the person
   * doing them, and splitting them across two saves opens a window where a dog
   * is collected but unpaid — which is exactly the state the day's takings then
   * under-report. Both facts go in one patch, down the same path as every other
   * write, so the gates, the rollback and the Undo all behave identically.
   *
   * `paidAmount` is the amount actually handed over, not the appointment's gross
   * value. On a deposit-paid visit those differ, and the till only saw the
   * balance. The mini invoice writes the same figure (#874).
   *
   * WHEN NO MONEY CHANGES HANDS, NO PAYMENT FIELD IS WRITTEN. A dog that paid in
   * advance reaches the two-step chain, which hands back no method and a zero
   * amount — and `buildMarkPaidPatch` treats a zero override as a real figure,
   * so applying it unconditionally overwrote a settled £42 card payment with
   * `paidAmount: 0, paymentMethod: null` and quietly removed the money from the
   * day's takings (#878). The guard lives HERE rather than in the card because
   * every caller of this function needs it, including the ones not written yet.
   *
   * Undo reverts exactly what was written and nothing else. Where a payment was
   * taken it is reversed — clearing `payment` also makes the database trigger
   * drop paid_at, the method and the amount. Where none was taken the payment
   * fields are left untouched, because undoing a handover must not un-take a
   * payment made hours earlier through another route.
   */
  const collectWithPayment = useCallback(async (
    booking: Booking,
    pricingInput: BookingPricingInput,
    method: string | null,
    amountTaken: number | null,
  ) => {
    const dogName = booking.dogName || "This dog";
    const previousStatus = booking.status;
    const previousPayment = booking.payment;

    // Money is only being taken if a method was chosen AND a positive amount
    // came with it. Either one missing means this is a bare handover.
    const takingPayment = !!method && Number(amountTaken) > 0;

    const paymentPatch = takingPayment
      ? buildMarkPaidPatch(pricingInput, method, amountTaken)
      : null;
    const undoPayment = takingPayment
      ? { payment: previousPayment, paymentMethod: null, paidAmount: null }
      : null;

    const saved: { row: Booking | null } = { row: null };
    const persisted = await patch(
      booking,
      {
        ...(paymentPatch ?? {}),
        status: BOOKING_STATUS.COMPLETED,
        _skipCollectionPrompt: true,
      } as Partial<Booking>,
      `${dogName} collected — home today`,
      "Collection could not be saved.",
      {
        successAction: {
          label: "Undo",
          onClick: () => {
            void patch(
              saved.row ?? booking,
              {
                status: previousStatus,
                ...(undoPayment ?? {}),
                _skipCollectionPrompt: true,
              } as Partial<Booking>,
              takingPayment
                ? `${dogName} is back on the list, payment undone`
                : `${dogName} is back on the list`,
              "That change could not be undone.",
            );
          },
        },
      },
    );
    saved.row = persisted;
    return persisted;
  }, [patch]);

  /**
   * A one-off agreed price for THIS visit.
   *
   * Written in POUNDS, because that is what `bookings.price_override` holds and
   * what computeBookingPricing expects back. The column's only constraint is
   * `> 0`, so a figure in pence would pass validation and overcharge by a
   * hundred times; the guard below is the one that actually protects it.
   *
   * It is the BASE price, before add-ons. Writing a subtotal here would add the
   * add-ons again on the next read.
   */
  const setPrice = useCallback((booking: Booking, pounds: number) => {
    if (!Number.isFinite(pounds) || pounds <= 0) {
      toast.show("Enter a price above £0", "info");
      return Promise.resolve(null);
    }
    return patch(
      booking,
      { priceOverride: Math.round(pounds * 100) / 100 } as Partial<Booking>,
      "Price updated",
      "The price could not be saved.",
    );
  }, [patch, toast]);

  const saveInvoice = useCallback(
    (booking: Booking, invoicePatch: Partial<Booking>) => patch(
      booking,
      invoicePatch,
      "Payment recorded",
      "Payment could not be saved.",
      { showFailureToast: false },
    ),
    [patch],
  );

  /**
   * The board's single entry point. Whatever fired it — a menu item, a sheet
   * row, or a dog dragged into the next zone — the same function runs, so the
   * three input methods can never diverge in what they actually do.
   */
  const runTokenAction = useCallback((token: TokenActionSubject, action: Pick<TokenAction, "id">) => {
    const booking = token.booking;
    switch (action.id) {
      case "checkIn":
        return changeStatus(
          booking,
          BOOKING_STATUS.ARRIVED,
          `${booking.dogName} checked in — with us now`,
          "Check-in could not be saved.",
          { undoFor: "checkIn" },
        );
      case "reconfirm":
        return changeStatus(
          booking,
          BOOKING_STATUS.RECONFIRMED,
          `${booking.dogName}'s booking reconfirmed`,
          "Reconfirming this booking could not be saved.",
          { undoFor: "reconfirm" },
        );
      case "ready":
        return markReady(booking);
      case "collected":
        requestCollected(booking);
        return null;
      case "payment":
        setInvoiceBooking(booking);
        return null;
      case "confirm":
        return confirmArrival(booking);
      case "unconfirm":
        return unconfirmArrival(booking);
      case "message":
        onMessageOwner(booking);
        return null;
      case "didntShow":
        // A no-show is now a status of its own rather than a Cancelled row
        // carrying a reason. The reason text is still written as readable
        // context while the booking is marked No-show and keeps pre-migration
        // and post-migration rows looking the same. Nothing auto-labels a
        // no-show, and nothing is sent to the customer.
        // The tap is quiet and one-handed, so its toast carries Undo, which
        // puts back exactly the status and reason the booking had before.
        return (async () => {
          const before = { status: booking.status, cancelReason: booking.cancelReason ?? null };
          const saved: { row: Booking | null } = { row: null };
          const persisted = await patch(
            booking,
            {
              status: BOOKING_STATUS.NO_SHOW,
              cancelReason: NO_SHOW_REASON,
            } as Partial<Booking>,
            `${booking.dogName} marked as a no-show`,
            "Marking this booking as a no-show could not be saved.",
            {
              successAction: {
                label: "Undo",
                onClick: () => {
                  void patch(
                    saved.row ?? booking,
                    before as Partial<Booking>,
                    `${booking.dogName} is back in today's appointments`,
                    "That change could not be undone.",
                  );
                },
              },
            },
          );
          saved.row = persisted;
          return persisted;
        })();
      case "undoNoShow":
        // This is an attendance correction, not a check-in. Returning to
        // Booked restores the ordinary Arrived action and lets the database
        // re-check slot capacity before the correction is accepted.
        return patch(
          booking,
          {
            status: BOOKING_STATUS.BOOKED,
            cancelReason: null,
          } as Partial<Booking>,
          `${booking.dogName} is back in today's appointments`,
          "Restoring this booking could not be saved.",
        );
      case "booking":
        onOpenBooking?.(String(booking.id));
        return null;
      case "dogFile":
        onOpenDog?.(booking._dogId);
        return null;
      case "humanFile":
        onOpenHuman?.(booking._ownerId);
        return null;
      default:
        return null;
    }
  }, [
    changeStatus,
    confirmArrival,
    markReady,
    onMessageOwner,
    onOpenBooking,
    onOpenDog,
    onOpenHuman,
    patch,
    requestCollected,
    unconfirmArrival,
  ]);

  // Use the ordinary row writer and its revision checks for every dog. Keep
  // the whole household busy until all rows have returned.
  const runHousehold = useCallback(async <T extends { booking: Booking }>(
    dogs: T[],
    write: (dog: T) => Promise<Booking | null>,
  ) => {
    const ids = dogs.map(({ booking }) => String(booking.id));
    if (ids.some((id) => householdWrites.current.has(id))) return null;
    ids.forEach((id) => householdWrites.current.add(id));
    setHouseholdIds(new Set(householdWrites.current));
    const saved: { dog: T; row: Booking }[] = [];
    const failed: T[] = [];
    try {
      for (const dog of dogs) {
        const row = await write(dog);
        if (row) saved.push({ dog, row });
        else failed.push(dog);
      }
      return { saved, failed };
    } finally {
      ids.forEach((id) => householdWrites.current.delete(id));
      setHouseholdIds(new Set(householdWrites.current));
    }
  }, []);

  const checkInHousehold = useCallback(async (bookings: Booking[]) => {
    const result = await runHousehold(bookings.map((booking) => ({ booking })), ({ booking }) =>
      patch(booking, { status: BOOKING_STATUS.ARRIVED }, null, undefined, { showFailureToast: false }),
    );
    if (!result) return;
    const { saved, failed } = result;
    const names = failed.map(({ booking }) => booking.dogName).join(", ");
    const message = failed.length
      ? `${saved.length} checked in. Check-in could not be saved for ${names}.`
      : `${saved.length} dogs checked in`;
    const undo = saved.length ? {
      label: "Undo",
      onClick: () => {
        void runHousehold(saved.map(({ dog, row }) => ({
          booking: row, previousStatus: dog.booking.status,
        })), ({ booking, previousStatus }) => patch(
          booking, { status: previousStatus }, null, "That check-in could not be undone.",
        )).then((reverted) => {
          if (reverted && !reverted.failed.length) toast.show("Household check-in undone", "success");
        });
      },
    } : undefined;
    toast.show(message, failed.length ? "error" : "success", undo);
  }, [patch, runHousehold, toast]);

  const saveHouseholdPayment = useCallback(async (
    balances: { booking: Booking; amount: number }[],
    method: string,
  ) => {
    const result = await runHousehold(balances, ({ booking, amount }) =>
      patch(booking, buildMarkPaidPatch({ ...booking, bookingDate: booking._bookingDate }, method, amount), null, undefined, { showFailureToast: false }),
    );
    if (!result) return null;
    const failed = result.failed.map(({ booking }) => ({
      id: String(booking.id), name: booking.dogName,
    }));
    if (failed.length) {
      toast.show(`Payment could not be recorded for ${failed.map(({ name }) => name).join(", ")}. Check the booking records before taking more money.`, "error");
    } else {
      toast.show(`Payment recorded for ${result.saved.length} ${result.saved.length === 1 ? "dog" : "dogs"}`, "success");
    }
    return failed;
  }, [patch, runHousehold, toast]);

  /** True when this session caused the zone change — used to skip announcing it. */
  const consumeLocalMove = useCallback((bookingId: string) => {
    if (!localMoves.current.has(bookingId)) return false;
    localMoves.current.delete(bookingId);
    return true;
  }, []);

  const resetLocalMoves = useCallback(() => localMoves.current.clear(), []);

  return {
    busyIds: new Set([...busyIds, ...householdIds]),
    checkInHousehold,
    saveHouseholdPayment,
    invoiceBooking,
    setInvoiceBooking,
    pendingCareSkip,
    setPendingCareSkip,
    confirmCareSkip,
    runTokenAction,
    markCollected,
    collectWithPayment,
    setPrice,
    saveInvoice,
    consumeLocalMove,
    resetLocalMoves,
  };
}
