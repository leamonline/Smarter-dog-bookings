// src/components/booking/SlotGrid.jsx
import { useReschedulePrompt } from "../shared/useReschedulePrompt.jsx";
import { useStaffRescheduleNotice } from "../../hooks/useStaffRescheduleNotice";
import { useMemo, useCallback, useEffect, useRef } from "react";
import { getSeatStatesForSlot, canBookSlot } from "../../engine/capacity";
import { excludeCancelled } from "../../engine/occupancy";
import { BookingCardNew } from "./BookingCardNew.jsx";
import { GhostSeat } from "./GhostSeat.jsx";
import { BlockedSeatCell } from "./BlockedSeatCell.jsx";
import { ClosureCard } from "./ClosureCard.jsx";
import { NeedsAttentionFrame } from "./NeedsAttentionFrame.jsx";
import { buildCalendarRows, bookingsInClosure } from "../../engine/closures";
import { SkeletonCard } from "../shared/SkeletonCard.jsx";
import { SlotRowMenu } from "./SlotRowMenu.jsx";
import { Zap } from "lucide-react";
import { useToast } from "../../contexts/ToastContext.jsx";
import { useSlotDragAndDrop } from "../../hooks/useSlotDragAndDrop";
import { currentSlotIndex } from "../../engine/utilisation";
import { isBeforeImmediateCutoff } from "../../engine/immediateBooking";
import { SLOT_SHAPE } from "../../engine/slotGrid";
import { toDateStr } from "../../supabase/transforms";

/** 24-hour, no leading zero: "9:00", "13:00". Matches SlotRowMenu's formatSlot. */
function formatSlotLabel(slot) {
  const [h, m] = slot.split(":");
  return `${parseInt(h, 10)}:${m}`;
}

export function SlotGrid({
  bookings,
  loading,
  activeSlots,
  onOpenNewBooking,
  draftPick,
  onMoveBooking,
  currentDateStr,
  requestNewBooking,
  currentRowRef,
  nowIdx = currentDateStr === toDateStr(new Date()) ? currentSlotIndex(activeSlots, new Date()) : -1,
  overrides,
  onOverride,
  immediateSlots,
  onToggleImmediate,
  searchQuery,
  closures = [],
  onReopenClosure,
  onEditClosureReason,
  onCloseFromSlot,
}) {
  const toast = useToast();
  const { ask, prompt } = useReschedulePrompt();
  const { enabled, notify: notifyReschedule } = useStaffRescheduleNotice(toast);

  // Drop rows that do not occupy a seat (Cancelled and No-show) so the grid
  // never renders a phantom card or counts a freed seat.
  const activeBookings = useMemo(
    () => excludeCancelled(bookings || []),
    [bookings],
  );

  const canDropAt = useCallback(
    (booking, targetSlot) => {
      const otherBookings = activeBookings.filter((b) => b.id !== booking.id);
      const check = canBookSlot(
        otherBookings,
        targetSlot,
        booking.size,
        activeSlots,
        {
          overrides: overrides?.[targetSlot] || {},
          dogId: booking._dogId,
          staffOverride: true,
        },
      );
      return check.allowed;
    },
    [activeBookings, activeSlots, overrides],
  );

  // `onMoveBooking` is useBookings.updateBooking, which answers null (or
  // false, offline) when the database refused the write and never throws, so
  // the toast must read the result: a green "Moved" over a card that snapped
  // back was the only lie this screen told (audit H1, #987). Same contract
  // as the Today stack's `patch()`: uncertain never reports success.
  const handleMoveBooking = useCallback(
    async function moveBooking(booking, targetSlot) {
      if (!onMoveBooking) return;
      if (!canDropAt(booking, targetSlot)) {
        toast.show("Can't move the booking there", "error");
        return;
      }
      const name = booking.dogName || "booking";
      let result;
      try {
        const send = enabled && targetSlot !== booking.slot
          ? await ask({ dogName: name, date: currentDateStr, slot: targetSlot })
          : false;
        if (send === null) return;
        result = await onMoveBooking(send ? { ...booking, _notifyReschedule: true } : booking, targetSlot);
      } catch {
        result = null;
      }
      if (result === null || result === false) {
        toast.show(
          `Couldn't move ${name} — it's still at ${booking.slot}.`,
          "error",
          { label: "Retry", onClick: () => { void moveBooking(booking, targetSlot); } },
        );
        return;
      }
      toast.show(`Moved ${name} to ${targetSlot}`, "success");
      if (result?._rescheduleNotificationOperationId) void notifyReschedule(result._rescheduleNotificationOperationId);
    },
    [onMoveBooking, canDropAt, toast, notifyReschedule, enabled, ask, currentDateStr],
  );

  const dnd = useSlotDragAndDrop({
    onMoveBooking: handleMoveBooking,
    canDropAt,
  });

  // `seatIndex` may be a list — a whole-slot block sends both seats together so
  // they land as ONE day_settings write (two calls raced the same row and could
  // leave the slot half-blocked).
  const block = useCallback(async (slot, seatIndex) => {
    if (!onOverride) return;
    const wholeSlot = Array.isArray(seatIndex) && seatIndex.length > 1;
    // Surface the optimistic "blocked" toast with an undo handle immediately,
    // then await the mutation so we can flag a rollback if the upsert actually
    // fails on the server.
    const blockedToastId = toast.show(
      wholeSlot ? `${slot} blocked off` : "Seat blocked",
      "info",
      () => onOverride(slot, seatIndex, "blocked"),
    );
    const result = await onOverride(slot, seatIndex, "blocked");
    if (result?.ok === false) {
      toast.dismiss?.(blockedToastId);
      toast.show(
        result.error ||
          (wholeSlot
            ? "Couldn't block that timeslot — give it another go?"
            : "Couldn't block that seat — give it another go?"),
        "error",
      );
    }
  }, [onOverride, toast]);

  const unblock = useCallback(async (slot, seatIndex) => {
    if (!onOverride) return;
    const unblockedToastId = toast.show("Seat unblocked", "info", () => onOverride(slot, seatIndex, "blocked"));
    const result = await onOverride(slot, seatIndex, "blocked");
    if (result?.ok === false) {
      toast.dismiss?.(unblockedToastId);
      toast.show(result.error || "Couldn't unblock that seat — give it another go?", "error");
    }
  }, [onOverride, toast]);

  // Whole-slot "open for immediate booking" toggle — same optimistic
  // toast-with-undo shape as block/unblock above.
  const toggleImmediate = useCallback(async (slot, wasImmediate) => {
    if (!onToggleImmediate) return;
    const message = wasImmediate
      ? "Last-minute booking closed"
      : `Open for last-minute booking — customers can grab ${slot} online`;
    const toastId = toast.show(message, "info", () => onToggleImmediate(slot));
    const result = await onToggleImmediate(slot);
    if (result?.ok === false) {
      toast.dismiss?.(toastId);
      toast.show(result.error || "Couldn't update last-minute booking — give it another go?", "error");
    }
  }, [onToggleImmediate, toast]);

  const searchActive = searchQuery && searchQuery.trim().length > 0;
  const searchLower = searchActive ? searchQuery.toLowerCase().trim() : "";

  // "Open for immediate booking" only exists on today's view — the flag
  // means "customers may book this slot TODAY", so it has nothing to say
  // on any other date.
  const isToday = currentDateStr === toDateStr(new Date());

  // Opening today's schedule mid-shift lands you on the slot in progress
  // rather than 8:30. Once per mount — navigating between days and back
  // shouldn't keep yanking the scroll position around.
  const localRowRef = useRef(null);
  const nowRowRef = currentRowRef ?? localRowRef;
  const didAutoScroll = useRef(false);
  useEffect(() => {
    if (didAutoScroll.current || nowIdx < 0 || loading) return;
    didAutoScroll.current = true;
    // Optional-call form: jsdom (tests) has no scrollIntoView.
    nowRowRef.current?.scrollIntoView?.({ block: "center" });
  }, [nowIdx, loading, nowRowRef]);

  // Covered slots collapse into one closure row each; everything else is an
  // ordinary slot row carrying its original grid index, so the alternating tint
  // and the "now" marker keep lining up with the real timeline.
  const rows = useMemo(() => {
    const result = buildCalendarRows(activeSlots, closures || []).map((row) => {
      if (row.type === "closure") return { ...row };
      const slotOverrides = overrides?.[row.slot] || {};
      return {
        ...row,
        seatStates: getSeatStatesForSlot(
          activeBookings,
          row.slot,
          activeSlots,
          slotOverrides,
        ),
      };
    });
    if (result.length > 0) result[result.length - 1].isLast = true;
    return result;
  }, [activeSlots, activeBookings, overrides, closures]);

  const renderSlot = useCallback((slot, index, precalculatedSeatStates, isLast) => {
    const slotOverrides = overrides?.[slot] || {};
    const seatStates = precalculatedSeatStates || getSeatStatesForSlot(activeBookings, slot, activeSlots, slotOverrides);

    const hasBooking = seatStates.some((s) => s.type === "booking");

    // Immediate ("last minute") booking: offer the toggle on today's slots
    // — canonical AND well-formed extra slots (the DB grid accepts a date's
    // sanitised extra_slots) — while the 30-min cutoff hasn't passed. An
    // already-flagged slot can always be un-flagged, even after its cutoff.
    const isImmediate = isToday && (immediateSlots || []).includes(slot);
    const canToggleImmediate =
      isToday &&
      !!onToggleImmediate &&
      SLOT_SHAPE.test(slot) &&
      (isImmediate || isBeforeImmediateCutoff(slot, new Date()));

    // Subtle alternating row tint to give the eye an anchor as it
    // scans down the day. Even-index rows (08:30, 09:30, 10:30…)
    // pick up a hint of blue; odd-index rows stay clean white.
    const rowBg = index % 2 === 0 ? "bg-sky-50/60" : "bg-white";
    const isNow = index === nowIdx;

    // Live booking-draft marker: while the booking drawer targets this
    // day+slot, pin a chip on the row so staff always see where the
    // booking will land.
    const isDraftTarget =
      !!draftPick && draftPick.dateStr === currentDateStr && draftPick.slot === slot;

    // One boxed time button PER SLOT, spanning both seats: the clock + time
    // (like the old list view's arrival pill) sits beside the stacked seats
    // and opens the slot-actions menu (book / block / override).
    const timeBox = (
      <div className="self-stretch">
        <SlotRowMenu
          slot={slot}
          seatStates={seatStates}
          onBlockSeat={onOverride ? (idx) => block(slot, idx) : undefined}
          disabled={loading}
          hasBooking={hasBooking}
          onOpenBooking={
            onOpenNewBooking
              ? () => onOpenNewBooking(currentDateStr, slot)
              : undefined
          }
          onOverbook={
            onOpenNewBooking
              ? () => onOpenNewBooking(currentDateStr, slot, { capacityOverride: true })
              : undefined
          }
          isImmediate={isImmediate}
          onToggleImmediate={
            canToggleImmediate
              ? () => toggleImmediate(slot, isImmediate)
              : undefined
          }
          onCloseFromHere={
            onCloseFromSlot ? () => onCloseFromSlot(slot) : undefined
          }
        />
      </div>
    );

    const rowGrid = "diary-seats grid grid-cols-[64px_1fr] md:grid-cols-[80px_1fr] gap-2 md:gap-3 items-stretch";

    const seatCell = (seat) => {
      if (seat.type === "reserved") {
        return (
          <div
            key={seat.seatIndex}
            className="border-[1.5px] border-slate-200 rounded-tile min-h-[76px] lg:min-h-[80px] flex items-center justify-center bg-sd-cloud-tint text-slate-500 text-caption font-semibold italic"
          >
            (large dog)
          </div>
        );
      }
      if (seat.type === "blocked" && seat.staffBlocked) {
        return (
          <BlockedSeatCell
            key={seat.seatIndex}
            onClick={() => unblock(slot, seat.seatIndex)}
          />
        );
      }
      if (seat.type === "blocked") {
        return (
          <div
            key={seat.seatIndex}
            className="border-[1.5px] border-slate-200 rounded-tile min-h-[76px] lg:min-h-[80px] flex flex-col items-center justify-center gap-0.5 bg-sd-cloud-tint text-slate-600"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="9" stroke="#94A3B8" strokeWidth="2" />
              <line x1="6" y1="6" x2="18" y2="18" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <span className="text-micro font-semibold text-slate-600">Closed</span>
          </div>
        );
      }
      return (
        <GhostSeat
          key={seat.seatIndex}
          onClick={() => onOpenNewBooking(currentDateStr, slot)}
          onDragOver={onMoveBooking ? (e) => dnd.onSlotDragOver(slot, e) : undefined}
          onDragLeave={onMoveBooking ? () => dnd.onSlotDragLeave(slot) : undefined}
          onDrop={onMoveBooking ? (e) => dnd.onSlotDrop(slot, e) : undefined}
          isDropTarget={dnd.drag.overSlot === slot}
        />
      );
    };

    return (
      <div
        key={slot}
        ref={isNow ? nowRowRef : undefined}
        className={[
          `diary-row relative flex flex-col gap-1.5 md:gap-2 p-2 md:p-[10px_14px]`,
          hasBooking ? "min-h-0" : "min-h-[48px] md:min-h-[56px]",
          isLast ? "" : "border-b border-[#F1F3F5]",
          rowBg,
          isDraftTarget ? "ring-2 ring-inset ring-brand-teal" : "",
        ].filter(Boolean).join(" ")}
      >
        {isDraftTarget && (
          <span className={`absolute ${index === 0 ? "top-1" : "-top-2"} left-16 md:left-20 z-[1] inline-flex items-center rounded-full bg-brand-teal text-white text-micro font-bold px-2 py-0.5 shadow-sm pointer-events-none`}>
            Booking here
          </span>
        )}

        {isNow && (
          <>
            <span
              className="pointer-events-none absolute inset-y-0 left-0 w-[3px] bg-brand-teal"
              aria-hidden="true"
            />
            <span aria-current="time" className="pointer-events-none absolute top-0 left-0 z-10 inline-flex items-center rounded-br-lg bg-brand-teal-dark px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-white shadow-sm">
              Now
            </span>
          </>
        )}

        {/* "Last minute" chip on flagged rows — top-right ("Now" owns
            top-left) so the two can share a row without colliding. */}
        {isImmediate && (
          <span className="pointer-events-none absolute top-0 right-0 z-10 inline-flex items-center gap-1 rounded-bl-lg bg-brand-yellow px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-brand-ink shadow-sm">
            <Zap size={9} strokeWidth={2.6} aria-hidden="true" />
            Last minute
          </span>
        )}

        {loading ? (
          <div className={rowGrid}>
            {timeBox}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-3 items-stretch">
              <SkeletonCard />
              <SkeletonCard className="hidden md:block" />
            </div>
          </div>
        ) : (
          // One time box spanning the whole slot, with both seats rendered
          // side by side from md up and stacked below it.
          //
          // md rather than lg because that is where the measurement lands. A
          // seat card is 291px wide at lg on a 1024 window — the width that
          // has always shipped. At 768, with no sidebar yet and the 80px time
          // column removed, two-up gives each seat 300px, so the pair is no
          // tighter than desktop. At 700 it would be 274px, narrower than
          // anything that ships, so the fold stays single-column and wins its
          // space back from the chrome instead. Below md the schedule ran one
          // seat per row across a 704px column, wasting half the width.
          <div className={rowGrid}>
            {timeBox}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-3 items-stretch">
              {seatStates.map((seat) => {
                if (seat.type === "booking") {
                  const b = seat.booking;
                  const dimmed = searchActive && !`${b.dogName} ${b.breed} ${b.owner} ${b.ownerName || ""}`.toLowerCase().includes(searchLower);
                  return (
                    <BookingCardNew
                      requestNewBooking={requestNewBooking}
                      key={b.id || seat.seatIndex}
                      booking={b}
                      searchDimmed={dimmed}
                      draggable={!!onMoveBooking}
                      onDragStart={onMoveBooking ? dnd.onCardDragStart : undefined}
                      onDragEnd={onMoveBooking ? dnd.onCardDragEnd : undefined}
                      isBeingDragged={dnd.drag.booking?.id === b.id}
                    />
                  );
                }
                return seatCell(seat);
              })}
            </div>
          </div>
        )}
      </div>
    );
  }, [requestNewBooking, nowRowRef, block, unblock, toggleImmediate, onOpenNewBooking, currentDateStr, searchActive, searchLower, loading, activeBookings, overrides, immediateSlots, onToggleImmediate, isToday, activeSlots, onOverride, onMoveBooking, dnd, nowIdx, draftPick, onCloseFromSlot]);

  // A closure row stands in for every slot it covers: the clock boxes stack
  // down the time gutter so the grid still lines up, and one coral card fills
  // the seat column. Bookings already in the diary when the closure was saved
  // stay visible inside it, hazard-framed and still draggable — staff decide
  // what happens to them, nothing is moved or cancelled automatically.
  const renderClosure = useCallback((closure, slots, isLast) => {
    const clashes = bookingsInClosure(activeBookings, closure, activeSlots);
    // A closure swallows the slots it covers, so the "now" marker has to move
    // onto this row when the current half hour is one of them — otherwise
    // today's calendar loses its "you are here" anchor, and the mount effect's
    // scroll-to-now has no element to aim at.
    const isNow = nowIdx >= 0 && slots.includes(activeSlots[nowIdx]);

    return (
      <div
        key={`closure-${closure.id}`}
        ref={isNow ? nowRowRef : undefined}
        className={[
          "relative flex flex-col gap-1.5 md:gap-2 p-2 md:p-[10px_14px] bg-brand-coral/[0.06]",
          isLast ? "" : "border-b border-[#F1F3F5]",
        ].filter(Boolean).join(" ")}
      >
        {isNow && (
          <>
            <span
              className="pointer-events-none absolute inset-y-0 left-0 w-[3px] bg-brand-teal z-[1]"
              aria-hidden="true"
            />
            <span aria-current="time" className="pointer-events-none absolute top-0 left-0 z-10 inline-flex items-center rounded-br-lg bg-brand-teal-dark px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-white shadow-sm">
              Now
            </span>
          </>
        )}
        <div className="grid grid-cols-[64px_1fr] md:grid-cols-[80px_1fr] gap-2 md:gap-3 items-stretch">
          <div className="flex flex-col gap-1.5">
            {/* Each covered slot keeps exactly the height it would have had
                with seats in it, so a closure occupies the space its
                appointments would have and the day doesn't visually shrink.
                Mirrors the seat grid below: stacked (76 + 8 gap + 76) until
                md, then one seat tall side by side. */}
            {slots.map((slot) => (
              <div
                key={slot}
                className="flex-1 min-h-[160px] md:min-h-[76px] lg:min-h-[80px] flex items-center justify-center rounded-tile border border-brand-coral/30 bg-white/70 px-1 py-1.5"
              >
                <span className="text-body md:text-sm font-bold tabular-nums leading-none text-brand-coral-text">
                  {formatSlotLabel(slot)}
                </span>
              </div>
            ))}
          </div>

          <ClosureCard
            closure={closure}
            slots={slots}
            onReopen={onReopenClosure ? () => onReopenClosure(closure) : undefined}
            onEditReason={
              onEditClosureReason ? () => onEditClosureReason(closure) : undefined
            }
          >
            {clashes.map((b) => (
              <NeedsAttentionFrame key={b.id}>
                <BookingCardNew
                  requestNewBooking={requestNewBooking}
                  booking={b}
                  draggable={!!onMoveBooking}
                  onDragStart={onMoveBooking ? dnd.onCardDragStart : undefined}
                  onDragEnd={onMoveBooking ? dnd.onCardDragEnd : undefined}
                  isBeingDragged={dnd.drag.booking?.id === b.id}
                />
              </NeedsAttentionFrame>
            ))}
          </ClosureCard>
        </div>
      </div>
    );
  }, [requestNewBooking, nowRowRef, activeBookings, activeSlots, onReopenClosure, onEditClosureReason, onMoveBooking, dnd, nowIdx]);

  return (
    <div>
      {prompt}
      {rows.map((row) =>
        row.type === "closure"
          ? renderClosure(row.closure, row.slots, row.isLast)
          : renderSlot(row.slot, row.index, row.seatStates, row.isLast),
      )}
    </div>
  );
}
