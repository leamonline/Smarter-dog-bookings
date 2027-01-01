import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, renderHook, act, fireEvent, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { BOOKING_STATUS } from "../../constants/salon";
import { ToastProvider } from "../../contexts/ToastContext.jsx";
import { TodayView } from "../../components/views/TodayView.jsx";

vi.mock("../../hooks/useUnpaidFortnight", () => ({
  useUnpaidFortnight: () => ({ loading: false, available: false, count: 0 }),
}));
vi.mock("../../hooks/useRetentionData", () => ({
  useRetentionData: () => ({
    loading: false,
    available: false,
    candidates: [],
    excludedCount: 0,
    overdueCount: 0,
    refresh: vi.fn(),
    mark: vi.fn(),
  }),
}));

// vi.mock factories must not reference outer variables, so we define
// stub state on globalThis and let the mock pull values from there.
function setSupabase(value) {
  globalThis.__supabaseMock = value;
}

vi.mock("../client", () => ({
  get supabase() {
    return globalThis.__supabaseMock;
  },
}));

// Pull dogId from the inserted row so the hook's optimistic-replace
// path produces deterministic shapes regardless of what
// dbBookingsToArray would normally do with the joined data.
vi.mock("../transforms.js", async () => {
  const actual = await vi.importActual("../transforms.js");
  return {
    ...actual,
    dbBookingsToArray: (rows) =>
      rows.map((row) => ({
        id: row.id,
        staffRevision: row.staff_revision,
        paymentMethod: row.payment_method,
        paidAmount: row.paid_amount,
        depositAmount: row.deposit_amount,
        depositMethod: row.deposit_method,
        slot: row.slot,
        size: row.size,
        service: row.service,
        status: row.status,
        addons: row.addons ?? [],
        confirmed: row.confirmed === true,
        payment: row.payment,
        _dogId: row.dog_id,
        _bookingDate: row.booking_date,
      })),
  };
});

vi.mock("../../lib/logger", () => ({
  logger: { error: vi.fn(), warn: vi.fn(), info: vi.fn() },
}));

const { useBookings } = await import("./useBookings");
const { useBookingActions } = await import("../../components/views/today/useBookingActions");
const { BookingCardNew } = await import("../../components/booking/BookingCardNew.jsx");
const { SalonProvider } = await import("../../contexts/SalonContext");
const { logger } = await import("../../lib/logger");

function makeChannel() {
  const handlers = [];
  const channel = { _handlers: handlers };
  channel.on = vi.fn((_event, filter, cb) => {
    handlers.push({ filter, cb });
    return channel;
  });
  channel.subscribe = vi.fn(() => channel);
  // Invoke a captured postgres_changes handler by event name, so tests
  // can simulate realtime INSERT/UPDATE/DELETE payloads.
  channel.fire = (event, payload) => {
    for (const h of handlers) {
      if (h.filter?.event === event) h.cb(payload);
    }
  };
  return channel;
}

function makeSupabaseStub({
  selectResult,
  insertResult,
  updateResult,
  deleteResult,
  historyResult,
  deferInsert,
  deferSelect,
  deferUpdate,
  deferDelete,
  rpcImpl,
  // Stateful mode: an array of booking rows standing in for the table. The
  // week fetch reads it, and an UPDATE is applied to the rows that match every
  // .eq() filter, the way PostgREST would. The tests can then assert the row
  // that was written, not just the payload handed to the writer
  // (CONTRIBUTING.md, "Two standing rules").
  store,
} = {}) {
  const channel = makeChannel();
  const applyToStore = (builder) => {
    const matches = store.filter((row) =>
      builder._filters.every(([column, value]) => row[column] === value),
    );
    for (const row of matches) Object.assign(row, builder._payload);
    return matches.map((row) => ({ ...row }));
  };
  const fromCalls = [];
  let fetchCount = 0;
  // Deferred-insert mode: .insert().select().single() stays pending until
  // the test calls stub.resolveInsert(...), so a realtime echo can be fired
  // BEFORE the insert resolves (the ordering that triggered the dup bug).
  let resolveInsert;
  const insertPromise = deferInsert
    ? new Promise((res) => { resolveInsert = res; })
    : null;
  // Deferred select/update/delete follow the same pattern. Holding the
  // request open lets React flush the optimistic setRows updater first,
  // which is what assigns the rollback snapshot (prevRow / removedRow) —
  // an immediately-resolving promise would settle before the updater runs.
  let resolveSelect;
  const selectPromise = deferSelect
    ? new Promise((res) => { resolveSelect = res; })
    : null;
  let resolveUpdate;
  const updatePromise = deferUpdate
    ? new Promise((res) => { resolveUpdate = res; })
    : null;
  let resolveDelete;
  const deletePromise = deferDelete
    ? new Promise((res) => { resolveDelete = res; })
    : null;
  const stub = {
    _channel: channel,
    from: vi.fn((table) => {
      const builder = {};
      builder.select = vi.fn(() => {
        // Two call shapes:
        //   .from('bookings').select('*').gte().lte().order().order().abortSignal()
        //   .from('bookings').insert(...).select('*').single()
        // Both consume select-then-chain, so we just return the chainable
        // builder and let the terminal call decide.
        return builder;
      });
      builder.insert = vi.fn(() => builder);
      builder.update = vi.fn(() => builder);
      builder.delete = vi.fn(() => {
        // .delete().eq() resolves directly
        return {
          eq: vi.fn(() =>
            deferDelete
              ? deletePromise
              : Promise.resolve(deleteResult ?? { error: null }),
          ),
        };
      });
      builder.gte = vi.fn(() => builder);
      builder.lte = vi.fn(() => builder);
      builder._filters = [];
      builder.eq = vi.fn((column, value) => {
        builder._filters.push([column, value]);
        return builder;
      });
      builder.order = vi.fn(() => builder);
      // .limit() is the terminal call of the booking-history query only,
      // so it can resolve directly without disturbing the other chains.
      builder.limit = vi.fn(() =>
        Promise.resolve(historyResult ?? { data: [], error: null }),
      );
      builder.abortSignal = vi.fn(() => {
        fetchCount += 1;
        const result = store && selectResult === undefined
          ? { data: store.map((row) => ({ ...row })), error: null }
          : typeof selectResult === "function"
            ? selectResult(fetchCount)
            : selectResult;
        return deferSelect
          ? selectPromise
          : Promise.resolve(result ?? { data: [], error: null });
      });
      builder.single = vi.fn(() => {
        if (store && builder._op === "update") {
          const written = applyToStore(builder);
          return Promise.resolve(
            written.length === 1
              ? { data: written[0], error: null }
              : {
                  data: null,
                  error: {
                    code: "PGRST116",
                    message: "JSON object requested, multiple (or no) rows returned",
                    details: `The result contains ${written.length} rows`,
                  },
                },
          );
        }
        if (fromCalls.at(-1)?.op === "insert") {
          return deferInsert
            ? insertPromise
            : Promise.resolve(insertResult ?? { data: null, error: null });
        }
        return deferUpdate
          ? updatePromise
          : Promise.resolve(updateResult ?? { data: null, error: null });
      });
      // Track the most recent terminal op so .single() returns the
      // right result. Payloads are kept so tests can assert what the
      // hook actually sent (id resolution, optional columns).
      // Stateful mode only: no matching row is { data: null, error: null },
      // which is what PostgREST gives .maybeSingle() for an empty result.
      builder.maybeSingle = vi.fn(() => {
        const written = applyToStore(builder);
        return Promise.resolve({ data: written[0] ?? null, error: null });
      });
      const wrap = (op, fn) => (...args) => {
        fromCalls.push({ table, op, payload: args[0] });
        builder._op = op;
        builder._payload = args[0];
        return fn(...args);
      };
      builder.insert = wrap("insert", builder.insert);
      builder.update = wrap("update", builder.update);
      return builder;
    }),
    channel: vi.fn(() => channel),
    removeChannel: vi.fn(),
    // The atomic group path (addBookingGroup → create_staff_booking_group).
    // Default: succeed by echoing the sent rows back, which mirrors the real
    // RPC's contract of returning the inserted rows under the client ids.
    rpc: vi.fn((fnName, args) =>
      rpcImpl
        ? rpcImpl(fnName, args)
        : Promise.resolve({ data: args?.p_bookings ?? [], error: null }),
    ),
  };
  // Number of week-range select fetches issued (one per fetchBookings).
  stub.getFetchCount = () => fetchCount;
  stub.resolveInsert = (result) =>
    resolveInsert?.(result ?? insertResult ?? { data: null, error: null });
  stub.resolveSelect = (result) =>
    resolveSelect?.(result ?? selectResult ?? { data: [], error: null });
  stub.resolveUpdate = (result) =>
    resolveUpdate?.(result ?? updateResult ?? { data: null, error: null });
  stub.resolveDelete = (result) =>
    resolveDelete?.(result ?? deleteResult ?? { error: null });
  stub.getLastPayload = (op) =>
    fromCalls.filter((c) => c.op === op).at(-1)?.payload;
  return stub;
}

const dogsById = {
  "dog-1": { id: "dog-1", name: "Bella", breed: "Cockapoo", human_id: "human-1" },
};

const humansById = {
  "human-1": {
    id: "human-1",
    name: "Sarah",
    surname: "Jones",
    fullName: "Sarah Jones",
  },
};

const weekStart = new Date(2026, 4, 18); // Mon 18 May 2026

function DailyBriefUpdateHarness() {
  const bookingState = useBookings(weekStart, dogsById, humansById);
  return (
    <MemoryRouter initialEntries={["/today?date=2026-05-18"]}>
      <ToastProvider>
        <TodayView
          selectedDateObj={new Date(2026, 4, 18)}
          selectedDateStr="2026-05-18"
          onOpenDatePicker={vi.fn()}
          onOpenDog={vi.fn()}
          onOpenHuman={vi.fn()}
          bookingsByDate={bookingState.bookingsByDate}
          bookingsLoading={bookingState.loading}
          bookingsError={bookingState.error}
          dogs={dogsById}
          humans={humansById}
          daySettings={{ "2026-05-18": { extraSlots: [], immediateSlots: [] } }}
          dayOpenState={{ "2026-05-18": true }}
          isOnline
          onUpdateBooking={bookingState.updateBooking}
          onOpenBooking={vi.fn()}
          onNewBooking={vi.fn()}
          onSendCollection={vi.fn()}
          toggleImmediateSlot={vi.fn()}
          onRefresh={bookingState.refetch}
          configPricing={null}
        />
      </ToastProvider>
    </MemoryRouter>
  );
}

describe("useBookings", () => {
  // Reset on entry so each test starts from a clean slot. We don't
  // clear it in afterEach: testing-library's cleanup() unmounts the
  // component after our afterEach runs, and the hook's effect tear-
  // down still calls supabase.removeChannel — so the stub must
  // survive until React is done.
  beforeEach(() => {
    setSupabase(undefined);
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("falls back to empty state when supabase client is null", async () => {
    setSupabase(null);
    const { result } = renderHook(() =>
      useBookings(weekStart, dogsById, humansById),
    );

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.bookingsByDate).toEqual({});
    expect(result.current.error).toBeNull();
  });

  it("loads initial bookings from supabase and groups them by date", async () => {
    const rows = [
      {
        id: "booking-1",
        booking_date: "2026-05-18",
        slot: "09:00",
        size: "small",
        service: "full-groom",
        status: "Booked",
        addons: [],
        dog_id: "dog-1",
        payment: "Due at Pick-up",
      },
      {
        id: "booking-2",
        booking_date: "2026-05-19",
        slot: "10:00",
        size: "medium",
        service: "bath-and-brush",
        status: "Booked",
        addons: [],
        dog_id: "dog-1",
        payment: "Due at Pick-up",
      },
    ];

    setSupabase(makeSupabaseStub({ selectResult: { data: rows, error: null } }));

    const { result } = renderHook(() =>
      useBookings(weekStart, dogsById, humansById),
    );

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(Object.keys(result.current.bookingsByDate)).toEqual([
      "2026-05-18",
      "2026-05-19",
    ]);
    expect(result.current.bookingsByDate["2026-05-18"]).toHaveLength(1);
    expect(result.current.bookingsByDate["2026-05-18"][0].id).toBe("booking-1");
  });

  it("fetches the active booking behind a linked closure visit", async () => {
    const visitRow = {
      id: "booking-visit-1",
      visit_id: "visit-1",
      visit_membership_state: "included",
      booking_date: "2026-08-10",
      slot: "09:00",
      size: "small",
      service: "full-groom",
      status: "Booked",
      addons: [],
      dog_id: "dog-1",
      payment: "Due at Pick-up",
    };
    setSupabase(
      makeSupabaseStub({
        selectResult: { data: [], error: null },
        historyResult: { data: [visitRow], error: null },
      }),
    );

    const { result } = renderHook(() =>
      useBookings(weekStart, dogsById, humansById),
    );
    await waitFor(() => expect(result.current.loading).toBe(false));

    let outcome;
    await act(async () => {
      outcome = await result.current.fetchBookingForVisit("visit-1");
    });

    expect(outcome).toMatchObject({
      ok: true,
      booking: {
        id: "booking-visit-1",
        _bookingDate: "2026-08-10",
      },
    });
  });

  it("does not route a resolved closure task to a terminal appointment", async () => {
    const cancelledRow = {
      id: "booking-visit-1",
      visit_id: "visit-1",
      visit_membership_state: "included",
      booking_date: "2026-08-10",
      slot: "09:00",
      size: "small",
      service: "full-groom",
      status: BOOKING_STATUS.CANCELLED,
      addons: [],
      dog_id: "dog-1",
      payment: "Due at Pick-up",
    };
    setSupabase(
      makeSupabaseStub({
        selectResult: { data: [], error: null },
        historyResult: { data: [cancelledRow], error: null },
      }),
    );

    const { result } = renderHook(() =>
      useBookings(weekStart, dogsById, humansById),
    );
    await waitFor(() => expect(result.current.loading).toBe(false));

    let outcome;
    await act(async () => {
      outcome = await result.current.fetchBookingForVisit("visit-1");
    });

    expect(outcome).toEqual({
      ok: false,
      error:
        "That appointment has moved or been cancelled. You can check and complete the task.",
    });
  });

  it("addBooking optimistically inserts and replaces with server row on success", async () => {
    const insertedRow = {
      id: "booking-99",
      booking_date: "2026-05-18",
      slot: "11:00",
      size: "small",
      service: "full-groom",
      status: "Booked",
      addons: [],
      dog_id: "dog-1",
      payment: "Due at Pick-up",
    };

    setSupabase(
      makeSupabaseStub({
        selectResult: { data: [], error: null },
        insertResult: { data: insertedRow, error: null },
      }),
    );

    const { result } = renderHook(() =>
      useBookings(weekStart, dogsById, humansById),
    );
    await waitFor(() => expect(result.current.loading).toBe(false));

    let returned;
    await act(async () => {
      returned = await result.current.addBooking("2026-05-18", {
        _dogId: "dog-1",
        slot: "11:00",
        size: "small",
        service: "full-groom",
      });
    });

    expect(returned?.id).toBe("booking-99");
    const day = result.current.bookingsByDate["2026-05-18"];
    expect(day).toHaveLength(1);
    expect(day[0].id).toBe("booking-99");
    // No temp id should remain.
    expect(day.find((b) => String(b.id).startsWith("_temp_"))).toBeUndefined();
  });

  // Book from Inbox, one dog: the single insert carries the chat it came from.
  it("addBooking writes the source chat on a booking made from the inbox", async () => {
    const insertedRow = {
      id: "booking-100",
      booking_date: "2026-05-18",
      slot: "11:00",
      size: "small",
      service: "full-groom",
      status: "Booked",
      addons: [],
      dog_id: "dog-1",
      payment: "Due at Pick-up",
      whatsapp_conversation_id: "conv-1",
    };
    const stub = makeSupabaseStub({
      selectResult: { data: [], error: null },
      insertResult: { data: insertedRow, error: null },
    });
    setSupabase(stub);

    const { result } = renderHook(() =>
      useBookings(weekStart, dogsById, humansById),
    );
    await waitFor(() => expect(result.current.loading).toBe(false));

    await act(async () => {
      await result.current.addBooking("2026-05-18", {
        _dogId: "dog-1",
        slot: "11:00",
        size: "small",
        service: "full-groom",
        confirmation_channel: "whatsapp",
        whatsapp_conversation_id: "conv-1",
      });
    });

    expect(stub.getLastPayload("insert")).toEqual(expect.objectContaining({
      dog_id: "dog-1",
      confirmation_channel: "whatsapp",
      whatsapp_conversation_id: "conv-1",
    }));
  });

  it("addBooking rolls back the optimistic insert when supabase errors", async () => {
    const onError = vi.fn();
    setSupabase(
      makeSupabaseStub({
        selectResult: { data: [], error: null },
        insertResult: { data: null, error: { message: "duplicate slot" } },
      }),
    );

    const { result } = renderHook(() =>
      useBookings(weekStart, dogsById, humansById, { onError }),
    );
    await waitFor(() => expect(result.current.loading).toBe(false));

    let returned;
    await act(async () => {
      returned = await result.current.addBooking("2026-05-18", {
        _dogId: "dog-1",
        slot: "11:00",
        size: "small",
        service: "full-groom",
      });
    });

    expect(returned).toBeNull();
    expect(result.current.bookingsByDate["2026-05-18"] ?? []).toHaveLength(0);
    expect(result.current.error).toBe("duplicate slot");
    expect(onError).toHaveBeenCalledWith("duplicate slot");
  });

  // Fix C: a capacity-gate rejection (a race after the client preflight) is
  // mapped to copy a groomer can act on — and crucially still returns null +
  // rolls back, so the rejection is never mistaken for success upstream.
  it("addBooking maps a capacity-gate rejection to a friendly message", async () => {
    const onError = vi.fn();
    setSupabase(
      makeSupabaseStub({
        selectResult: { data: [], error: null },
        insertResult: {
          data: null,
          error: { code: "P0001", message: "Slot is full" },
        },
      }),
    );

    const { result } = renderHook(() =>
      useBookings(weekStart, dogsById, humansById, { onError }),
    );
    await waitFor(() => expect(result.current.loading).toBe(false));

    let returned;
    await act(async () => {
      returned = await result.current.addBooking("2026-05-18", {
        _dogId: "dog-1",
        slot: "11:00",
        size: "small",
        service: "full-groom",
      });
    });

    expect(returned).toBeNull();
    expect(result.current.bookingsByDate["2026-05-18"] ?? []).toHaveLength(0);
    expect(result.current.error).toMatch(/just filled up/i);
    expect(onError).toHaveBeenCalledWith(expect.stringMatching(/just filled up/i));
  });

  // The groomer already sees "just filled up", so a capacity refusal must not
  // reach Sentry as an error; any other failure still must.
  it("addBooking keeps a capacity refusal out of Sentry but reports other failures", async () => {
    const book = async (error) => {
      setSupabase(
        makeSupabaseStub({
          selectResult: { data: [], error: null },
          insertResult: { data: null, error },
        }),
      );
      const { result } = renderHook(() => useBookings(weekStart, dogsById, humansById, {}));
      await waitFor(() => expect(result.current.loading).toBe(false));
      await act(async () => {
        await result.current.addBooking("2026-05-18", {
          _dogId: "dog-1",
          slot: "11:00",
          size: "small",
          service: "full-groom",
        });
      });
    };

    vi.mocked(logger.error).mockClear();
    vi.mocked(logger.warn).mockClear();
    await book({ code: "P0001", message: "Slot is full" });
    expect(logger.error).not.toHaveBeenCalled();
    expect(logger.warn).toHaveBeenCalledTimes(1);

    // Calendar and pregnancy gates are refusals too, not just capacity.
    vi.mocked(logger.warn).mockClear();
    await book({ code: "P0001", message: "The salon is closed on that date" });
    expect(logger.error).not.toHaveBeenCalled();
    expect(logger.warn).toHaveBeenCalledTimes(1);

    vi.mocked(logger.warn).mockClear();
    await book({ code: "42501", message: "new row violates row-level security policy" });
    expect(logger.error).toHaveBeenCalledTimes(1);
    expect(logger.warn).not.toHaveBeenCalled();
  });

  // Fix C: the unique-constraint race (same dog, same slot) is mapped too.
  it("addBooking maps a 23505 duplicate to a friendly message", async () => {
    const onError = vi.fn();
    setSupabase(
      makeSupabaseStub({
        selectResult: { data: [], error: null },
        insertResult: {
          data: null,
          error: { code: "23505", message: "duplicate key value violates unique constraint" },
        },
      }),
    );

    const { result } = renderHook(() =>
      useBookings(weekStart, dogsById, humansById, { onError }),
    );
    await waitFor(() => expect(result.current.loading).toBe(false));

    let returned;
    await act(async () => {
      returned = await result.current.addBooking("2026-05-18", {
        _dogId: "dog-1",
        slot: "11:00",
        size: "small",
        service: "full-groom",
      });
    });

    expect(returned).toBeNull();
    expect(onError).toHaveBeenCalledWith(expect.stringMatching(/already booked/i));
  });

  it("updateBooking replaces the in-place row when same-day update succeeds", async () => {
    const initialRow = {
      id: "booking-7",
      booking_date: "2026-05-18",
      slot: "09:00",
      size: "small",
      service: "full-groom",
      status: "Booked",
      addons: [],
      dog_id: "dog-1",
      payment: "Due at Pick-up",
    };
    const updatedRow = { ...initialRow, slot: "10:00", status: "Arrived" };

    setSupabase(
      makeSupabaseStub({
        selectResult: { data: [initialRow], error: null },
        updateResult: { data: updatedRow, error: null },
      }),
    );

    const { result } = renderHook(() =>
      useBookings(weekStart, dogsById, humansById),
    );
    await waitFor(() => expect(result.current.loading).toBe(false));

    let returned;
    await act(async () => {
      returned = await result.current.updateBooking(
        { ...result.current.bookingsByDate["2026-05-18"][0], slot: "10:00", status: "Arrived" },
        "2026-05-18",
        "2026-05-18",
      );
    });

    expect(returned?.slot).toBe("10:00");
    expect(returned?.status).toBe("Arrived");
    expect(result.current.bookingsByDate["2026-05-18"]).toHaveLength(1);
    expect(result.current.bookingsByDate["2026-05-18"][0].slot).toBe("10:00");
  });

  // Two devices, one booking. The write used to carry every column from the
  // caller's snapshot, so a status tap on a device that had not yet heard
  // about a payment wrote "unpaid" back over it.
  describe("updateBooking writes only what changed", () => {
    const unpaidRow = {
      id: "booking-9",
      booking_date: "2026-05-18",
      slot: "09:00",
      size: "small",
      service: "full-groom",
      status: "Booked",
      addons: [],
      dog_id: "dog-1",
      payment: "Due at Pick-up",
      payment_method: null,
      paid_amount: null,
      deposit_amount: null,
    };
    const PAYMENT_COLUMNS = ["payment", "payment_method", "paid_amount", "deposit_amount", "deposit_method"];

    it("retains the original deposit when the balance is recorded and status changes", async () => {
      const store = [{ ...unpaidRow, staff_revision: 1, price_override: 60 }];
      setSupabase(makeSupabaseStub({ store }));
      const { result } = renderHook(() => useBookings(weekStart, dogsById, humansById));
      await waitFor(() => expect(result.current.loading).toBe(false));
      const date = unpaidRow.booking_date;
      async function save(fields) {
        await act(async () => {
          await result.current.updateBooking({
            ...result.current.bookingsByDate[date][0],
            ...fields, _changedFields: Object.keys(fields),
          }, date, date);
        });
      }
      await save({ payment: "Deposit Paid", depositAmount: 15, depositMethod: "bank_transfer" });
      expect(store[0]).toMatchObject({ deposit_amount: 15, deposit_method: "bank_transfer", paid_amount: null });
      await save({ payment: "Paid in Full", paidAmount: 45, paymentMethod: "cash" });
      await save({ status: "Completed" });
      expect(store[0]).toMatchObject({
        price_override: 60, deposit_amount: 15, deposit_method: "bank_transfer",
        paid_amount: 45, payment_method: "cash", status: "Completed",
      });
    });
    const PAID_ELSEWHERE = {
      ...unpaidRow,
      payment: "Paid in Full",
      payment_method: "card",
      paid_amount: 42,
    };
    const OLD_KEY = { id: unpaidRow.id, booking_date: unpaidRow.booking_date };

    it("a status change from a device that has not heard about a payment leaves the payment columns out", async () => {
      const stub = makeSupabaseStub({
        selectResult: { data: [unpaidRow], error: null },
        updateResult: { data: { ...unpaidRow, status: "Arrived" }, error: null },
      });
      setSupabase(stub);
      const { result } = renderHook(() => useBookings(weekStart, dogsById, humansById));
      await waitFor(() => expect(result.current.loading).toBe(false));

      await act(async () => {
        await result.current.updateBooking(
          { ...result.current.bookingsByDate["2026-05-18"][0], status: "Arrived" },
          "2026-05-18",
          "2026-05-18",
        );
      });

      const sent = stub.getLastPayload("update");
      expect(sent.status).toBe("Arrived");
      for (const column of PAYMENT_COLUMNS) expect(sent).not.toHaveProperty(column);
      // The same staleness could move a rescheduled booking back.
      expect(sent).not.toHaveProperty("slot");
      expect(sent).not.toHaveProperty("booking_date");
    });

    it("rejects an older payment edit and reloads the row saved by the other device", async () => {
      const store = [{ ...unpaidRow, staff_revision: 3 }];
      const stub = makeSupabaseStub({ store });
      setSupabase(stub);
      const onError = vi.fn();
      const { result } = renderHook(() => useBookings(weekStart, dogsById, humansById, { onError }));
      await waitFor(() => expect(result.current.loading).toBe(false));
      const oldBooking = result.current.bookingsByDate["2026-05-18"][0];
      expect(oldBooking.staffRevision).toBe(3);
      store[0] = { ...PAID_ELSEWHERE, staff_revision: 4 };

      let saved;
      await act(async () => {
        saved = await result.current.updateBooking(
          { ...oldBooking, payment: "Paid in Full", paymentMethod: "cash", paidAmount: 7,
            _changedFields: ["payment", "paymentMethod", "paidAmount"] },
          "2026-05-18",
          "2026-05-18",
        );
      });

      expect(saved).toBeNull();
      expect(store[0]).toMatchObject({ payment_method: "card", paid_amount: 42, staff_revision: 4 });
      expect(result.current.bookingsByDate["2026-05-18"][0]).toMatchObject({
        paymentMethod: "card", paidAmount: 42, staffRevision: 4,
      });
      expect(onError).toHaveBeenCalledWith(expect.stringContaining("Changes include payment."));
    });

    it("an Undo holding an old snapshot writes only the fields it names", async () => {
      const stub = makeSupabaseStub({
        selectResult: { data: [unpaidRow], error: null },
        updateResult: { data: { ...unpaidRow, payment: "Paid in Full" }, error: null },
      });
      setSupabase(stub);
      const { result } = renderHook(() => useBookings(weekStart, dogsById, humansById));
      await waitFor(() => expect(result.current.loading).toBe(false));

      // What an Undo toast closed over, before the other device took payment.
      const heldSnapshot = result.current.bookingsByDate["2026-05-18"][0];
      act(() => {
        stub._channel.fire("UPDATE", {
          new: { ...unpaidRow, status: "Arrived", payment: "Paid in Full", payment_method: "card", paid_amount: 42 },
          old: { id: unpaidRow.id, booking_date: unpaidRow.booking_date },
        });
      });
      expect(result.current.bookingsByDate["2026-05-18"][0].payment).toBe("Paid in Full");

      await act(async () => {
        await result.current.updateBooking(
          { ...heldSnapshot, status: "Booked", _changedFields: ["status"] },
          "2026-05-18",
          "2026-05-18",
        );
      });

      const sent = stub.getLastPayload("update");
      expect(sent.status).toBe("Booked");
      for (const column of PAYMENT_COLUMNS) expect(sent).not.toHaveProperty(column);
    });

    it("still writes a payment when the payment is what changed", async () => {
      const stub = makeSupabaseStub({
        selectResult: { data: [unpaidRow], error: null },
        updateResult: { data: { ...unpaidRow, payment: "Paid in Full" }, error: null },
      });
      setSupabase(stub);
      const { result } = renderHook(() => useBookings(weekStart, dogsById, humansById));
      await waitFor(() => expect(result.current.loading).toBe(false));

      await act(async () => {
        await result.current.updateBooking(
          {
            ...result.current.bookingsByDate["2026-05-18"][0],
            payment: "Paid in Full",
            paymentMethod: "card",
            paidAmount: 42,
          },
          "2026-05-18",
          "2026-05-18",
        );
      });

      expect(stub.getLastPayload("update")).toMatchObject({
        payment: "Paid in Full",
        payment_method: "card",
        paid_amount: 42,
      });
    });

    it("a named field the write path has no column for does not widen the write", async () => {
      const stub = makeSupabaseStub({
        selectResult: { data: [unpaidRow], error: null },
        updateResult: { data: { ...unpaidRow, status: "Arrived" }, error: null },
      });
      setSupabase(stub);
      const { result } = renderHook(() => useBookings(weekStart, dogsById, humansById));
      await waitFor(() => expect(result.current.loading).toBe(false));
      const heldSnapshot = result.current.bookingsByDate["2026-05-18"][0];
      act(() => stub._channel.fire("UPDATE", { new: PAID_ELSEWHERE, old: OLD_KEY }));

      await act(async () => {
        await result.current.updateBooking(
          { ...heldSnapshot, status: "Arrived", _changedFields: ["status", "reminderState"] },
          "2026-05-18",
          "2026-05-18",
        );
      });

      expect(stub.getLastPayload("update")).toEqual({ status: "Arrived" });
    });

    // The rows below are the UPDATE payloads the real actions produce, end to
    // end: the Today actions hook and the calendar card are wired to the real
    // updateBooking, another device takes payment, and then the action (or
    // its Undo) fires from the snapshot it has been holding.

    function renderActions(stub) {
      setSupabase(stub);
      const toast = { show: vi.fn() };
      const rendered = renderHook(() => {
        const bookings = useBookings(weekStart, dogsById, humansById);
        const actions = useBookingActions({
          dateStr: "2026-05-18",
          toast,
          onUpdateBooking: bookings.updateBooking,
          onSendCollection: vi.fn(),
          onMessageOwner: vi.fn(),
          amountDueFor: () => 0,
        });
        return { bookings, actions };
      });
      return { ...rendered, toast };
    }
    const lastToastAction = (toast) => toast.show.mock.calls.at(-1)[2];

    it("Today: a status action and its Undo write the status and leave a newer payment alone", async () => {
      const stub = makeSupabaseStub({
        selectResult: { data: [unpaidRow], error: null },
        updateResult: { data: { ...unpaidRow, status: "Arrived" }, error: null },
      });
      const { result, toast } = renderActions(stub);
      await waitFor(() => expect(result.current.bookings.loading).toBe(false));
      const heldSnapshot = result.current.bookings.bookingsByDate["2026-05-18"][0];
      act(() => stub._channel.fire("UPDATE", { new: PAID_ELSEWHERE, old: OLD_KEY }));

      await act(async () => {
        await result.current.actions.runTokenAction({ booking: heldSnapshot }, { id: "checkIn" });
      });
      expect(stub.getLastPayload("update")).toEqual({ status: "Arrived" });

      await act(async () => {
        lastToastAction(toast).onClick();
      });
      await waitFor(() => expect(stub.getLastPayload("update")).toEqual({ status: "Booked" }));
    });

    it("Today: Confirm and its Undo write the confirmation and leave a newer payment alone", async () => {
      const stub = makeSupabaseStub({
        selectResult: { data: [unpaidRow], error: null },
        updateResult: { data: { ...PAID_ELSEWHERE, reminder_confirmed_source: "staff" }, error: null },
      });
      const { result, toast } = renderActions(stub);
      await waitFor(() => expect(result.current.bookings.loading).toBe(false));
      const heldSnapshot = result.current.bookings.bookingsByDate["2026-05-18"][0];
      act(() => stub._channel.fire("UPDATE", { new: PAID_ELSEWHERE, old: OLD_KEY }));

      await act(async () => {
        await result.current.actions.runTokenAction({ booking: heldSnapshot }, { id: "confirm" });
      });
      const confirmed = stub.getLastPayload("update");
      expect(Object.keys(confirmed).sort()).toEqual(["reminder_confirmed_at", "reminder_confirmed_source"]);
      expect(confirmed.reminder_confirmed_source).toBe("staff");

      await act(async () => {
        lastToastAction(toast).onClick();
      });
      await waitFor(() =>
        expect(stub.getLastPayload("update")).toEqual({
          reminder_confirmed_at: null,
          reminder_confirmed_source: null,
        }),
      );
    });

    // Confirm moves a Booked appointment that is still to come on to
    // Reconfirmed, so its Undo has to put the status back as well, but only
    // while the SAVED row is still Reconfirmed. These run against a stateful
    // store and assert the row that ends up written.
    describe("Today: undoing a Confirm that moved the booking on", () => {
      const PAID = { payment: "Paid in Full", payment_method: "card", paid_amount: 42 };
      const UNCONFIRMED = { reminder_confirmed_at: null, reminder_confirmed_source: null };
      const CHECKED_IN = { status: "Arrived", checked_in_at: "2026-05-18T08:58:00.000Z" };

      // Another device writes to the booking. `heard` says whether its
      // realtime echo has reached this device yet.
      function otherDevice(stub, store, changes, { heard }) {
        Object.assign(store[0], changes);
        if (heard) act(() => stub._channel.fire("UPDATE", { new: { ...store[0] }, old: OLD_KEY }));
      }

      async function confirmThenUndo({ beforeUndo }) {
        const store = [{ ...unpaidRow, reminder_confirmed_at: null, reminder_confirmed_source: null }];
        const stub = makeSupabaseStub({ store });
        const { result, toast } = renderActions(stub);
        await waitFor(() => expect(result.current.bookings.loading).toBe(false));
        const heldSnapshot = result.current.bookings.bookingsByDate["2026-05-18"][0];
        otherDevice(stub, store, PAID, { heard: true });

        await act(async () => {
          await result.current.actions.runTokenAction({ booking: heldSnapshot }, { id: "confirm" });
        });
        expect(store[0]).toMatchObject({ status: "Reconfirmed", reminder_confirmed_source: "staff", ...PAID });

        beforeUndo?.(stub, store);
        const writesBeforeUndo = stub.from.mock.calls.length;
        await act(async () => {
          lastToastAction(toast).onClick();
        });
        await waitFor(() => expect(stub.from.mock.calls.length).toBeGreaterThan(writesBeforeUndo));
        await act(async () => {});
        return { store, result, toast };
      }

      beforeEach(() => {
        vi.useFakeTimers({ toFake: ["Date"] });
        vi.setSystemTime(new Date(2026, 4, 17, 12));
      });
      afterEach(() => vi.useRealTimers());

      it("puts the booking back to Booked and keeps a newer payment", async () => {
        const { store, result } = await confirmThenUndo({});

        expect(store[0]).toMatchObject({ status: "Booked", ...UNCONFIRMED, ...PAID });
        const shown = result.current.bookings.bookingsByDate["2026-05-18"][0];
        expect(shown.status).toBe("Booked");
        expect(shown.payment).toBe("Paid in Full");
      });

      it("leaves an arrival this device has heard about alone", async () => {
        const { store, result } = await confirmThenUndo({
          beforeUndo: (stub, rows) => otherDevice(stub, rows, CHECKED_IN, { heard: true }),
        });

        expect(store[0]).toMatchObject({ ...CHECKED_IN, ...UNCONFIRMED, ...PAID });
        expect(result.current.bookings.bookingsByDate["2026-05-18"][0].status).toBe("Arrived");
      });

      it("leaves an arrival alone when the check-in has not reached this device yet", async () => {
        // This device still believes the booking is Reconfirmed, so only the
        // database can tell that Booked must not go back.
        const { store, result } = await confirmThenUndo({
          beforeUndo: (stub, rows) => otherDevice(stub, rows, CHECKED_IN, { heard: false }),
        });

        expect(store[0]).toMatchObject({ ...CHECKED_IN, ...UNCONFIRMED, ...PAID });
        expect(result.current.bookings.bookingsByDate["2026-05-18"][0].status).toBe("Arrived");
      });

      it("never wipes a customer's own confirmation that landed first", async () => {
        const CUSTOMER_CONFIRMED = {
          reminder_confirmed_at: "2026-05-17T12:01:00.000Z",
          reminder_confirmed_source: "customer",
        };
        const { store, toast } = await confirmThenUndo({
          beforeUndo: (stub, rows) => otherDevice(stub, rows, CUSTOMER_CONFIRMED, { heard: false }),
        });

        expect(store[0]).toMatchObject({ status: "Reconfirmed", ...CUSTOMER_CONFIRMED, ...PAID });
        await waitFor(() => expect(toast.show.mock.calls.at(-1)[0]).toMatch(/^Couldn't undo/));
        expect(toast.show.mock.calls.at(-1)[1]).toBe("info");
      });
    });

    it("Calendar card: a status change and its Undo write the status and leave a newer payment alone", async () => {
      const stub = makeSupabaseStub({
        selectResult: { data: [unpaidRow], error: null },
        updateResult: { data: { ...unpaidRow, status: "Arrived" }, error: null },
      });
      setSupabase(stub);
      // The card keeps the booking it first rendered with, the way a card
      // does when the device it is on has not heard about the payment.
      let held = null;
      function CardHarness() {
        const bookings = useBookings(weekStart, dogsById, humansById);
        held = held ?? bookings.bookingsByDate["2026-05-18"]?.[0] ?? null;
        if (!held) return null;
        return (
          <SalonProvider
            dogs={{}}
            humans={{}}
            bookingsByDate={{}}
            daySettings={{}}
            dayOpenState={true}
            currentDateStr="2026-05-18"
            currentDateObj={new Date(2026, 4, 18)}
            onAdd={vi.fn()}
            onUpdate={bookings.updateBooking}
            onRemove={vi.fn()}
            onUpdateDog={vi.fn()}
            onUpdateHuman={vi.fn()}
            onOpenHuman={vi.fn()}
            onOpenDog={vi.fn()}
          >
            <BookingCardNew booking={{ dogName: "Bella", breed: "Cockapoo", owner: "Sarah", ...held }} />
          </SalonProvider>
        );
      }
      render(<ToastProvider><CardHarness /></ToastProvider>);
      fireEvent.click(await screen.findByRole("button", { name: /^Change status/ }));
      act(() => stub._channel.fire("UPDATE", { new: PAID_ELSEWHERE, old: OLD_KEY }));

      fireEvent.click(screen.getByRole("option", { name: /Arrived/ }));
      await waitFor(() => expect(stub.getLastPayload("update")).toEqual({ status: "Arrived" }));

      fireEvent.click(await screen.findByRole("button", { name: "Undo" }));
      await waitFor(() => expect(stub.getLastPayload("update")).toEqual({ status: "Booked" }));
    });
  });

  it("keeps a journey update failure out of the booking-load error surface", async () => {
    const initialRow = {
      id: "booking-7",
      booking_date: "2026-05-18",
      slot: "09:00",
      size: "small",
      service: "full-groom",
      status: "Booked",
      addons: [],
      dog_id: "dog-1",
      payment: "Due at Pick-up",
    };
    setSupabase(
      makeSupabaseStub({
        selectResult: { data: [initialRow], error: null },
        updateResult: { data: null, error: { message: "update denied" } },
        rpcImpl: (name) => {
          if (!["staff_checkout_receipts", "staff_terminal_exceptions"].includes(name)) throw new Error("Unexpected RPC");
          return { abortSignal: () => Promise.resolve({ data: [], error: null }) };
        },
      }),
    );

    render(<DailyBriefUpdateHarness />);
    // Open the dog's card, then Check in from its actions.
    fireEvent.click(await screen.findByRole("button", { name: /09:00\. Bella\./ }));
    fireEvent.click(screen.getByRole("button", { name: "Check in — Bella" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Check-in could not be saved.",
    );
    expect(screen.queryByText("Couldn't load bookings for this date.")).not.toBeInTheDocument();
    // Bella is still Expected — a failed write never moves a dog.
    const card = document.querySelector('[data-booking-id="booking-7"]');
    expect(card.getAttribute("data-status-key")).toBe("expected");
  });

  it("removeBooking deletes optimistically and reports success", async () => {
    const initialRow = {
      id: "booking-7",
      booking_date: "2026-05-18",
      slot: "09:00",
      size: "small",
      service: "full-groom",
      status: "Booked",
      addons: [],
      dog_id: "dog-1",
      payment: "Due at Pick-up",
    };

    setSupabase(
      makeSupabaseStub({
        selectResult: { data: [initialRow], error: null },
        deleteResult: { error: null },
      }),
    );

    const { result } = renderHook(() =>
      useBookings(weekStart, dogsById, humansById),
    );
    await waitFor(() => expect(result.current.loading).toBe(false));

    let outcome;
    await act(async () => {
      outcome = await result.current.removeBooking("2026-05-18", "booking-7");
    });

    expect(outcome.success).toBe(true);
    expect(result.current.bookingsByDate["2026-05-18"] ?? []).toHaveLength(0);
  });

  it("does not refetch the week when the dogs/humans map identities change", async () => {
    const initialRow = {
      id: "booking-7",
      booking_date: "2026-05-18",
      slot: "09:00",
      size: "small",
      service: "full-groom",
      status: "Booked",
      addons: [],
      dog_id: "dog-1",
      payment: "Due at Pick-up",
    };
    const stub = makeSupabaseStub({
      selectResult: { data: [initialRow], error: null },
    });
    setSupabase(stub);

    const { result, rerender } = renderHook(
      ({ d, h }) => useBookings(weekStart, d, h),
      { initialProps: { d: dogsById, h: humansById } },
    );

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(stub.getFetchCount()).toBe(1);

    // New object identities, same content — mimics ensureDogsByIds /
    // ensureHumansByIds replacing the maps shortly after the load. The
    // old hook re-ran the fetch effect here (the duplicate week pull).
    rerender({ d: { ...dogsById }, h: { ...humansById } });
    rerender({ d: { ...dogsById }, h: { ...humansById } });

    await waitFor(() =>
      expect(result.current.bookingsByDate["2026-05-18"]).toHaveLength(1),
    );
    expect(stub.getFetchCount()).toBe(1);
  });

  it("applies realtime INSERT / UPDATE / DELETE to the derived view", async () => {
    const stub = makeSupabaseStub({ selectResult: { data: [], error: null } });
    setSupabase(stub);

    const { result } = renderHook(() =>
      useBookings(weekStart, dogsById, humansById),
    );
    await waitFor(() => expect(result.current.loading).toBe(false));

    // INSERT within the visible week.
    act(() => {
      stub._channel.fire("INSERT", {
        new: { id: "rt-1", booking_date: "2026-05-20", slot: "09:00", dog_id: "dog-1" },
      });
    });
    expect(result.current.bookingsByDate["2026-05-20"]).toHaveLength(1);
    expect(result.current.bookingsByDate["2026-05-20"][0].id).toBe("rt-1");

    // UPDATE that moves it to another in-week day — the memo regroups.
    act(() => {
      stub._channel.fire("UPDATE", {
        new: { id: "rt-1", booking_date: "2026-05-21", slot: "10:00", dog_id: "dog-1" },
        old: { id: "rt-1", booking_date: "2026-05-20" },
      });
    });
    expect(result.current.bookingsByDate["2026-05-20"]).toBeUndefined();
    expect(result.current.bookingsByDate["2026-05-21"]).toHaveLength(1);

    // DELETE removes it entirely.
    act(() => {
      stub._channel.fire("DELETE", { old: { id: "rt-1", booking_date: "2026-05-21" } });
    });
    expect(result.current.bookingsByDate["2026-05-21"] ?? []).toHaveLength(0);
  });

  it("does not duplicate when the realtime INSERT echo lands before the insert resolves", async () => {
    // The optimistic row, the insert payload, and the realtime echo must
    // share one id. Pin crypto.randomUUID so the test can fire the echo
    // with that same id. (Before the fix the optimistic row used a _temp_
    // id, so the echo's server id didn't match and got appended — the
    // doubling seen when two dogs are booked together.)
    vi.spyOn(crypto, "randomUUID").mockReturnValue("client-uuid-1");

    const stub = makeSupabaseStub({
      selectResult: { data: [], error: null },
      deferInsert: true,
    });
    setSupabase(stub);

    const { result } = renderHook(() =>
      useBookings(weekStart, dogsById, humansById),
    );
    await waitFor(() => expect(result.current.loading).toBe(false));

    // Kick off the add but leave the insert pending (deferred).
    let addPromise;
    await act(async () => {
      addPromise = result.current.addBooking("2026-05-18", {
        _dogId: "dog-1",
        slot: "11:00",
        size: "small",
        service: "full-groom",
      });
      // Flush the optimistic setRows.
      await Promise.resolve();
    });

    // Optimistic row is present.
    expect(result.current.bookingsByDate["2026-05-18"]).toHaveLength(1);

    // Realtime echo arrives BEFORE the insert resolves, carrying the SAME
    // id as the optimistic row. It must replace, not append.
    act(() => {
      stub._channel.fire("INSERT", {
        new: {
          id: "client-uuid-1",
          booking_date: "2026-05-18",
          slot: "11:00",
          dog_id: "dog-1",
        },
      });
    });
    expect(result.current.bookingsByDate["2026-05-18"]).toHaveLength(1);

    // Now let the insert resolve; the row settles to the server payload.
    await act(async () => {
      stub.resolveInsert({
        data: {
          id: "client-uuid-1",
          booking_date: "2026-05-18",
          slot: "11:00",
          size: "small",
          service: "full-groom",
          status: "Booked",
          addons: [],
          dog_id: "dog-1",
          payment: "Due at Pick-up",
        },
        error: null,
      });
      await addPromise;
    });

    expect(result.current.bookingsByDate["2026-05-18"]).toHaveLength(1);
    expect(result.current.bookingsByDate["2026-05-18"][0].id).toBe("client-uuid-1");
  });

  it("surfaces an initial week-fetch error with a naturally empty schedule", async () => {
    setSupabase(
      makeSupabaseStub({
        selectResult: { data: null, error: { message: "network down" } },
      }),
    );

    const { result } = renderHook(() =>
      useBookings(weekStart, dogsById, humansById),
    );

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error).toBe("network down");
    expect(result.current.bookingsByDate).toEqual({});
  });

  it("preserves the last confirmed schedule when a refetch fails", async () => {
    const initialRow = {
      id: "booking-1",
      booking_date: "2026-05-18",
      slot: "09:00",
      size: "small",
      service: "full-groom",
      status: "Booked",
      addons: [],
      dog_id: "dog-1",
      payment: "Due at Pick-up",
    };
    const stub = makeSupabaseStub({
      selectResult: (fetchNumber) => fetchNumber === 1
        ? { data: [initialRow], error: null }
        : { data: null, error: { message: "network down" } },
    });
    setSupabase(stub);

    const { result } = renderHook(() =>
      useBookings(weekStart, dogsById, humansById),
    );
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.bookingsByDate["2026-05-18"]).toHaveLength(1);

    act(() => result.current.refetch());
    await waitFor(() => expect(stub.getFetchCount()).toBe(2));
    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.error).toBe("network down");
    expect(result.current.bookingsByDate["2026-05-18"]).toHaveLength(1);
    expect(result.current.bookingsByDate["2026-05-18"][0].id).toBe("booking-1");
  });

  it("ignores the fetch result when the request was aborted by unmount", async () => {
    const stub = makeSupabaseStub({ deferSelect: true });
    setSupabase(stub);

    const { result, unmount } = renderHook(() =>
      useBookings(weekStart, dogsById, humansById),
    );
    expect(result.current.loading).toBe(true);

    // Unmount aborts the controller; the late response must be dropped
    // rather than setting state on an unmounted component.
    unmount();
    stub.resolveSelect({
      data: [{ id: "late-1", booking_date: "2026-05-18", slot: "09:00" }],
      error: null,
    });
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(stub.removeChannel).toHaveBeenCalled();
    expect(stub.getFetchCount()).toBe(1);
  });

  it("ignores realtime payloads it cannot apply and regroups edge transitions", async () => {
    const initialRow = {
      id: "booking-1",
      booking_date: "2026-05-18",
      slot: "09:00",
      size: "small",
      service: "full-groom",
      status: "Booked",
      addons: [],
      dog_id: "dog-1",
      payment: "Due at Pick-up",
    };
    const stub = makeSupabaseStub({
      selectResult: { data: [initialRow], error: null },
    });
    setSupabase(stub);

    const { result } = renderHook(() =>
      useBookings(weekStart, dogsById, humansById),
    );
    await waitFor(() => expect(result.current.loading).toBe(false));

    // INSERT outside the visible week is irrelevant to this view.
    act(() => {
      stub._channel.fire("INSERT", {
        new: { id: "rt-far", booking_date: "2026-06-01", slot: "09:00" },
      });
    });
    expect(result.current.bookingsByDate["2026-06-01"]).toBeUndefined();
    expect(result.current.bookingsByDate["2026-05-18"]).toHaveLength(1);

    // INSERT echo for an id we already hold must replace, not append.
    act(() => {
      stub._channel.fire("INSERT", {
        new: { ...initialRow, slot: "14:00" },
      });
    });
    expect(result.current.bookingsByDate["2026-05-18"]).toHaveLength(1);
    expect(result.current.bookingsByDate["2026-05-18"][0].slot).toBe("14:00");

    // UPDATE and DELETE payloads with no usable id are dropped.
    act(() => {
      stub._channel.fire("UPDATE", { new: {}, old: {} });
      stub._channel.fire("DELETE", { old: {} });
    });
    expect(result.current.bookingsByDate["2026-05-18"]).toHaveLength(1);

    // UPDATE for a row we never fetched (e.g. inserted elsewhere while
    // this client was briefly disconnected) is appended, not lost.
    act(() => {
      stub._channel.fire("UPDATE", {
        new: { id: "rt-new", booking_date: "2026-05-18", slot: "15:00" },
        old: { id: "rt-new" },
      });
    });
    expect(result.current.bookingsByDate["2026-05-18"]).toHaveLength(2);

    // UPDATE that moves a row outside the week drops it from the view.
    act(() => {
      stub._channel.fire("UPDATE", {
        new: { id: "rt-new", booking_date: "2026-06-02", slot: "15:00" },
        old: { id: "rt-new", booking_date: "2026-05-18" },
      });
    });
    expect(result.current.bookingsByDate["2026-05-18"]).toHaveLength(1);
  });

  it("addBooking resolves ids by name and forwards the optional columns", async () => {
    const insertedRow = {
      id: "booking-50",
      booking_date: "2026-05-18",
      slot: "11:00",
      size: "small",
      service: "full-groom",
      status: "Booked",
      addons: [],
      dog_id: "dog-1",
      payment: "Due at Pick-up",
    };
    const stub = makeSupabaseStub({
      insertResult: { data: insertedRow, error: null },
    });
    setSupabase(stub);

    const { result } = renderHook(() =>
      useBookings(weekStart, dogsById, humansById),
    );
    await waitFor(() => expect(result.current.loading).toBe(false));

    let returned;
    await act(async () => {
      returned = await result.current.addBooking("2026-05-18", {
        dogName: "Bella",
        pickupBy: "Sarah Jones",
        slot: "11:00",
        size: "small",
        service: "full-groom",
        group_id: "group-1",
        staff_capacity_override: true,
      });
    });

    expect(returned?.id).toBe("booking-50");
    const payload = stub.getLastPayload("insert");
    expect(payload.dog_id).toBe("dog-1");
    expect(payload.pickup_by_id).toBe("human-1");
    expect(payload.group_id).toBe("group-1");
    expect(payload.staff_capacity_override).toBe(true);
  });

  it("addBooking surfaces an error when the dog cannot be resolved", async () => {
    const onError = vi.fn();
    const stub = makeSupabaseStub();
    setSupabase(stub);

    const { result } = renderHook(() =>
      useBookings(weekStart, dogsById, humansById, { onError }),
    );
    await waitFor(() => expect(result.current.loading).toBe(false));

    let returned;
    await act(async () => {
      returned = await result.current.addBooking("2026-05-18", {
        dogName: "Zeus",
        slot: "11:00",
        size: "large",
        service: "full-groom",
      });
    });

    expect(returned).toBeNull();
    expect(result.current.error).toBe("Dog not found for booking: Zeus");
    expect(onError).toHaveBeenCalledWith("Dog not found for booking: Zeus");
    // The insert must never have been attempted.
    expect(stub.getLastPayload("insert")).toBeUndefined();
    expect(result.current.bookingsByDate["2026-05-18"] ?? []).toHaveLength(0);
  });

  it("removeBooking restores the snapshot row when the delete fails", async () => {
    const onError = vi.fn();
    const initialRow = {
      id: "booking-7",
      booking_date: "2026-05-18",
      slot: "09:00",
      size: "small",
      service: "full-groom",
      status: "Booked",
      addons: [],
      dog_id: "dog-1",
      payment: "Due at Pick-up",
    };
    const stub = makeSupabaseStub({
      selectResult: { data: [initialRow], error: null },
      deferDelete: true,
    });
    setSupabase(stub);

    const { result } = renderHook(() =>
      useBookings(weekStart, dogsById, humansById, { onError }),
    );
    await waitFor(() => expect(result.current.loading).toBe(false));

    // Hold the delete open so React flushes the optimistic removal —
    // that flush is what captures the rollback snapshot.
    let removePromise;
    await act(async () => {
      removePromise = result.current.removeBooking("2026-05-18", "booking-7");
    });
    expect(result.current.bookingsByDate["2026-05-18"] ?? []).toHaveLength(0);

    let outcome;
    await act(async () => {
      stub.resolveDelete({ error: { message: "delete failed" } });
      outcome = await removePromise;
    });

    expect(outcome).toEqual({ success: false, error: "delete failed" });
    expect(result.current.bookingsByDate["2026-05-18"]).toHaveLength(1);
    expect(result.current.bookingsByDate["2026-05-18"][0].id).toBe("booking-7");
    expect(result.current.error).toBe("delete failed");
    expect(onError).toHaveBeenCalledWith("delete failed");
  });

  it("removeBooking returns the removed booking snapshot on success", async () => {
    const initialRow = {
      id: "booking-7",
      booking_date: "2026-05-18",
      slot: "09:00",
      size: "small",
      service: "full-groom",
      status: "Booked",
      addons: [],
      dog_id: "dog-1",
      payment: "Due at Pick-up",
    };
    const stub = makeSupabaseStub({
      selectResult: { data: [initialRow], error: null },
      deferDelete: true,
    });
    setSupabase(stub);

    const { result } = renderHook(() =>
      useBookings(weekStart, dogsById, humansById),
    );
    await waitFor(() => expect(result.current.loading).toBe(false));

    let removePromise;
    await act(async () => {
      removePromise = result.current.removeBooking("2026-05-18", "booking-7");
    });

    let outcome;
    await act(async () => {
      stub.resolveDelete({ error: null });
      outcome = await removePromise;
    });

    expect(outcome.success).toBe(true);
    // The caller gets the transformed snapshot back (used for undo).
    expect(outcome.removed?.id).toBe("booking-7");
    expect(result.current.bookingsByDate["2026-05-18"] ?? []).toHaveLength(0);
  });

  it.each([
    { message: "update failed", code: undefined, refusal: false },
    { message: "update failed", code: "42501", refusal: false },
    { message: "appointment_already_started", code: "SDC03", refusal: true },
    { message: "booking_not_cancellable", code: undefined, refusal: true },
  ])("updateBooking rolls back and reports $message at the correct severity", async ({ message, code, refusal }) => {
    vi.mocked(logger.warn).mockClear();
    vi.mocked(logger.error).mockClear();
    const onError = vi.fn();
    const initialRow = {
      id: "booking-7",
      booking_date: "2026-05-18",
      slot: "09:00",
      size: "small",
      service: "full-groom",
      status: "Booked",
      addons: [],
      dog_id: "dog-1",
      payment: "Due at Pick-up",
    };
    const stub = makeSupabaseStub({
      selectResult: { data: [initialRow], error: null },
      deferUpdate: true,
    });
    setSupabase(stub);

    const { result } = renderHook(() =>
      useBookings(weekStart, dogsById, humansById, { onError }),
    );
    await waitFor(() => expect(result.current.loading).toBe(false));

    // Hold the update open so the optimistic patch (and its rollback
    // snapshot) flushes before the failure lands.
    let updatePromise;
    await act(async () => {
      updatePromise = result.current.updateBooking(
        {
          ...result.current.bookingsByDate["2026-05-18"][0],
          slot: "10:00",
          staff_capacity_override: true,
        },
        "2026-05-18",
        "2026-05-18",
      );
    });
    expect(result.current.bookingsByDate["2026-05-18"][0].slot).toBe("10:00");

    let returned;
    await act(async () => {
      stub.resolveUpdate({ data: null, error: { message, code, details: "private booking details" } });
      returned = await updatePromise;
    });

    expect(returned).toBeNull();
    expect(result.current.bookingsByDate["2026-05-18"][0].slot).toBe("09:00");
    // Mutation failures stay out of the fetch/load error channel. The caller
    // receives null and onError so its own action-specific recovery can run.
    expect(result.current.error).toBeNull();
    expect(onError).toHaveBeenCalledWith(message);
    if (refusal) {
      expect(logger.error).not.toHaveBeenCalled();
      expect(logger.warn).toHaveBeenCalledExactlyOnceWith("Failed to update booking", {
        tags: { hook: "useBookings", op: "updateBooking" },
        extra: { code },
      });
    } else {
      expect(logger.warn).not.toHaveBeenCalled();
      expect(logger.error).toHaveBeenCalledTimes(1);
    }
    expect(stub.getLastPayload("update").staff_capacity_override).toBe(true);
  });

  it("fires onReadyForPickup when a booking transitions into Ready", async () => {
    const onReadyForPickup = vi.fn();
    const initialRow = {
      id: "booking-7",
      booking_date: "2026-05-18",
      slot: "09:00",
      size: "small",
      service: "full-groom",
      status: "Booked",
      addons: [],
      dog_id: "dog-1",
      payment: "Due at Pick-up",
    };
    const readyRow = { ...initialRow, status: BOOKING_STATUS.READY_FOR_COLLECTION };
    const stub = makeSupabaseStub({
      selectResult: { data: [initialRow], error: null },
      updateResult: { data: readyRow, error: null },
    });
    setSupabase(stub);

    const { result } = renderHook(() =>
      useBookings(weekStart, dogsById, humansById, { onReadyForPickup }),
    );
    await waitFor(() => expect(result.current.loading).toBe(false));

    await act(async () => {
      await result.current.updateBooking(
        {
          ...result.current.bookingsByDate["2026-05-18"][0],
          status: BOOKING_STATUS.READY_FOR_COLLECTION,
          pickupBy: "Sarah Jones",
          staffCapacityOverride: true,
        },
        "2026-05-18",
        "2026-05-18",
      );
    });

    expect(onReadyForPickup).toHaveBeenCalledTimes(1);
    expect(onReadyForPickup.mock.calls[0][0].status).toBe(
      BOOKING_STATUS.READY_FOR_COLLECTION,
    );
    // The camelCase override flag and the pickup-by name lookup both
    // funnel into the update payload.
    const payload = stub.getLastPayload("update");
    expect(payload.staff_capacity_override).toBe(true);
    expect(payload.pickup_by_id).toBe("human-1");
  });

  it("does not open the automatic collection prompt for ready-without-message", async () => {
    const onReadyForPickup = vi.fn();
    const initialRow = {
      id: "booking-7",
      booking_date: "2026-05-18",
      slot: "09:00",
      size: "small",
      service: "full-groom",
      status: BOOKING_STATUS.ARRIVED,
      addons: [],
      dog_id: "dog-1",
      payment: "Due at Pick-up",
    };
    const readyRow = { ...initialRow, status: BOOKING_STATUS.READY_FOR_COLLECTION };
    const stub = makeSupabaseStub({
      selectResult: { data: [initialRow], error: null },
      updateResult: { data: readyRow, error: null },
    });
    setSupabase(stub);

    const { result } = renderHook(() =>
      useBookings(weekStart, dogsById, humansById, { onReadyForPickup }),
    );
    await waitFor(() => expect(result.current.loading).toBe(false));

    await act(async () => {
      await result.current.updateBooking(
        {
          ...result.current.bookingsByDate["2026-05-18"][0],
          status: BOOKING_STATUS.READY_FOR_COLLECTION,
          _skipCollectionPrompt: true,
        },
        "2026-05-18",
        "2026-05-18",
      );
    });

    expect(onReadyForPickup).not.toHaveBeenCalled();
    expect(stub.getLastPayload("update")).not.toHaveProperty(
      "_skipCollectionPrompt",
    );
  });

  it("does not fire onReadyForPickup when the booking was already Ready", async () => {
    const onReadyForPickup = vi.fn();
    const initialRow = {
      id: "booking-7",
      booking_date: "2026-05-18",
      slot: "09:00",
      size: "small",
      service: "full-groom",
      status: BOOKING_STATUS.READY_FOR_COLLECTION,
      addons: [],
      dog_id: "dog-1",
      payment: "Due at Pick-up",
    };
    const stub = makeSupabaseStub({
      selectResult: { data: [initialRow], error: null },
      deferUpdate: true,
    });
    setSupabase(stub);

    const { result } = renderHook(() =>
      useBookings(weekStart, dogsById, humansById, { onReadyForPickup }),
    );
    await waitFor(() => expect(result.current.loading).toBe(false));

    // Defer the update so the previous-status snapshot is captured —
    // it is what proves this is an edit, not a transition into Ready.
    let updatePromise;
    await act(async () => {
      updatePromise = result.current.updateBooking(
        {
          ...result.current.bookingsByDate["2026-05-18"][0],
          slot: "10:00",
          status: BOOKING_STATUS.READY_FOR_COLLECTION,
        },
        "2026-05-18",
        "2026-05-18",
      );
    });

    await act(async () => {
      stub.resolveUpdate({
        data: { ...initialRow, slot: "10:00" },
        error: null,
      });
      await updatePromise;
    });

    expect(onReadyForPickup).not.toHaveBeenCalled();
  });

  describe("held collection notices", () => {
    // Bella and Max are the same owner's dogs, in adjacent slots on the same day.
    const twoDogs = {
      "dog-1": { id: "dog-1", name: "Bella", breed: "Cockapoo", human_id: "human-1" },
      "dog-2": { id: "dog-2", name: "Max", breed: "Cockapoo", human_id: "human-1" },
    };
    const bellaReady = {
      id: "booking-bella",
      booking_date: "2026-05-18",
      slot: "09:00",
      size: "small",
      service: "full-groom",
      status: BOOKING_STATUS.READY_FOR_COLLECTION,
      addons: [],
      dog_id: "dog-1",
      payment: "Due at Pick-up",
    };
    const maxArrived = {
      ...bellaReady,
      id: "booking-max",
      slot: "09:30",
      status: BOOKING_STATUS.ARRIVED,
      dog_id: "dog-2",
    };

    async function setup(rows, extra = {}, dogs = twoDogs) {
      const onReadyForPickup = vi.fn();
      const stub = makeSupabaseStub({ selectResult: { data: rows, error: null }, ...extra });
      setSupabase(stub);
      const { result } = renderHook(() =>
        useBookings(weekStart, dogs, humansById, { onReadyForPickup }),
      );
      await waitFor(() => expect(result.current.loading).toBe(false));
      return { result, onReadyForPickup, stub };
    }

    // The response is held open, then resolved, so React has flushed the
    // optimistic updater and the previous-row snapshot exists (as in the
    // "already Ready" test above). Real network latency does the same.
    async function updateMax(result, stub, patch, returnedRow) {
      let pending;
      await act(async () => {
        pending = result.current.updateBooking(
          { ...result.current.bookingsByDate["2026-05-18"].find((b) => b.id === "booking-max"), ...patch },
          "2026-05-18",
          patch._to ?? "2026-05-18",
        );
      });
      await act(async () => {
        stub.resolveUpdate({ data: returnedRow, error: null });
        await pending;
      });
    }

    it.each([BOOKING_STATUS.CANCELLED, BOOKING_STATUS.NO_SHOW])(
      "reopens Bella's notice when Max, who was holding it, becomes %s",
      async (status) => {
        const { result, onReadyForPickup, stub } = await setup([bellaReady, maxArrived], { deferUpdate: true });

        await updateMax(result, stub, { status }, { ...maxArrived, status });

        expect(onReadyForPickup).toHaveBeenCalledTimes(1);
        expect(onReadyForPickup.mock.calls[0][0].id).toBe("booking-bella");
      },
    );

    it("reopens Bella's notice when Max is collected through checkout, which suppresses Max's own prompt", async () => {
      const { result, onReadyForPickup, stub } = await setup([bellaReady, maxArrived], { deferUpdate: true });

      // collectWithPayment sends _skipCollectionPrompt on every collection.
      await updateMax(
        result,
        stub,
        { status: BOOKING_STATUS.COMPLETED, _skipCollectionPrompt: true },
        { ...maxArrived, status: BOOKING_STATUS.COMPLETED },
      );

      expect(onReadyForPickup).toHaveBeenCalledTimes(1);
      expect(onReadyForPickup.mock.calls[0][0].id).toBe("booking-bella");
    });

    it("reopens Bella's notice when Max is moved to another day", async () => {
      const { result, onReadyForPickup, stub } = await setup([bellaReady, maxArrived], { deferUpdate: true });

      await updateMax(result, stub, { _to: "2026-05-19" }, { ...maxArrived, booking_date: "2026-05-19" });

      expect(onReadyForPickup).toHaveBeenCalledTimes(1);
      expect(onReadyForPickup.mock.calls[0][0].id).toBe("booking-bella");
    });

    it("reopens Bella's notice when Max's booking is deleted", async () => {
      const { result, onReadyForPickup, stub } = await setup([bellaReady, maxArrived], { deferDelete: true });

      let pending;
      await act(async () => {
        pending = result.current.removeBooking("2026-05-18", "booking-max");
      });
      await act(async () => {
        stub.resolveDelete({ error: null });
        await pending;
      });

      expect(onReadyForPickup).toHaveBeenCalledTimes(1);
      expect(onReadyForPickup.mock.calls[0][0].id).toBe("booking-bella");
    });

    it("stays held while Max is still in the salon after an ordinary edit", async () => {
      const { result, onReadyForPickup, stub } = await setup([bellaReady, maxArrived], { deferUpdate: true });

      await updateMax(result, stub, { slot: "10:00" }, { ...maxArrived, slot: "10:00" });

      expect(onReadyForPickup).not.toHaveBeenCalled();
    });

    it("does nothing when no other dog of the owner is Ready", async () => {
      const bellaStillIn = { ...bellaReady, status: BOOKING_STATUS.ARRIVED };
      const { result, onReadyForPickup, stub } = await setup([bellaStillIn, maxArrived], { deferUpdate: true });

      await updateMax(
        result,
        stub,
        { status: BOOKING_STATUS.CANCELLED },
        { ...maxArrived, status: BOOKING_STATUS.CANCELLED },
      );

      expect(onReadyForPickup).not.toHaveBeenCalled();
    });

    it("does nothing when the Ready dog belongs to a different owner", async () => {
      const otherOwner = { ...twoDogs, "dog-1": { ...twoDogs["dog-1"], human_id: "human-9" } };
      const { result, onReadyForPickup, stub } = await setup(
        [bellaReady, maxArrived],
        { deferUpdate: true },
        otherOwner,
      );

      await updateMax(
        result,
        stub,
        { status: BOOKING_STATUS.CANCELLED },
        { ...maxArrived, status: BOOKING_STATUS.CANCELLED },
      );

      expect(onReadyForPickup).not.toHaveBeenCalled();
    });
  });

  it("fetchBookingHistoryForDog maps the recent bookings for a dog", async () => {
    const stub = makeSupabaseStub({
      historyResult: {
        data: [
          {
            id: "hist-1",
            booking_date: "2026-04-20",
            dog_id: "dog-1",
            slot: "09:00",
            service: "full-groom",
            status: "Completed",
            size: "small",
            addons: null,
            payment: "Paid",
          },
        ],
        error: null,
      },
    });
    setSupabase(stub);

    const { result } = renderHook(() =>
      useBookings(weekStart, dogsById, humansById),
    );
    await waitFor(() => expect(result.current.loading).toBe(false));

    const history = await result.current.fetchBookingHistoryForDog("dog-1");

    expect(history).toEqual([
      expect.objectContaining({
        id: "hist-1",
        date: "2026-04-20",
        _bookingDate: "2026-04-20",
        _dogId: "dog-1",
        slot: "09:00",
        service: "full-groom",
        status: "Completed",
        size: "small",
        addons: [],
        payment: "Paid",
      }),
    ]);
  });

  it("fetchBookingHistoryForDog returns an empty list when the query fails", async () => {
    const stub = makeSupabaseStub({
      historyResult: { data: null, error: { message: "boom" } },
    });
    setSupabase(stub);

    const { result } = renderHook(() =>
      useBookings(weekStart, dogsById, humansById),
    );
    await waitFor(() => expect(result.current.loading).toBe(false));

    const history = await result.current.fetchBookingHistoryForDog("dog-1");
    expect(history).toEqual([]);
  });

  it("mutation helpers no-op gracefully when supabase is unavailable", async () => {
    setSupabase(null);

    const { result } = renderHook(() =>
      useBookings(weekStart, dogsById, humansById),
    );
    await waitFor(() => expect(result.current.loading).toBe(false));

    const booking = { id: "b-1", slot: "09:00" };
    await expect(
      result.current.addBooking("2026-05-18", booking),
    ).resolves.toBe(booking);
    await expect(
      result.current.removeBooking("2026-05-18", "b-1"),
    ).resolves.toEqual({ success: true });
    await expect(
      result.current.updateBooking(booking, "2026-05-18", "2026-05-18"),
    ).resolves.toBe(booking);
    await expect(
      result.current.fetchBookingHistoryForDog("dog-1"),
    ).resolves.toEqual([]);
  });

  it("addBookingGroup sends the whole group to the RPC and lands every row", async () => {
    const twoDogs = {
      ...dogsById,
      "dog-2": { id: "dog-2", name: "Max", breed: "Labrador", human_id: "human-1" },
    };
    const stub = makeSupabaseStub({});
    setSupabase(stub);

    const { result } = renderHook(() =>
      useBookings(weekStart, twoDogs, humansById),
    );
    await waitFor(() => expect(result.current.loading).toBe(false));

    let saved;
    await act(async () => {
      saved = await result.current.addBookingGroup("2026-05-18", [
        { _dogId: "dog-1", slot: "09:00", size: "small", service: "full-groom" },
        { _dogId: "dog-2", slot: "09:00", size: "large", service: "bath-and-brush" },
      ]);
    });

    expect(stub.rpc).toHaveBeenCalledWith(
      "create_staff_booking_group",
      expect.objectContaining({
        p_booking_date: "2026-05-18",
        p_bookings: expect.arrayContaining([
          expect.objectContaining({ dog_id: "dog-1", slot: "09:00" }),
          expect.objectContaining({ dog_id: "dog-2", slot: "09:00" }),
        ]),
      }),
    );
    expect(saved).toHaveLength(2);
    expect(result.current.bookingsByDate["2026-05-18"]).toHaveLength(2);
    expect(result.current.error).toBeNull();
  });

  // Book from Inbox hands two dogs, each with its own service, to New booking
  // with WhatsApp preselected. Assert the rows the RPC writes — the far end —
  // keep each dog's service and the confirmation channel.
  it("addBookingGroup writes each dog's own service and the chosen confirmation channel", async () => {
    const twoDogs = {
      ...dogsById,
      "dog-2": { id: "dog-2", name: "Max", breed: "Labrador", human_id: "human-1" },
    };
    const stub = makeSupabaseStub({});
    setSupabase(stub);

    const { result } = renderHook(() =>
      useBookings(weekStart, twoDogs, humansById),
    );
    await waitFor(() => expect(result.current.loading).toBe(false));

    let saved;
    await act(async () => {
      saved = await result.current.addBookingGroup("2026-05-18", [
        { _dogId: "dog-1", slot: "09:00", size: "small", service: "bath-and-brush", confirmation_channel: "whatsapp", whatsapp_conversation_id: "conv-1" },
        { _dogId: "dog-2", slot: "09:00", size: "medium", service: "full-groom", confirmation_channel: "whatsapp", whatsapp_conversation_id: "conv-1" },
      ]);
    });

    const groupCall = stub.rpc.mock.calls.find(([fn]) => fn === "create_staff_booking_group");
    expect(groupCall).toBeDefined();
    const [, args] = groupCall;
    expect(args.p_booking_date).toBe("2026-05-18");
    expect(args.p_bookings).toEqual([
      expect.objectContaining({ dog_id: "dog-1", slot: "09:00", service: "bath-and-brush", confirmation_channel: "whatsapp", whatsapp_conversation_id: "conv-1" }),
      expect.objectContaining({ dog_id: "dog-2", slot: "09:00", service: "full-groom", confirmation_channel: "whatsapp", whatsapp_conversation_id: "conv-1" }),
    ]);
    // And the rows the hook keeps are those written rows.
    expect(saved.map((row) => [row._dogId, row.service])).toEqual([
      ["dog-1", "bath-and-brush"],
      ["dog-2", "full-groom"],
    ]);
  });

  it("addBookingGroup rolls back EVERY optimistic row when the RPC rejects", async () => {
    // The bug class this path exists to close (AUDIT-3): with independent
    // inserts, dog 2's capacity rejection left dog 1 booked. Atomic path:
    // one rejection → zero rows, and one friendly error.
    const twoDogs = {
      ...dogsById,
      "dog-2": { id: "dog-2", name: "Max", breed: "Labrador", human_id: "human-1" },
    };
    const stub = makeSupabaseStub({
      rpcImpl: () =>
        Promise.resolve({
          data: null,
          error: { code: "P0001", message: "Slot is full" },
        }),
    });
    setSupabase(stub);

    const { result } = renderHook(() =>
      useBookings(weekStart, twoDogs, humansById),
    );
    await waitFor(() => expect(result.current.loading).toBe(false));

    let saved;
    await act(async () => {
      saved = await result.current.addBookingGroup("2026-05-18", [
        { _dogId: "dog-1", slot: "09:00", size: "small", service: "full-groom" },
        { _dogId: "dog-2", slot: "09:00", size: "large", service: "bath-and-brush" },
      ]);
    });

    expect(saved).toBeNull();
    // No partial group: both optimistic rows are gone.
    expect(result.current.bookingsByDate["2026-05-18"] ?? []).toHaveLength(0);
    expect(result.current.error).toBeTruthy();
  });

  it("refetch issues a fresh week query and treats null data as empty", async () => {
    const stub = makeSupabaseStub({
      selectResult: { data: null, error: null },
    });
    setSupabase(stub);

    const { result } = renderHook(() =>
      useBookings(weekStart, dogsById, humansById),
    );
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.bookingsByDate).toEqual({});
    expect(stub.getFetchCount()).toBe(1);

    act(() => {
      result.current.refetch();
    });

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(stub.getFetchCount()).toBe(2);
  });
});
