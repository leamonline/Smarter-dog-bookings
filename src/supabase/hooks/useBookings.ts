import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import {
  saveStaffRescheduleEdit,
  staffRescheduleNotificationsEnabled,
} from "../staffRescheduleNotification";
import { supabase } from "../client";
import { CHANNELS, uniqueChannelName } from "../realtimeChannels";
import { takeBootPrefetch } from "../bootPrefetch.js";
import { fetchBookingsWeek } from "../queries/bootQueries.js";
import { registerResume } from "../refreshOnResume.js";
import { dbBookingsToArray, toDateStr } from "../transforms";
import { londonDateStr } from "../../engine/londonTime";
import { releasesHeldNotice } from "../../engine/collectionNotice";
import type { DbBookingRow } from "../transforms";
import { createStaffBookingGroup } from "../rpc";
import type { StaffBookingGroupRow } from "../rpc";
import { BOOKING_STATUS } from "../../constants/salon";
import { isCapacityRejection } from "../../engine/capacity";
import { isExpectedRefusal } from "../../engine/expectedRefusal";
import { logger } from "../../lib/logger";
import type { RealtimePostgresChangesPayload } from "@supabase/supabase-js";
import type { Booking, BookingsByDate } from "../../types/index";

// The dogs/humans maps are exactly what the transform consumes; naming
// them here keeps the hook's contract identical to dbBookingsToArray's.
type DogsById = Parameters<typeof dbBookingsToArray>[1];
type HumansById = Parameters<typeof dbBookingsToArray>[2];

/**
 * A booking as the New Booking modal hands it over: the app Booking fields it
 * fills, plus the snake_case write-only flags the insert path reads.
 */
export type StaffBookingInput = Partial<Booking> &
  Pick<Booking, "slot" | "size" | "service" | "dogName"> & {
    group_id?: string | null;
    staff_capacity_override?: boolean;
    notify_human_ids?: string[];
    confirmation_channel?: string;
    whatsapp_conversation_id?: string;
  };

/** An edited booking; the reschedule/edit flows may set the snake_case override flag. */
export type StaffBookingUpdate = Booking & {
  staff_capacity_override?: boolean;
  _notifyReschedule?: boolean;
  _cancellationCause?: "customer" | "salon";
  /**
   * The app-level fields this update means to change (e.g. `["status"]`).
   * When present the write is limited to them. Callers that re-send a booking
   * they have been holding (an Undo toast, a Retry) must pass it: their
   * snapshot can be older than this device's own row.
   */
  _changedFields?: string[];
};

// App field → bookings column, for `_changedFields`. Every column
// `updateBooking` can write has a name here, so a name that is missing has no
// column of its own: it is in-memory state (`reminderState`) or is written
// through an explicit marker (`_confirmArrival`).
const FIELD_COLUMNS: Record<string, string> = {
  status: "status",
  slot: "slot",
  service: "service",
  addons: "addons",
  pickupBy: "pickup_by_id",
  _pickupById: "pickup_by_id",
  payment: "payment",
  depositAmount: "deposit_amount",
  depositMethod: "deposit_method",
  paymentMethod: "payment_method",
  paidAmount: "paid_amount",
  priceOverride: "price_override",
  cancelReason: "cancel_reason",
  _cancellationCause: "cancellation_cause",
  confirmed: "confirmed",
};

function sameColumnValue(a: unknown, b: unknown): boolean {
  if (a == null && b == null) return true;
  if (a == null || b == null) return false;
  if (Array.isArray(a) || Array.isArray(b)) return JSON.stringify(a) === JSON.stringify(b);
  // numeric columns can arrive as strings
  if (typeof a === "number" || typeof b === "number") return Number(a) === Number(b);
  return a === b;
}

/**
 * Cut a full column set down to what this update should actually write, so a
 * save never carries columns it did not mean to touch. Without this a status
 * tap on one device wrote its old "unpaid" over a payment just taken on
 * another: every column went out, every time, matched by id alone.
 *
 * Named fields win. Otherwise only columns that differ from the row this
 * device holds are sent; with no row to compare against, everything is.
 */
export function columnsToWrite<T extends Record<string, unknown>>(
  columns: T,
  currentRow: Record<string, unknown> | null,
  changedFields: string[] | undefined,
  dateMoved: boolean,
): Partial<T> {
  // Named fields are a promise about what this update touches, and the write
  // keeps to it. A name with no column adds nothing: falling back to a full
  // comparison there let a held snapshot's old payment through (Confirm names
  // `reminderState`, which is not a column).
  if (changedFields !== undefined) {
    const keep = new Set(changedFields.map((field) => FIELD_COLUMNS[field]).filter(Boolean));
    if (dateMoved) keep.add("booking_date");
    return Object.fromEntries(Object.entries(columns).filter(([column]) => keep.has(column))) as Partial<T>;
  }
  if (!currentRow) return columns;
  return Object.fromEntries(
    Object.entries(columns).filter(([column, value]) => !sameColumnValue(value, currentRow[column])),
  ) as Partial<T>;
}

export interface UseBookingsOptions {
  onError?: (message: string) => void;
  onReadyForPickup?: (booking: Booking) => void;
}

export type RemoveBookingResult =
  | { success: true; removed?: Booking | null }
  | { success: false; error: string };

export type FetchBookingForVisitResult =
  | { ok: true; booking: Booking }
  | { ok: false; error: string };

/**
 * The INSERT column shape both write paths build. StaffBookingGroupRow is
 * the RPC's row contract; the single insert additionally needs the date,
 * and both always carry a concrete size.
 */
type StaffInsertPayload = StaffBookingGroupRow & { booking_date: string; size: string };

/** A raw Postgres error as supabase-js surfaces it. */
interface PostgrestErrorLike {
  code?: string;
  message?: string;
  details?: string | null;
}

/** Realtime `old` is only the primary key without REPLICA IDENTITY FULL, so both sides are partial. */
type BookingPayload = RealtimePostgresChangesPayload<Record<string, unknown>>;

// Translate a raw Postgres error from the STAFF booking insert into copy a
// groomer can act on. Staff bypass the calendar + pregnancy gates (is_staff()),
// so the realistic late failure is a capacity (2-2-1) or duplicate-slot race:
// the client preflights capacity and a staff override is stamped when they
// confirm one, so a DB rejection here means another booking landed first.
// Anything unmapped falls through to the raw message — never swallowed — so an
// unmapped failure can't be mistaken for success upstream.
function friendlyBookingError(err: PostgrestErrorLike | null | undefined): string {
  const code = err?.code;
  const raw = err?.message || "";
  if (code === "23505") {
    return "That dog is already booked at that time — refresh to see the latest.";
  }
  if (isCapacityRejection(raw)) {
    return "That slot just filled up — please pick another time.";
  }
  return raw || "Couldn't save the booking — please try again.";
}

// A refusal (capacity, calendar, pregnancy, booking_not_cancellable and the
// other named rules) is the database doing its job: the person is told why and
// carries on, so it is not sent to Sentry as an error. Anything else (RLS, a
// bad payload, an outage) still is. The list lives in engine/expectedRefusal.
function logBookingFailure(
  message: string,
  err: PostgrestErrorLike | null | undefined,
  op: string,
) {
  const tags = { hook: "useBookings", op };
  if (isExpectedRefusal(err)) {
    logger.warn(message, { tags, extra: { code: err?.code } });
    return;
  }
  logger.error(message, err, { tags });
}

// Map a modal-built booking to the bookings INSERT column shape. Shared by
// the single insert (addBooking) and the atomic group path (addBookingGroup)
// so the two can't drift.
function toInsertPayload(
  dateStr: string,
  booking: StaffBookingInput,
  dogId: string,
  pickupHumanId: string | null | undefined,
): StaffInsertPayload {
  return {
    booking_date: dateStr,
    slot: booking.slot,
    dog_id: dogId,
    size: booking.size,
    service: booking.service,
    status: booking.status || BOOKING_STATUS.BOOKED,
    addons: booking.addons || [],
    pickup_by_id: pickupHumanId || null,
    payment: booking.payment || "Due at Pick-up",
    confirmed: booking.confirmed ?? false,
    ...(booking.group_id ? { group_id: booking.group_id } : {}),
    ...(booking.staff_capacity_override ? { staff_capacity_override: true } : {}),
    // Explicit notification recipients (owner + chosen trusted humans).
    // Omitted when only the owner is selected — the notify functions then
    // fall back to the dog owner (the default for every other booking).
    ...(booking.notify_human_ids?.length
      ? { notify_human_ids: booking.notify_human_ids }
      : {}),
    // Staff confirmation choice from the New Booking dialog
    // ('auto' | 'whatsapp' | 'sms' | 'email' | 'none'). Omitted when unset
    // so the column DEFAULT 'auto' applies — the behaviour every other
    // insert path (customer RPC, AI agent) keeps.
    ...(booking.confirmation_channel
      ? { confirmation_channel: booking.confirmation_channel }
      : {}),
    // Book from Inbox: the WhatsApp chat the booking was made from. The chat
    // shows a staff note for it, and the booking links back to the chat.
    ...(booking.whatsapp_conversation_id
      ? { whatsapp_conversation_id: booking.whatsapp_conversation_id }
      : {}),
  };
}

// Exported for useInboxDiaryData, which groups its own (dogs/humans-map-free)
// booking rows by date the same way — keeps the grouping in one place rather
// than re-deriving it for a second range.
export function groupBookingsByDate(
  rows: DbBookingRow[],
  dogsById: DogsById,
  humansById: HumansById,
): BookingsByDate {
  const transformed = dbBookingsToArray(rows, dogsById, humansById);
  const grouped: BookingsByDate = {};

  for (let i = 0; i < transformed.length; i++) {
    const dateKey = rows[i].booking_date;
    if (!grouped[dateKey]) grouped[dateKey] = [];
    grouped[dateKey].push(transformed[i]);
  }

  return grouped;
}

// Online-only hook. Offline mode is served by useOfflineState upstream
// (useBookingActions picks offline.* when !supabase), so the !supabase
// branches here are defensive — the app never drives them.
export function useBookings(
  weekStart: Date | null | undefined,
  dogsById: DogsById,
  humansById: HumansById,
  { onError, onReadyForPickup }: UseBookingsOptions = {},
) {
  // Raw DB rows for the current week are the single source of truth.
  // `bookingsByDate` is DERIVED from them + the dogs/humans maps, so:
  //   - the schedule paints as soon as the rows arrive (names fall back
  //     to the booking's *_snapshot columns until the join resolves), and
  //   - names + owner ids re-resolve automatically as the paginated
  //     dogs/humans maps fill in, WITHOUT re-fetching the week.
  // Previously the fetch effect depended on the map identities, so
  // ensureDogsByIds/ensureHumansByIds growing the maps re-ran it and
  // re-pulled the whole week 1-2 extra times — and it blocked the first
  // fetch until both maps were populated (a load waterfall).
  const [rows, setRows] = useState<DbBookingRow[] | null>(null);
  const [loading, setLoading] = useState(true);
  // A search deep link checks the diary during the first render of a new
  // week, before the fetch effect can mark it busy. Never present last
  // week's rows as a settled answer for the newly selected week.
  const [settledWeek, setSettledWeek] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const onErrorRef = useRef(onError);
  useEffect(() => { onErrorRef.current = onError; }, [onError]);

  const onReadyForPickupRef = useRef(onReadyForPickup);
  useEffect(() => { onReadyForPickupRef.current = onReadyForPickup; }, [onReadyForPickup]);

  // Latest raw rows, readable from callbacks without re-creating them.
  const rowsRef = useRef(rows);
  useEffect(() => { rowsRef.current = rows; }, [rows]);

  // A "ready for collection" notice is held back while another of the owner's
  // dogs is still in the salon, and nothing stores it. So when the booking
  // that was holding it leaves (cancelled, no-show, collected, moved, deleted)
  // re-open the notice for the owner's Ready dog. The modal re-checks the
  // owner's day itself and simply holds again if another dog is still in.
  const ownerOfRow = useCallback(
    (row: DbBookingRow): string | null =>
      (row.dog_id ? dogsById?.[row.dog_id]?.human_id : null) ?? null,
    [dogsById],
  );

  const reopenHeldNotice = useCallback(
    (left: DbBookingRow) => {
      const ownerId = ownerOfRow(left);
      if (!ownerId) return;
      const sibling = (rowsRef.current ?? []).find(
        (r) =>
          r.id !== left.id &&
          r.status === BOOKING_STATUS.READY_FOR_COLLECTION &&
          r.booking_date === left.booking_date &&
          ownerOfRow(r) === ownerId,
      );
      if (!sibling) return;
      const booking = dbBookingsToArray([sibling], dogsById, humansById)[0];
      if (booking) onReadyForPickupRef.current?.(booking);
    },
    [dogsById, humansById, ownerOfRow],
  );

  useEffect(() => {
    if (!supabase || !weekStart) {
      setRows(null);
      setLoading(false);
      return;
    }

    // Narrowed once here; the nested async function and cleanup below would
    // otherwise lose the null checks.
    const client = supabase;
    const controller = new AbortController();

    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 6);
    const startStr = toDateStr(weekStart);
    const endStr = toDateStr(weekEnd);
    const inRange = (d: unknown): d is string => typeof d === "string" && d >= startStr && d <= endStr;

    async function fetchBookings() {
      setLoading(true);
      setError(null);

      // Consume the boot prefetch when one is in flight for this exact
      // week (primed by useAuth alongside the staff-profile fetch);
      // otherwise run the same query ourselves, as before.
      const { data, error: err } = await (takeBootPrefetch("bookingsWeek", {
        startStr,
      }) ?? fetchBookingsWeek(client, startStr, endStr, controller.signal));

      if (controller.signal.aborted) return;
      setSettledWeek(startStr);

      if (err) {
        setError(err.message);
        // Keep the last confirmed schedule visible when a refresh fails.
        // On the initial fetch rows is still null, so the derived view remains
        // naturally empty while the error and retry state are exposed.
        setLoading(false);
        return;
      }

      setRows((data || []) as DbBookingRow[]);
      setLoading(false);
    }

    fetchBookings();

    // Realtime keeps the raw rows in sync within the current week; the
    // memo below re-derives the grouped/transformed view. Handlers only
    // need the row + the week range now — no transform or dogs/humans
    // lookup here (that moved into the memo).
    const channel = client
      .channel(uniqueChannelName(CHANNELS.bookingsRealtime))
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "bookings" },
        (payload: BookingPayload) => {
          const newRow = payload.new as DbBookingRow;
          if (!inRange(newRow?.booking_date)) return;
          setRows((prev) => {
            const base = prev || [];
            const existing = base.find((r) => r.id === newRow.id);
            // Realtime payloads omit the notification_log embed; keep the
            // one we already fetched so reminderState survives the patch.
            const merged = existing?.notification_log
              ? { ...newRow, notification_log: existing.notification_log }
              : newRow;
            return base.some((r) => r.id === newRow.id)
              ? base.map((r) => (r.id === newRow.id ? merged : r))
              : [...base, merged];
          });
        },
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "bookings" },
        (payload: BookingPayload) => {
          const newRow = payload.new as DbBookingRow;
          const oldRow = payload.old as Partial<DbBookingRow>;
          const id = newRow?.id ?? oldRow?.id;
          if (!id) return;
          setRows((prev) => {
            const base = prev || [];
            // Moved outside the visible week → drop it.
            if (!inRange(newRow?.booking_date)) {
              return base.filter((r) => r.id !== id);
            }
            const existing = base.find((r) => r.id === id);
            const merged = existing?.notification_log
              ? { ...newRow, notification_log: existing.notification_log }
              : newRow;
            return base.some((r) => r.id === id)
              ? base.map((r) => (r.id === id ? merged : r))
              : [...base, merged];
          });
        },
      )
      .on(
        "postgres_changes",
        { event: "DELETE", schema: "public", table: "bookings" },
        (payload: BookingPayload) => {
          const id = (payload.old as Partial<DbBookingRow>)?.id;
          if (!id) return;
          setRows((prev) => (prev || []).filter((r) => r.id !== id));
        },
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "notification_log" },
        (payload: RealtimePostgresChangesPayload<Record<string, unknown>>) => {
          // Reminder sends write notification_log, not bookings. Re-pull the
          // week (which embeds notification_log) so reminderState re-derives.
          // Reminder events are rare, so a full refetch is acceptable.
          const newLog = payload.new as { trigger_type?: string };
          const oldLog = payload.old as { trigger_type?: string };
          const triggerType = newLog?.trigger_type ?? oldLog?.trigger_type;
          if (triggerType === "reminder") refetch();
        },
      )
      .subscribe();

    return () => {
      controller.abort();
      client.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- refetch is a stable useCallback([]) ref, so it needn't be a dep; the effect already re-subscribes on refreshKey, which refetch bumps
  }, [weekStart, refreshKey]);

  // Derived view. Recomputes when the rows change OR when the dogs/humans
  // maps change — the latter re-resolves names without a network round
  // trip, which is what lets us drop the maps from the fetch effect.
  const bookingsByDate = useMemo(
    () => groupBookingsByDate(rows || [], dogsById, humansById),
    [rows, dogsById, humansById],
  );

  const addBooking = useCallback(
    async (dateStr: string, booking: StaffBookingInput): Promise<Booking | StaffBookingInput | null> => {
      if (!supabase) return booking;

      setError(null);

      const dogId =
        booking._dogId ||
        Object.values(dogsById || {}).find((d) => d.name === booking.dogName)
          ?.id;

      if (!dogId) {
        const message = `Dog not found for booking: ${booking.dogName}`;
        logger.error(message, undefined, {
          tags: { hook: "useBookings", op: "addBooking" },
          extra: { dogName: booking.dogName },
        });
        setError(message);
        onErrorRef.current?.(message);
        return null;
      }

      const pickupHumanId =
        booking._pickupById ||
        (booking.pickupBy
          ? Object.values(humansById || {}).find(
              (h) => h.fullName === booking.pickupBy,
            )?.id
          : null);

      const insertPayload = toInsertPayload(dateStr, booking, dogId, pickupHumanId);

      // Optimistic: insert a RAW row keyed by a client-generated id that we
      // ALSO send to the DB, so the row's id stays stable across the
      // optimistic insert, the server response, AND the realtime INSERT
      // echo. With a temp id the echo (carrying the server id) couldn't be
      // matched to the optimistic row and got appended as a duplicate —
      // which made two-dog group bookings briefly show doubled until a
      // manual refetch. Always a FRESH uuid (never booking.id) so a flow
      // prefilled from a persisted booking can't cause a PK collision.
      const newId = crypto.randomUUID();
      const rowPayload = { id: newId, ...insertPayload };
      // The optimistic row needs the transform's full shape; the DB payload
      // stays exactly what the insert contract sends.
      setRows((prev) => [...(prev || []), { group_id: null, ...rowPayload } as DbBookingRow]);

      const { data: inserted, error: err } = await supabase
        .from("bookings")
        .insert(rowPayload)
        .select("*")
        .single();
      const data = inserted as DbBookingRow | null;

      if (err) {
        setRows((prev) => (prev || []).filter((r) => r.id !== newId));
        logBookingFailure("Failed to add booking", err, "addBooking");
        const friendly = friendlyBookingError(err);
        setError(friendly);
        onErrorRef.current?.(friendly);
        return null;
      }

      if (!data) return null;
      setRows((prev) => (prev || []).map((r) => (r.id === newId ? data : r)));

      return dbBookingsToArray([data], dogsById, humansById)[0];
    },
    [dogsById, humansById],
  );

  // Atomic multi-dog save for one date (AUDIT-3). The single-insert path
  // above saves each dog independently, so a mid-group rejection (capacity
  // race, duplicate) used to leave a partial booking behind. This path sends
  // the whole group to create_staff_booking_group — all rows insert in one
  // transaction, so a rejection on any dog rolls back every dog and the
  // caller gets one clear error. Same contract as addBooking: resolves to
  // the saved bookings, or null on a DB rejection.
  const addBookingGroup = useCallback(
    async (dateStr: string, bookings: StaffBookingInput[]): Promise<Booking[] | StaffBookingInput[] | null> => {
      if (!supabase) return bookings;

      setError(null);

      const payloads: Array<StaffInsertPayload & { id: string }> = [];
      for (const booking of bookings) {
        const dogId =
          booking._dogId ||
          Object.values(dogsById || {}).find((d) => d.name === booking.dogName)
            ?.id;

        if (!dogId) {
          const message = `Dog not found for booking: ${booking.dogName}`;
          logger.error(message, undefined, {
            tags: { hook: "useBookings", op: "addBookingGroup" },
            extra: { dogName: booking.dogName },
          });
          setError(message);
          onErrorRef.current?.(message);
          return null;
        }

        const pickupHumanId =
          booking._pickupById ||
          (booking.pickupBy
            ? Object.values(humansById || {}).find(
                (h) => h.fullName === booking.pickupBy,
              )?.id
            : null);

        // Fresh client id per row (same reasoning as addBooking): the RPC
        // inserts with these ids, so the optimistic rows, the returned rows
        // AND the realtime INSERT echoes all match in place.
        payloads.push({
          id: crypto.randomUUID(),
          ...toInsertPayload(dateStr, booking, dogId, pickupHumanId),
        });
      }

      // Optimistic: the whole group appears at once.
      setRows((prev) => [
        ...(prev || []),
        ...payloads.map((p) => ({ group_id: null, ...p }) as DbBookingRow),
      ]);

      const { data: created, error: err } = await createStaffBookingGroup(supabase, {
        bookingDate: dateStr,
        bookings: payloads,
      });
      const data = (created ?? []) as DbBookingRow[];

      if (err) {
        const ids = new Set(payloads.map((p) => p.id));
        setRows((prev) => (prev || []).filter((r) => !ids.has(r.id)));
        logBookingFailure("Failed to add booking group", err, "addBookingGroup");
        const friendly = friendlyBookingError(err);
        setError(friendly);
        onErrorRef.current?.(friendly);
        return null;
      }

      const byId = new Map(data.map((r) => [r.id, r]));
      setRows((prev) => (prev || []).map((r) => byId.get(r.id) || r));

      return dbBookingsToArray(data, dogsById, humansById);
    },
    [dogsById, humansById],
  );

  const removeBooking = useCallback(
    async (_dateStr: string, bookingId: string): Promise<RemoveBookingResult> => {
      if (!supabase) return { success: true };

      setError(null);

      // Snapshot the raw row for rollback, then remove optimistically. Held in
      // an object because the updater runs synchronously in React's queue
      // and TypeScript can't see the assignment through the closure.
      const snapshot: { row: DbBookingRow | null } = { row: null };
      setRows((prev) => {
        const base = prev || [];
        snapshot.row = base.find((r) => r.id === bookingId) || null;
        return base.filter((r) => r.id !== bookingId);
      });

      const { error: err } = await supabase
        .from("bookings")
        .delete()
        .eq("id", bookingId);

      // Read only after the await: React runs the updater when it flushes,
      // which is before the network round-trip resolves.
      const removedRow = snapshot.row;

      if (err) {
        if (removedRow) setRows((prev) => [...(prev || []), removedRow]);
        logger.error("Failed to remove booking", err, {
          tags: { hook: "useBookings", op: "removeBooking" },
        });
        setError(err.message);
        onErrorRef.current?.(err.message);
        return { success: false, error: err.message };
      }

      const removed = removedRow
        ? dbBookingsToArray([removedRow], dogsById, humansById)[0]
        : null;
      if (
        removedRow &&
        releasesHeldNotice(
          { status: removedRow.status, ownerId: ownerOfRow(removedRow), date: removedRow.booking_date },
          null,
        )
      ) {
        reopenHeldNotice(removedRow);
      }
      return { success: true, removed };
    },
    [dogsById, humansById, ownerOfRow, reopenHeldNotice],
  );

  const updateBooking = useCallback(
    async (updatedBooking: StaffBookingUpdate, _fromDateStr: string, toDateStrValue: string): Promise<Booking | null> => {
      if (!supabase) return updatedBooking;

      const pickupHumanId =
        updatedBooking._pickupById ||
        (updatedBooking.pickupBy
          ? Object.values(humansById || {}).find(
              (h) => h.fullName === updatedBooking.pickupBy,
            )?.id
          : null);

      const allColumns = {
        booking_date: toDateStrValue,
        slot: updatedBooking.slot,
        service: updatedBooking.service,
        addons: updatedBooking.addons || [],
        pickup_by_id: pickupHumanId || null,
        payment: updatedBooking.payment || "Due at Pick-up",
        deposit_amount: updatedBooking.depositAmount ?? null,
        ...(updatedBooking.depositMethod !== undefined
          ? { deposit_method: updatedBooking.depositMethod }
          : {}),
        // Payment ledger (improvement #3): round-trip method + amount; paid_at is
        // trigger-stamped/cleared on the payment transition. Mark-paid sets these
        // on the in-memory booking; normal edits write back the current values.
        payment_method: updatedBooking.paymentMethod ?? null,
        paid_amount: updatedBooking.paidAmount ?? null,
        // This booking's one-off agreed price. Explicitly null when the
        // edited price matches the dog's usual/guide price, so clearing an
        // old override round-trips.
        price_override: updatedBooking.priceOverride ?? null,
        status: updatedBooking.status || BOOKING_STATUS.BOOKED,
        // Round-trips the cancellation reason so the Today view's "Didn't show"
        // action can persist cancel_reason='No-show' through this same path.
        // Normal edits write back the booking's current value (usually null).
        cancel_reason: updatedBooking.cancelReason ?? null,
        ...(updatedBooking._cancellationCause ? { cancellation_cause: updatedBooking._cancellationCause } : {}),
        confirmed: updatedBooking.confirmed ?? false,
      };
      const currentRow =
        (rowsRef.current ?? []).find((r) => r.id === updatedBooking.id) ?? null;
      const updatePayload = {
        ...columnsToWrite(
          allColumns,
          currentRow as Record<string, unknown> | null,
          updatedBooking._changedFields,
          _fromDateStr !== toDateStrValue,
        ),
        // Everything below is explicit intent and is always written.
        // Reschedule / Edit flows that override capacity flip
        // this flag on the in-memory booking before calling onUpdate.
        // Mirrors the insert path: trigger validates and stamps _by/_at.
        ...(updatedBooking.staff_capacity_override
          ? { staff_capacity_override: true }
          : updatedBooking.staffCapacityOverride
            ? { staff_capacity_override: true }
            : {}),
        // Staff confirmation (Daily Brief "Confirm"). Written ONLY on the
        // explicit marker so ordinary edits never touch the confirmation pair
        // — a customer's WhatsApp confirm (source 'customer') must survive
        // every unrelated save. mark_reminder_confirmed() later overwrites a
        // 'staff' stamp when the customer really confirms.
        ...(updatedBooking._confirmArrival
          ? {
              reminder_confirmed_at: new Date().toISOString(),
              reminder_confirmed_source: "staff",
              // A staff Confirm advances the lifecycle the same way a customer
              // reply does, under the same two guards as
              // mark_reminder_confirmed(): only out of Booked, and only for a
              // booking that has not already happened.
              //
              // Only out of Booked, because staff also press Confirm on a dog
              // already in the salon, and Reconfirmed ranks BELOW Arrived — the
              // lifecycle trigger would clear checked_in_at and lose the
              // arrival time. Only today or later, because confirming an
              // appointment that is already over is closing paperwork, not a
              // statement that the dog is coming.
              ...(( updatedBooking.status || BOOKING_STATUS.BOOKED) === BOOKING_STATUS.BOOKED
                && toDateStrValue >= londonDateStr()
                ? { status: BOOKING_STATUS.RECONFIRMED }
                : {}),
            }
          : {}),
        // Undo of a staff confirmation (mis-tap). Clears the pair — but only
        // through the staff-source guard below, so a customer confirmation
        // that raced in is never wiped.
        ...(updatedBooking._unconfirmArrival
          ? {
              reminder_confirmed_at: null,
              reminder_confirmed_source: null,
            }
          : {}),
      };

      // Undoing a staff Confirm puts Booked back only while the booking is
      // still Reconfirmed. If the dog has arrived in the meantime, the undo
      // clears the confirmation and leaves the arrival alone. This local check
      // only saves a write that is bound to miss: the UPDATE below re-checks
      // the saved status itself, because this device's copy can be behind.
      if (
        updatedBooking._unconfirmArrival
        && "status" in updatePayload
        && currentRow
        && currentRow.status !== BOOKING_STATUS.RECONFIRMED
      ) {
        delete (updatePayload as { status?: string }).status;
      }

      // Nothing differs from the row this device holds: there is nothing to
      // write, and an empty UPDATE is not worth a round trip.
      if (currentRow && Object.keys(updatePayload).length === 0) {
        return dbBookingsToArray([currentRow], dogsById, humansById)[0];
      }

      // Optimistic: patch the raw row (incl. booking_date, so a move to
      // another day regroups automatically). Snapshot the previous row
      // for rollback + the ready-for-pickup transition check.
      const snapshot: { row: DbBookingRow | null } = { row: null };
      setRows((prev) => {
        const base = prev || [];
        snapshot.row = base.find((r) => r.id === updatedBooking.id) || null;
        return base.map((r) =>
          r.id === updatedBooking.id ? { ...r, ...updatePayload } : r,
        );
      });

      const client = supabase;
      const expectedRevision = updatedBooking.staffRevision;
      const isVersioned = expectedRevision !== undefined;
      const staffConfirmationStamp = updatedBooking._staffConfirmationStamp;
      const sendUpdate = (payload: typeof updatePayload, confirmationOnly = false) => {
        let updateQuery = client
          .from("bookings")
          .update(payload)
          .eq("id", updatedBooking.id);
        // Unconfirm only ever clears a STAFF stamp: if the customer's own
        // confirmation landed in between, this matches 0 rows and .single()
        // errors — the rollback below then restores the local row untouched.
        if (isVersioned && !confirmationOnly) {
          updateQuery = updateQuery.eq("staff_revision", expectedRevision);
        }
        if (updatedBooking._unconfirmArrival) {
          updateQuery = updateQuery.eq("reminder_confirmed_source", "staff");
          if (isVersioned && staffConfirmationStamp) {
            updateQuery = updateQuery.eq("reminder_confirmed_at", staffConfirmationStamp);
          }
        }
        return updateQuery;
      };

      const notifyAppointmentEdit = updatedBooking._notifyReschedule === true && staffRescheduleNotificationsEnabled() &&
        !updatedBooking._confirmArrival && !updatedBooking._unconfirmArrival &&
        ((updatePayload.booking_date !== undefined && updatePayload.booking_date !== (currentRow?.booking_date ?? _fromDateStr)) ||
         (updatePayload.slot !== undefined && updatePayload.slot !== currentRow?.slot));
      const noticeOperationId = notifyAppointmentEdit ? crypto.randomUUID() : null;

      // An Undo that puts Booked back asks the database to do so only while
      // the saved row is still Reconfirmed, in the same UPDATE. A check-in
      // made on another device that has not reached this one yet must not be
      // overwritten: the lifecycle trigger would clear checked_in_at. When no
      // row matches, the booking has moved on (or the customer confirmed), so
      // the Undo retries clearing only the confirmation, under the same
      // staff-source guard, and the newer status stands.
      const restoresBooked = Boolean(updatedBooking._unconfirmArrival) && "status" in updatePayload;
      let response = noticeOperationId
        ? isVersioned
          ? await saveStaffRescheduleEdit(noticeOperationId, updatedBooking.id, expectedRevision, updatePayload)
          : { data: null, error: { message: "Refresh the booking before rescheduling it." } }
        : restoresBooked
        ? await sendUpdate(updatePayload)
          .eq("status", BOOKING_STATUS.RECONFIRMED)
          .select("*")
          .maybeSingle()
        : isVersioned
          ? await sendUpdate(updatePayload).select("*").maybeSingle()
          : await sendUpdate(updatePayload).select("*").single();
      if (!noticeOperationId && restoresBooked && !response.error && !response.data) {
        const confirmationOnly = { ...updatePayload };
        delete (confirmationOnly as { status?: string }).status;
        if (!isVersioned) {
          response = await sendUpdate(confirmationOnly, true).select("*").single();
        } else if (staffConfirmationStamp) {
          response = await sendUpdate(confirmationOnly, true).select("*").maybeSingle();
        }
      }
      const { data: updated, error: err } = response;
      const data = updated as DbBookingRow | null;
      // Read only after the await, for the same reason as removeBooking.
      const prevRow = snapshot.row;

      if (err || !data) {
        if (prevRow) {
          setRows((prev) => (prev || []).map((r) =>
            r.id === prevRow.id && r.staff_revision === prevRow.staff_revision ? prevRow : r,
          ));
        }
        if (isVersioned && !err) {
          const latest = await client.from("bookings").select("*").eq("id", updatedBooking.id).maybeSingle();
          const saved = latest.data;
          if (saved) {
            setRows((prev) => (prev || []).map((r) =>
              r.id === saved.id && (r.staff_revision ?? -1) <= saved.staff_revision ? { ...r, ...saved } : r,
            ));
          }
          const changed = saved && currentRow ? [
            saved.status !== currentRow.status ? "status" : null,
            saved.payment !== currentRow.payment || saved.payment_method !== currentRow.payment_method ||
              saved.paid_amount !== currentRow.paid_amount ? "payment" : null,
            saved.booking_date !== currentRow.booking_date || saved.slot !== currentRow.slot ? "appointment time" : null,
          ].filter(Boolean) : [];
          const detail = changed.length ? ` Changes include ${changed.join(", ")}.` : "";
          onErrorRef.current?.(`This booking changed before your update could be saved.${detail} Review the latest booking before trying again.`);
        } else {
          logBookingFailure("Failed to update booking", err, "updateBooking");
          onErrorRef.current?.(err?.message ?? "Couldn't save the booking — please try again.");
        }
        return null;
      }

      setRows((prev) => (prev || []).map((r) =>
        r.id === data.id && (r.staff_revision ?? -1) <= (data.staff_revision ?? -1) ? { ...r, ...data } : r,
      ));

      const persisted = dbBookingsToArray([data], dogsById, humansById)[0];
      if (persisted && noticeOperationId && "hasNotice" in response && response.hasNotice) {
        persisted._rescheduleNotificationOperationId = noticeOperationId;
      }

      // Fire the staff "ready for collection" prompt only on the actual
      // transition into Ready (not on edits to an already-Ready booking,
      // and not on undo, which sets status back to the previous value).
      if (
        !updatedBooking._skipCollectionPrompt &&
        prevRow?.status !== BOOKING_STATUS.READY_FOR_COLLECTION &&
        persisted.status === BOOKING_STATUS.READY_FOR_COLLECTION
      ) {
        onReadyForPickupRef.current?.(persisted);
      }

      // The other direction: this booking may have been what was holding a
      // sibling's notice back (see reopenHeldNotice). Deliberately NOT gated
      // on _skipCollectionPrompt: that flag only says "don't open THIS
      // booking's own prompt", and Today's check-out (collectWithPayment) sets
      // it on every collection, which is exactly when a sibling's held notice
      // should be released.
      if (
        prevRow &&
        releasesHeldNotice(
          { status: prevRow.status, ownerId: ownerOfRow(prevRow), date: prevRow.booking_date },
          { status: data.status, ownerId: ownerOfRow(data), date: data.booking_date },
        )
      ) {
        reopenHeldNotice(prevRow);
      }

      return persisted;
    },
    [dogsById, humansById, ownerOfRow, reopenHeldNotice],
  );

  const fetchBookingHistoryForDog = useCallback(async (dogId: string): Promise<Array<Booking & { date: string }>> => {
    if (!supabase) return [];

    const { data: history, error: err } = await supabase
      .from("bookings")
      .select("*")
      .eq("dog_id", dogId)
      .order("booking_date", { ascending: false })
      .limit(10);

    if (err) {
      logger.error("Failed to fetch booking history", err, {
        tags: { hook: "useBookings", op: "fetchBookingHistoryForDog" },
      });
      return [];
    }

    const data = (history || []) as DbBookingRow[];
    return dbBookingsToArray(data, dogsById, humansById).map((booking) => ({
      ...booking,
      // GroomingHistory keeps a display-friendly `date` field, while the
      // appointment card uses the canonical `_bookingDate`.
      date: booking._bookingDate,
    }));
  }, [dogsById, humansById]);

  const fetchBookingForVisit = useCallback(async (visitId: string | null | undefined): Promise<FetchBookingForVisitResult> => {
    if (!supabase || !visitId) {
      return {
        ok: false,
        error: "Couldn't open that appointment from here.",
      };
    }

    const { data: visitRows, error: err } = await supabase
      .from("bookings")
      .select("*, notification_log(trigger_type, status, sent_at, channel)")
      .eq("visit_id", visitId)
      .eq("visit_membership_state", "included")
      .order("booking_date", { ascending: true })
      .order("slot")
      .limit(20);

    if (err) {
      logger.error("Failed to fetch booking for closure task", err, {
        tags: { hook: "useBookings", op: "fetchBookingForVisit" },
      });
      return {
        ok: false,
        error: err.message || "Couldn't open that appointment from here.",
      };
    }

    const data = (visitRows || []) as DbBookingRow[];
    const activeRow = data.find(
      (row) =>
        row.status !== BOOKING_STATUS.CANCELLED &&
        row.status !== BOOKING_STATUS.COMPLETED,
    );
    if (!activeRow) {
      return {
        ok: false,
        error:
          "That appointment has moved or been cancelled. You can check and complete the task.",
      };
    }

    const booking = dbBookingsToArray(
      [activeRow],
      dogsById,
      humansById,
    )[0];
    if (!booking) {
      return {
        ok: false,
        error: "Couldn't open that appointment from here.",
      };
    }

    return { ok: true, booking };
  }, [dogsById, humansById]);

  const refetch = useCallback(() => setRefreshKey((k) => k + 1), []);

  // On resume (tab visible again / reconnect) refetch the week so a
  // booking made elsewhere while the device slept is backfilled — its
  // realtime delta would have been missed.
  useEffect(() => registerResume(refetch), [refetch]);

  return {
    bookingsByDate,
    loading: loading || Boolean(supabase && weekStart && settledWeek !== toDateStr(weekStart)),
    error,
    addBooking,
    addBookingGroup,
    removeBooking,
    updateBooking,
    fetchBookingHistoryForDog,
    fetchBookingForVisit,
    refetch,
  };
}
