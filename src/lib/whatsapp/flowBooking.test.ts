import { describe, expect, it } from "vitest";

import {
  addDays,
  addonOptions,
  availableDateOptions,
  availableGroupDateOptions,
  availableSlotOptions,
  type BookingInsert,
  bookingGroupSummary,
  bookingRef,
  bookingSummary,
  confirmBooking,
  confirmGroupBooking,
  type DogRow,
  type ExistingBooking,
  type FlowDb,
  formatDateLong,
  type GroupBookingItem,
  type GroupInsertResult,
  groupSlotOptions,
  type RescheduleSelector,
  type HumanRow,
  type InsertResult,
  isBookableOnline,
  listPetOptions,
  petOptions,
  sanitizeDayOverrides,
  serviceOptions,
} from "../../../supabase/functions/_shared/flowBooking.ts";
import type { SlotOverrides } from "../../../supabase/functions/_shared/capacity.ts";

const HUMAN: HumanRow = { id: "h1", name: "Sam", surname: "Lee", phone: "+447700900123" };

const DOGS: DogRow[] = [
  { id: "d1", name: "Bella", breed: "Cockapoo", size: "small", human_id: "h1" },
  { id: "d2", name: "Rex", breed: "Labrador", size: "large", human_id: "h1" },
];

interface GroupInsertCall {
  items: GroupBookingItem[];
  dateStr: string;
  humanId: string;
}

interface RescheduleCall {
  items: GroupBookingItem[];
  dateStr: string;
  humanId: string;
  old: RescheduleSelector;
}

interface FakeOpts {
  smallMed?: { booking_date: string; slot: string }[];
  largeDays?: { booking_date: string; has_capacity: boolean }[];
  insert?: (row: BookingInsert) => InsertResult;
  dogs?: DogRow[];
  // Multi-dog path: existing occupancy per date, and the group-insert result.
  bookingsByDate?: Record<string, ExistingBooking[]>;
  groupInsert?: (items: GroupBookingItem[], dateStr: string, humanId: string) => GroupInsertResult;
  // Atomic reschedule result. Default mirrors the RPC: new rows created and
  // the reviewed old rows cancelled in the same transaction.
  groupReschedule?: (
    items: GroupBookingItem[],
    dateStr: string,
    humanId: string,
    old: RescheduleSelector,
  ) => GroupInsertResult;
  // Staff seat blocks per date (already-sanitised day_settings.overrides).
  overridesByDate?: Record<string, Record<string, SlotOverrides>>;
  // Today's flagged last-minute slots (get_immediate_slots rows).
  immediateRows?: Array<{ setting_date: string; slot: string }>;
}

function makeDb(opts: FakeOpts = {}): {
  db: FlowDb;
  inserted: BookingInsert[];
  groupInserts: GroupInsertCall[];
  reschedules: RescheduleCall[];
} {
  const inserted: BookingInsert[] = [];
  const groupInserts: GroupInsertCall[] = [];
  const reschedules: RescheduleCall[] = [];
  const dogs = opts.dogs ?? DOGS;
  const db: FlowDb = {
    getHumanByPhone: async (phone) => (phone === HUMAN.phone ? HUMAN : null),
    getDogsByHuman: async (humanId) => dogs.filter((d) => d.human_id === humanId),
    getDogById: async (id) => dogs.find((d) => d.id === id) ?? null,
    getPricing: async () => null,
    getSmallMediumAvailability: async () => opts.smallMed ?? [],
    getLargeDogDays: async () => opts.largeDays ?? [],
    insertBooking: async (row) => {
      inserted.push(row);
      return opts.insert ? opts.insert(row) : { id: "booking-uuid-1" };
    },
    getBookingsForDate: async (dateStr) => opts.bookingsByDate?.[dateStr] ?? [],
    getDayOverrides: async (dateStr) => opts.overridesByDate?.[dateStr] ?? {},
    getImmediateSlots: async () => opts.immediateRows ?? [],
    insertBookingGroup: async (items, dateStr, humanId) => {
      groupInserts.push({ items, dateStr, humanId });
      return opts.groupInsert
        ? opts.groupInsert(items, dateStr, humanId)
        : { ids: items.map((_, i) => `grp-${i}`) };
    },
    rescheduleBookingGroup: async (items, dateStr, humanId, old) => {
      reschedules.push({ items, dateStr, humanId, old });
      return opts.groupReschedule
        ? opts.groupReschedule(items, dateStr, humanId, old)
        : {
            ids: items.map((_, i) => `new-${i}`),
            cancelledIds: old.expectedOldIds ?? ["old-0"],
          };
    },
  };
  return { db, inserted, groupInserts, reschedules };
}

describe("option builders", () => {
  it("lists pets with breed and size", () => {
    expect(petOptions(DOGS)).toEqual([
      { id: "d1", title: "Bella", description: "Cockapoo · Small" },
      { id: "d2", title: "Rex", description: "Labrador · Large" },
    ]);
  });

  it("filters services by size and labels 'from' prices", () => {
    const small = serviceOptions("small", null);
    // Guide prices always read "from £X" (the salon never quotes fixed).
    expect(small.find((s) => s.id === "puppy-groom")?.description).toBe("from £38");
    expect(small.find((s) => s.id === "full-groom")?.description).toBe("from £42");

    // puppy-groom is N/A for large dogs, so it must not be offered.
    const large = serviceOptions("large", null);
    expect(large.some((s) => s.id === "puppy-groom")).toBe(false);
    expect(large.find((s) => s.id === "full-groom")?.description).toBe("from £60");
  });

  it("honours DB pricing overrides", () => {
    const pricing = { "full-groom": { small: "£50+", medium: "£55+", large: "£70+" } };
    expect(serviceOptions("small", pricing).find((s) => s.id === "full-groom")?.description)
      .toBe("from £50");
  });

  it("labels add-on prices", () => {
    const opts = addonOptions();
    expect(opts.find((a) => a.id === "Flea Bath")?.description).toBe("+£10");
    expect(opts.find((a) => a.id === "Anal Glands")?.description).toBe("+£10");
    expect(opts.find((a) => a.id === "Sensitive Shampoo")?.description).toBe("");
  });

  it("builds a pet list through FlowDb", async () => {
    const { db } = makeDb();
    expect((await listPetOptions(db, "h1")).options).toHaveLength(2);
  });
});

describe("availability", () => {
  it("dedupes small/medium days with any free slot", async () => {
    const { db } = makeDb({
      smallMed: [
        { booking_date: "2026-06-02", slot: "09:00" },
        { booking_date: "2026-06-02", slot: "09:30" },
        { booking_date: "2026-06-03", slot: "10:00" },
      ],
    });
    const dates = await availableDateOptions(db, "small", new Date("2026-05-26T09:00:00Z"));
    expect(dates.map((d) => d.id)).toEqual(["2026-06-02", "2026-06-03"]);
    expect(dates[0].title).toBe("Tuesday 2 June");
  });

  it("uses per-day capacity for large dogs", async () => {
    const { db } = makeDb({
      largeDays: [
        { booking_date: "2026-06-02", has_capacity: true },
        { booking_date: "2026-06-03", has_capacity: false },
      ],
    });
    const dates = await availableDateOptions(db, "large", new Date("2026-05-26T09:00:00Z"));
    expect(dates.map((d) => d.id)).toEqual(["2026-06-02"]);
  });

  it("keeps non-canonical slots in slot options, ordered chronologically", async () => {
    const { slotOptions } = await import("../../../supabase/functions/_shared/flowBooking.ts");
    const options = slotOptions(["14:00", "09:00", "13:30", "junk"]);
    expect(options.map((o) => o.id)).toEqual(["09:00", "13:30", "14:00"]);
    expect(options[1].title).toBe("1:30 pm");
  });

  it("orders small/medium slots by the grid", async () => {
    const { db } = makeDb({
      smallMed: [
        { booking_date: "2026-06-02", slot: "10:30" },
        { booking_date: "2026-06-02", slot: "09:00" },
        { booking_date: "2026-06-03", slot: "08:30" },
      ],
    });
    const slots = await availableSlotOptions(db, "small", "2026-06-02");
    expect(slots.map((s) => s.id)).toEqual(["09:00", "10:30"]);
    expect(slots[0].title).toBe("9:00 am");
  });

  it("returns candidate slots for large dogs", async () => {
    const { db } = makeDb();
    const slots = await availableSlotOptions(db, "large", "2026-06-02");
    expect(slots.map((s) => s.id)).toEqual(["08:30", "09:00", "12:00", "12:30", "13:00"]);
  });
});

describe("confirmBooking", () => {
  const base = {
    humanId: "h1",
    dogId: "d1",
    serviceId: "full-groom",
    dateStr: "2026-06-02",
    slot: "09:30",
    addons: ["Flea Bath"],
  };

  it("inserts and returns a reference on success", async () => {
    const { db, inserted } = makeDb({ insert: () => ({ id: "abc12345-0000-0000-0000-000000000000" }) });
    const res = await confirmBooking(db, base);
    expect(res).toEqual({ ok: true, bookingId: "abc12345-0000-0000-0000-000000000000", size: "small" });
    expect(inserted[0]).toMatchObject({
      booking_date: "2026-06-02",
      slot: "09:30",
      dog_id: "d1",
      size: "small",
      service: "full-groom",
      status: "Booked",
      confirmed: false,
      addons: ["Flea Bath"],
      source: "whatsapp_flow",
    });
    expect(bookingRef(res.ok ? res.bookingId : "")).toBe("SD-ABC123");
  });

  it("pins size from the dog row, not the client", async () => {
    const { inserted, db } = makeDb({ insert: () => ({ id: "x" }) });
    await confirmBooking(db, { ...base, dogId: "d2" }); // Rex is large
    expect(inserted[0].size).toBe("large");
  });

  it("maps the capacity trigger (P0001) to slot_taken, without showing the raw message", async () => {
    // This assertion used to be `message: "Slot is full"` — it pinned the leak
    // ADR 008 closes. The raw gate text is engineer-facing and now travels as
    // `detail` (for booking_denials.reason_detail and the reason mapper) while
    // the customer reads friendly copy.
    const { db } = makeDb({
      insert: () => ({ errorCode: "P0001", errorMessage: "Slot is full" }),
    });
    const res = await confirmBooking(db, base);
    expect(res).toEqual({
      ok: false,
      kind: "slot_taken",
      message: "That time’s just been taken. Please choose another — there’s usually one free close by.",
      detail: "Slot is full",
    });
  });

  it("rejects a dog that isn't the caller's", async () => {
    const { db } = makeDb();
    const res = await confirmBooking(db, { ...base, humanId: "someone-else" });
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.kind).toBe("ownership");
  });

  it("surfaces generic insert errors", async () => {
    const { db } = makeDb({ insert: () => ({ errorCode: "23505", errorMessage: "duplicate" }) });
    const res = await confirmBooking(db, base);
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.kind).toBe("error");
  });
});

describe("date + summary helpers", () => {
  it("formats dates and adds days without TZ drift", () => {
    expect(formatDateLong("2026-06-02")).toBe("Tuesday 2 June");
    expect(addDays("2026-06-02", 60)).toBe("2026-08-01");
  });

  it("builds a readable summary", () => {
    const summary = bookingSummary({
      dogName: "Bella",
      serviceId: "full-groom",
      size: "small",
      pricing: null,
      addons: ["Flea Bath"],
      dateStr: "2026-06-02",
      slot: "09:30",
    });
    expect(summary).toContain("Bella — Full Groom");
    expect(summary).toContain("Tuesday 2 June at 9:30 am");
    expect(summary).toContain("Add-ons: Flea Bath");
    expect(summary).toContain("From £42");
  });
});

// ── Multi-dog (group) booking ──────────────────────────────────
const TWO_SMALL: DogRow[] = [
  { id: "s1", name: "Bella", breed: "Cockapoo", size: "small", human_id: "h1" },
  { id: "s2", name: "Coco", breed: "Bichon", size: "small", human_id: "h1" },
];

describe("groupSlotOptions", () => {
  it("offers drop-off times the whole group fits, ordered by the grid", async () => {
    // Empty day: two small dogs fit in any single slot (2 seats each).
    const { db } = makeDb({ dogs: TWO_SMALL, bookingsByDate: { "2026-06-02": [] } });
    const slots = await groupSlotOptions(
      db,
      [{ id: "s1", size: "small" }, { id: "s2", size: "small" }],
      "2026-06-02",
    );
    const ids = slots.map((s) => s.id);
    expect(ids).toContain("09:00");
    // Ordered by the canonical grid (08:30 before 09:00 before 13:00).
    expect(ids).toEqual([...ids].sort((a, b) => a.localeCompare(b)));
  });
});

describe("staff seat blocks in the Flow slot picker", () => {
  it("drops a slot when the blocked seat plus an existing booking fill it", async () => {
    // Booking occupies seat index 0, staff blocked the remaining seat (index
    // 1) — the slot has no free seat, so it must not be offered. Before the
    // fix the Flow ignored overrides and offered it anyway.
    const { db } = makeDb({
      dogs: TWO_SMALL,
      bookingsByDate: { "2026-06-02": [{ slot: "09:00", size: "small" }] },
      overridesByDate: { "2026-06-02": { "09:00": { 1: "blocked" } } },
    });
    const slots = await groupSlotOptions(db, [{ id: "s1", size: "small" }], "2026-06-02");
    expect(slots.map((s) => s.id)).not.toContain("09:00");
  });

  it("drops a slot entirely when both seats are blocked", async () => {
    const { db } = makeDb({
      dogs: TWO_SMALL,
      bookingsByDate: { "2026-06-02": [] },
      overridesByDate: { "2026-06-02": { "09:00": { 0: "blocked", 1: "blocked" } } },
    });
    const slots = await groupSlotOptions(db, [{ id: "s1", size: "small" }], "2026-06-02");
    expect(slots.map((s) => s.id)).not.toContain("09:00");
  });

  it("still offers a slot with one blocked seat to a single dog", async () => {
    const { db } = makeDb({
      dogs: TWO_SMALL,
      bookingsByDate: { "2026-06-02": [] },
      overridesByDate: { "2026-06-02": { "09:00": { 0: "blocked" } } },
    });
    const slots = await groupSlotOptions(db, [{ id: "s1", size: "small" }], "2026-06-02");
    expect(slots.map((s) => s.id)).toContain("09:00");
  });
});

describe("same-day (last minute) slots in the Flow", () => {
  // groupAllocations keys "today" off toDateStr(now) — pin `now` so the
  // fixture dates below are today/not-today deterministically. 12:00 UTC is
  // the same calendar day in London year-round.
  const NOW = new Date("2026-06-02T12:00:00Z");
  const TODAY = "2026-06-02";

  it("offers only flagged slots for today", async () => {
    const { db } = makeDb({
      dogs: TWO_SMALL,
      bookingsByDate: { [TODAY]: [] },
      immediateRows: [{ setting_date: TODAY, slot: "10:00" }],
    });
    const slots = await groupSlotOptions(db, [{ id: "s1", size: "small" }], TODAY, NOW);
    expect(slots.map((s) => s.id)).toEqual(["10:00"]);
  });

  it("offers nothing for today when no slot is flagged", async () => {
    const { db } = makeDb({ dogs: TWO_SMALL, bookingsByDate: { [TODAY]: [] } });
    const slots = await groupSlotOptions(db, [{ id: "s1", size: "small" }], TODAY, NOW);
    expect(slots).toEqual([]);
  });

  it("leaves future dates unfiltered", async () => {
    const { db } = makeDb({
      dogs: TWO_SMALL,
      bookingsByDate: { "2026-06-03": [] },
      immediateRows: [{ setting_date: TODAY, slot: "10:00" }],
    });
    const slots = await groupSlotOptions(db, [{ id: "s1", size: "small" }], "2026-06-03", NOW);
    expect(slots.length).toBeGreaterThan(1);
  });

  it("labels today's date option Today — last minute", async () => {
    const { db } = makeDb({
      smallMed: [
        { booking_date: TODAY, slot: "10:00" },
        { booking_date: "2026-06-03", slot: "09:00" },
      ],
    });
    const dates = await availableDateOptions(db, "small", NOW);
    expect(dates[0]).toEqual({ id: TODAY, title: "Today — last minute" });
    expect(dates[1].title).toBe("Wednesday 3 June");
  });

  it("offers a flagged EXTRA slot for today — and nothing unflagged", async () => {
    // Staff added an ad-hoc 14:00 and opened it for immediate booking: the
    // grid extends beyond the canonical 13:00 ceiling for today only.
    const { db } = makeDb({
      dogs: TWO_SMALL,
      bookingsByDate: { [TODAY]: [] },
      immediateRows: [{ setting_date: TODAY, slot: "14:00" }],
    });
    const slots = await groupSlotOptions(db, [{ id: "s1", size: "small" }], TODAY, NOW);
    expect(slots).toEqual([{ id: "14:00", title: "2:00 pm" }]);
  });

  it("intersects large-dog candidates with today's flags", async () => {
    const { db } = makeDb({
      immediateRows: [{ setting_date: TODAY, slot: "12:00" }],
    });
    const slots = await availableSlotOptions(db, "large", TODAY, NOW);
    expect(slots.map((s) => s.id)).toEqual(["12:00"]);
  });

  it("bounces a today CONFIRM on an unflagged slot to the slot_taken retry", async () => {
    // The customer picked 09:00 while it was flagged; the flag lapsed before
    // CONFIRM. groupAllocations re-filters, so no insert is attempted.
    const { db, groupInserts } = makeDb({
      dogs: TWO_SMALL,
      bookingsByDate: { [TODAY]: [] },
      immediateRows: [],
    });
    const res = await confirmGroupBooking(
      db,
      {
        humanId: "h1",
        dateStr: TODAY,
        dropOff: "09:00",
        dogs: [{ dogId: "s1", serviceId: "full-groom", addons: [] }],
      },
      NOW,
    );
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.kind).toBe("slot_taken");
    expect(groupInserts).toHaveLength(0);
  });
});

describe("sanitizeDayOverrides", () => {
  it("keeps well-formed per-seat overrides", () => {
    expect(sanitizeDayOverrides({ "09:00": { "0": "blocked", "1": "open" } })).toEqual({
      "09:00": { 0: "blocked", 1: "open" },
    });
  });

  it("drops malformed legacy shapes (date keys, numeric values) and junk", () => {
    // Real prod drift: a date-keyed row with numeric seat values.
    expect(sanitizeDayOverrides({ "2026-04-06": { "09:00": 0 } })).toEqual({});
    expect(sanitizeDayOverrides({ "09:00": { "0": 1 } })).toEqual({});
    expect(sanitizeDayOverrides({ "09:00": { seat: "blocked" } })).toEqual({});
    expect(sanitizeDayOverrides(null)).toEqual({});
    expect(sanitizeDayOverrides("nope")).toEqual({});
    expect(sanitizeDayOverrides([{ "09:00": { "0": "blocked" } }])).toEqual({});
  });

  it("keeps the good slots while dropping the bad", () => {
    expect(
      sanitizeDayOverrides({
        "09:00": { "0": "blocked" },
        "2026-04-06": { "09:00": 0 },
      }),
    ).toEqual({ "09:00": { 0: "blocked" } });
  });
});

describe("confirmGroupBooking", () => {
  const baseTwo = {
    humanId: "h1",
    dateStr: "2026-06-02",
    dropOff: "09:00",
    dogs: [
      { dogId: "s1", serviceId: "full-groom", addons: ["Flea Bath"] },
      { dogId: "s2", serviceId: "bath-and-brush", addons: [] },
    ],
  };

  it("inserts one group with a row per dog and returns all ids", async () => {
    const { db, groupInserts } = makeDb({
      dogs: TWO_SMALL,
      bookingsByDate: { "2026-06-02": [] },
      groupInsert: (items) => ({ ids: items.map((_, i) => `id-${i}`) }),
    });
    const res = await confirmGroupBooking(db, baseTwo);
    expect(res.ok).toBe(true);
    if (res.ok) expect(res.bookingIds).toHaveLength(2);
    expect(groupInserts).toHaveLength(1);
    expect(groupInserts[0].items).toHaveLength(2);
    // Each dog carried its own service; size is pinned from the dog row.
    const s1 = groupInserts[0].items.find((i) => i.dog_id === "s1");
    const s2 = groupInserts[0].items.find((i) => i.dog_id === "s2");
    expect(s1).toMatchObject({ service: "full-groom", size: "small", slot: "09:00", addons: ["Flea Bath"] });
    expect(s2).toMatchObject({ service: "bath-and-brush", size: "small", slot: "09:00" });
  });

  it("books a single dog as a group of one", async () => {
    const { db, groupInserts } = makeDb({ dogs: TWO_SMALL, bookingsByDate: { "2026-06-02": [] } });
    const res = await confirmGroupBooking(db, {
      humanId: "h1",
      dateStr: "2026-06-02",
      dropOff: "09:00",
      dogs: [{ dogId: "s1", serviceId: "full-groom", addons: [] }],
    });
    expect(res.ok).toBe(true);
    expect(groupInserts[0].items).toHaveLength(1);
  });

  it("rejects when a dog isn't on the caller's account", async () => {
    const { db } = makeDb({ dogs: TWO_SMALL, bookingsByDate: { "2026-06-02": [] } });
    const res = await confirmGroupBooking(db, {
      ...baseTwo,
      dogs: [{ dogId: "s1", serviceId: "full-groom", addons: [] }, { dogId: "stranger", serviceId: "full-groom", addons: [] }],
    });
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.kind).toBe("ownership");
  });

  it("maps the capacity trigger (P0001) to slot_taken", async () => {
    const { db } = makeDb({
      dogs: TWO_SMALL,
      bookingsByDate: { "2026-06-02": [] },
      groupInsert: () => ({ errorCode: "P0001", errorMessage: "Slot is full" }),
    });
    const res = await confirmGroupBooking(db, baseTwo);
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.kind).toBe("slot_taken");
  });

  it("retries (slot_taken) when the chosen drop-off no longer fits the group", async () => {
    const { db, groupInserts } = makeDb({ dogs: TWO_SMALL, bookingsByDate: { "2026-06-02": [] } });
    const res = await confirmGroupBooking(db, { ...baseTwo, dropOff: "07:00" }); // not a real grid slot
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.kind).toBe("slot_taken");
    expect(groupInserts).toHaveLength(0); // never attempted the insert
  });
});

describe("availableGroupDateOptions", () => {
  it("uses small/medium availability when no large dog is in the group", async () => {
    const { db } = makeDb({
      dogs: TWO_SMALL,
      smallMed: [{ booking_date: "2026-06-02", slot: "09:00" }],
      largeDays: [{ booking_date: "2026-06-03", has_capacity: true }],
    });
    const dates = await availableGroupDateOptions(
      db,
      [{ id: "s1", size: "small" }, { id: "s2", size: "small" }],
      new Date("2026-05-26T09:00:00Z"),
    );
    expect(dates.map((d) => d.id)).toEqual(["2026-06-02"]);
  });

  it("falls back to large-dog day capacity when the group includes a large dog", async () => {
    const { db } = makeDb({
      smallMed: [{ booking_date: "2026-06-02", slot: "09:00" }],
      largeDays: [{ booking_date: "2026-06-03", has_capacity: true }],
    });
    const dates = await availableGroupDateOptions(
      db,
      [{ id: "d1", size: "small" }, { id: "d2", size: "large" }],
      new Date("2026-05-26T09:00:00Z"),
    );
    expect(dates.map((d) => d.id)).toEqual(["2026-06-03"]);
  });

  it("drops a day the RPC lists but the 2-2-1 rules and daily cap leave full", async () => {
    // 14 dogs booked (the daily cap), several slots only half full on paper —
    // the per-slot RPC still returns the day; the allocator finds no time.
    const full: ExistingBooking[] = [
      ["08:30", 2], ["09:00", 2], ["09:30", 1], ["10:00", 2], ["10:30", 2],
      ["11:00", 1], ["12:00", 2], ["12:30", 1], ["13:00", 1],
    ].flatMap(([slot, n]) => Array.from({ length: n as number }, () => ({ slot: slot as string, size: "small" })));
    const { db } = makeDb({
      dogs: TWO_SMALL,
      smallMed: [
        { booking_date: "2026-06-02", slot: "09:30" },
        { booking_date: "2026-06-02", slot: "11:00" },
        { booking_date: "2026-06-03", slot: "09:00" },
      ],
      bookingsByDate: { "2026-06-02": full, "2026-06-03": [] },
    });
    const dates = await availableGroupDateOptions(
      db,
      [{ id: "s1", size: "small" }, { id: "s2", size: "small" }],
      new Date("2026-05-26T09:00:00Z"),
    );
    expect(dates.map((d) => d.id)).toEqual(["2026-06-03"]);
  });

  it("batches candidate-date checks into a single range call when range readers exist", async () => {
    const full: ExistingBooking[] = [
      ["08:30", 2], ["09:00", 2], ["09:30", 1], ["10:00", 2], ["10:30", 2],
      ["11:00", 1], ["12:00", 2], ["12:30", 1], ["13:00", 1],
    ].flatMap(([slot, n]) => Array.from({ length: n as number }, () => ({ slot: slot as string, size: "small" })));

    const { db } = makeDb({
      dogs: TWO_SMALL,
      smallMed: [
        { booking_date: "2026-06-02", slot: "09:30" },
        { booking_date: "2026-06-03", slot: "09:00" },
        { booking_date: "2026-06-09", slot: "09:00" },
      ],
    });

    let rangeBookingCalls = 0;
    let rangeOverrideCalls = 0;
    let perDateCalls = 0;
    db.getBookingsForDate = async () => {
      perDateCalls += 1;
      return [];
    };
    db.getBookingsForDateRange = async (fromDate, toDate) => {
      rangeBookingCalls += 1;
      expect(fromDate).toBe("2026-06-02");
      expect(toDate).toBe("2026-06-09");
      return full.map((b) => ({ ...b, booking_date: "2026-06-02" }));
    };
    db.getDayOverridesForDateRange = async () => {
      rangeOverrideCalls += 1;
      const allBlocked = Object.fromEntries(
        ["08:30", "09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "12:00", "12:30", "13:00"]
          .map((slot) => [slot, { 0: "blocked" as const, 1: "blocked" as const }]),
      );
      return { "2026-06-09": allBlocked };
    };

    const dates = await availableGroupDateOptions(
      db,
      [{ id: "s1", size: "small" }, { id: "s2", size: "small" }],
      new Date("2026-05-26T09:00:00Z"),
    );

    expect(rangeBookingCalls).toBe(1);
    expect(rangeOverrideCalls).toBe(1);
    expect(perDateCalls).toBe(0);
    expect(dates.map((d) => d.id)).toEqual(["2026-06-03"]);
  });
});

describe("bookingGroupSummary", () => {
  it("lists the day once then a line per dog with prices", () => {
    const summary = bookingGroupSummary({
      dogs: [
        { dogName: "Bella", serviceId: "full-groom", size: "small", addons: ["Flea Bath"] },
        { dogName: "Coco", serviceId: "bath-and-brush", size: "small", addons: [] },
      ],
      pricing: null,
      dateStr: "2026-06-02",
      dropOff: "09:00",
    });
    expect(summary).toContain("Tuesday 2 June at 9:00 am");
    expect(summary).toContain("Bella — Full Groom (from £42)");
    expect(summary).toContain("Coco — Bath & Brush (from £38)");
    expect(summary).toContain("Add-ons: Flea Bath");
  });
});

// ── Regression: the WhatsApp reschedule duplicate-booking defect ──────
//
// The previous implementation created the replacement and THEN cancelled the
// old visit in a second statement. When that cancel failed it logged
// "DUPLICATE-RISK" and still reported success, leaving the customer with two
// live appointments. These tests pin the fixed contract: one atomic call, and
// no path that creates without cancelling.
describe("confirmGroupBooking — atomic reschedule", () => {
  const baseTwo = {
    humanId: "h1",
    dateStr: "2026-06-02",
    dropOff: "09:00",
    dogs: [
      { dogId: "s1", serviceId: "full-groom", addons: ["Flea Bath"] },
      { dogId: "s2", serviceId: "bath-and-brush", addons: [] },
    ],
  };
  const replaces = {
    groupId: "old-group-1",
    bookingId: null,
    expectedOldIds: ["old-a", "old-b"],
    flowToken: "flow-reschedule-1",
    expectedOldSnapshot: [
      {
        booking_id: "old-a",
        dog_id: "s1",
        booking_date: "2026-06-01",
        slot: "09:00",
        service: "full-groom",
      },
      {
        booking_id: "old-b",
        dog_id: "s2",
        booking_date: "2026-06-01",
        slot: "09:30",
        service: "bath-and-brush",
      },
    ],
  };

  it("routes a reschedule through the atomic RPC and never the plain insert", async () => {
    const { db, groupInserts, reschedules } = makeDb({
      dogs: TWO_SMALL,
      bookingsByDate: { "2026-06-02": [] },
    });
    const res = await confirmGroupBooking(db, { ...baseTwo, replaces });

    expect(res.ok).toBe(true);
    // The non-atomic create path must not be used for a reschedule at all.
    expect(groupInserts).toHaveLength(0);
    expect(reschedules).toHaveLength(1);
    expect(reschedules[0].old).toEqual(replaces);
    if (res.ok) {
      expect(res.bookingIds).toHaveLength(2);
      // The same call reports what it cancelled, so success genuinely means
      // "moved", not "created and hopefully cancelled".
      expect(res.cancelledBookingIds).toEqual(["old-a", "old-b"]);
    }
  });

  it("passes the reviewed old booking ids so a mid-Flow staff edit is caught", async () => {
    const { db, reschedules } = makeDb({
      dogs: TWO_SMALL,
      bookingsByDate: { "2026-06-02": [] },
    });
    await confirmGroupBooking(db, { ...baseTwo, replaces });
    expect(reschedules[0].old.expectedOldIds).toEqual(["old-a", "old-b"]);
  });

  it("reports old_visit_unavailable and creates nothing when the old visit changed", async () => {
    const { db, groupInserts } = makeDb({
      dogs: TWO_SMALL,
      bookingsByDate: { "2026-06-02": [] },
      groupReschedule: () => ({
        errorCode: "P0002",
        errorMessage: "reschedule_old_visit_changed",
      }),
    });
    const res = await confirmGroupBooking(db, { ...baseTwo, replaces });

    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.kind).toBe("old_visit_unavailable");
      // Never a success message, and never a capacity retry that would tempt
      // the customer into booking a second appointment.
      expect(res.kind).not.toBe("slot_taken");
    }
    expect(groupInserts).toHaveLength(0);
  });

  it("still maps capacity rejection to slot_taken, having cancelled nothing", async () => {
    const { db } = makeDb({
      dogs: TWO_SMALL,
      bookingsByDate: { "2026-06-02": [] },
      groupReschedule: () => ({ errorCode: "P0001", errorMessage: "Slot is full" }),
    });
    const res = await confirmGroupBooking(db, { ...baseTwo, replaces });
    expect(res.ok).toBe(false);
    // The retry screen must still work: the whole transaction rolled back, so
    // the customer keeps the appointment they already had.
    if (!res.ok) expect(res.kind).toBe("slot_taken");
  });

  it("never reports success when the RPC returns no new rows", async () => {
    const { db } = makeDb({
      dogs: TWO_SMALL,
      bookingsByDate: { "2026-06-02": [] },
      groupReschedule: () => ({ ids: [], cancelledIds: [] }),
    });
    const res = await confirmGroupBooking(db, { ...baseTwo, replaces });
    expect(res.ok).toBe(false);
  });

  it("refuses an incomplete replacement-id set from the atomic RPC", async () => {
    // A two-dog visit has exactly two replacement rows. Treating a partial
    // RPC response as success tells the customer that both dogs were moved
    // when only one durable id was returned.
    const { db } = makeDb({
      dogs: TWO_SMALL,
      bookingsByDate: { "2026-06-02": [] },
      groupReschedule: () => ({ ids: ["new-a"], cancelledIds: ["old-a", "old-b"] }),
    });

    const res = await confirmGroupBooking(db, { ...baseTwo, replaces });

    expect(res.ok).toBe(false);
  });

  it("refuses duplicate replacement ids from the atomic RPC", async () => {
    const { db } = makeDb({
      dogs: TWO_SMALL,
      bookingsByDate: { "2026-06-02": [] },
      groupReschedule: () => ({ ids: ["new-a", "new-a"], cancelledIds: ["old-a", "old-b"] }),
    });

    const res = await confirmGroupBooking(db, { ...baseTwo, replaces });

    expect(res.ok).toBe(false);
  });

  it("refuses an unexpected extra replacement id from the atomic RPC", async () => {
    const { db } = makeDb({
      dogs: TWO_SMALL,
      bookingsByDate: { "2026-06-02": [] },
      groupReschedule: () => ({ ids: ["new-a", "new-b", "new-c"], cancelledIds: ["old-a", "old-b"] }),
    });

    const res = await confirmGroupBooking(db, { ...baseTwo, replaces });

    expect(res.ok).toBe(false);
  });

  it("refuses an incomplete cancelled-id set from the atomic RPC", async () => {
    const { db } = makeDb({
      dogs: TWO_SMALL,
      bookingsByDate: { "2026-06-02": [] },
      groupReschedule: () => ({ ids: ["new-a", "new-b"], cancelledIds: ["old-a"] }),
    });

    const res = await confirmGroupBooking(db, { ...baseTwo, replaces });

    expect(res.ok).toBe(false);
  });

  it("refuses duplicate cancelled ids from the atomic RPC", async () => {
    const { db } = makeDb({
      dogs: TWO_SMALL,
      bookingsByDate: { "2026-06-02": [] },
      groupReschedule: () => ({ ids: ["new-a", "new-b"], cancelledIds: ["old-a", "old-a"] }),
    });

    const res = await confirmGroupBooking(db, { ...baseTwo, replaces });

    expect(res.ok).toBe(false);
  });

  it("refuses a cancelled-id set that does not match the reviewed visit", async () => {
    const { db } = makeDb({
      dogs: TWO_SMALL,
      bookingsByDate: { "2026-06-02": [] },
      groupReschedule: () => ({ ids: ["new-a", "new-b"], cancelledIds: ["old-a", "some-other-old-row"] }),
    });

    const res = await confirmGroupBooking(db, { ...baseTwo, replaces });

    expect(res.ok).toBe(false);
  });

  it("fails safely when the atomic reschedule adapter is unavailable", async () => {
    const { db } = makeDb({
      dogs: TWO_SMALL,
      bookingsByDate: { "2026-06-02": [] },
    });
    db.rescheduleBookingGroup = undefined;

    const res = await confirmGroupBooking(db, { ...baseTwo, replaces });

    expect(res.ok).toBe(false);
  });

  it("leaves an ordinary booking on the plain insert path", async () => {
    const { db, groupInserts, reschedules } = makeDb({
      dogs: TWO_SMALL,
      bookingsByDate: { "2026-06-02": [] },
    });
    const res = await confirmGroupBooking(db, baseTwo);
    expect(res.ok).toBe(true);
    expect(groupInserts).toHaveLength(1);
    expect(reschedules).toHaveLength(0);
  });

  it("applies ownership and allocation checks before any reschedule write", async () => {
    const { db, reschedules } = makeDb({
      dogs: TWO_SMALL,
      bookingsByDate: { "2026-06-02": [] },
    });
    const strangerDog = await confirmGroupBooking(db, {
      ...baseTwo,
      replaces,
      dogs: [
        { dogId: "s1", serviceId: "full-groom", addons: [] },
        { dogId: "stranger", serviceId: "full-groom", addons: [] },
      ],
    });
    expect(strangerDog.ok).toBe(false);
    if (!strangerDog.ok) expect(strangerDog.kind).toBe("ownership");

    const badSlot = await confirmGroupBooking(db, {
      ...baseTwo,
      replaces,
      dropOff: "07:00",
    });
    expect(badSlot.ok).toBe(false);

    // Neither rejection reached the database, so nothing was cancelled.
    expect(reschedules).toHaveLength(0);
  });
});

// The Flow used to offer every dog on file and only fail at the gate: a dog
// with no recorded size reached a service screen with NOTHING on it (every
// service filters out on an unrecognised size), and a pregnant dog was refused
// only at insert. The portal greys both out at step 1; the Flow now hides them
// (issue #682, "hide" chosen over "show disabled" — WhatsApp Flow list
// controls can't express a disabled row).
describe("unbookable dogs are hidden from the picker (#682)", () => {
  const sized = { id: "ok", name: "Bella", breed: "Cockapoo", size: "small", human_id: "h1" };
  const unsized = { id: "nosize", name: "Pip", breed: "Terrier", size: null, human_id: "h1" };
  const pregnant = { id: "preg", name: "Nell", breed: "Poodle", size: "medium", human_id: "h1", is_pregnant: true };

  it("keeps a dog that is sized and not pregnant", () => {
    expect(isBookableOnline(sized as never)).toBe(true);
  });

  it("rejects a dog with no recorded size", () => {
    expect(isBookableOnline(unsized as never)).toBe(false);
    // and anything outside the three known values, not just null
    expect(isBookableOnline({ ...sized, size: "gigantic" } as never)).toBe(false);
    expect(isBookableOnline({ ...sized, size: "" } as never)).toBe(false);
  });

  it("rejects a pregnant dog even when it is sized", () => {
    expect(isBookableOnline(pregnant as never)).toBe(false);
  });

  it("omits them from petOptions, keeping the bookable ones", () => {
    const opts = petOptions([sized, unsized, pregnant] as never);
    expect(opts.map((o) => o.id)).toEqual(["ok"]);
  });

  it("reports how many it hid, so the caller can tell the empty cases apart", async () => {
    const { db } = makeDb({ dogs: [sized, unsized, pregnant] as never });
    const listing = await listPetOptions(db, "h1");
    expect(listing).toMatchObject({ hiddenCount: 2, totalOnFile: 3 });
    expect(listing.options).toHaveLength(1);
  });

  it("distinguishes 'no dogs on file' from 'dogs on file, none bookable'", async () => {
    // This is the distinction that matters: telling an existing customer to
    // "reply new and we'll get you registered" would create a duplicate record.
    const none = await listPetOptions(makeDb({ dogs: [] as never }).db, "h1");
    expect(none).toMatchObject({ options: [], hiddenCount: 0, totalOnFile: 0 });

    const allHidden = await listPetOptions(makeDb({ dogs: [unsized, pregnant] as never }).db, "h1");
    expect(allHidden.options).toHaveLength(0);
    expect(allHidden.totalOnFile).toBe(2); // → the "we need to check something" message
  });
});

describe("a dog hidden for want of a size asks staff to confirm it (#963)", () => {
  const sized = { id: "ok", name: "Bella", breed: "Cockapoo", size: "small", human_id: "h1" };
  const unsized = { id: "nosize", name: "Pip", breed: "Terrier", size: null, human_id: "h1" };
  const unsizedToo = { id: "nosize2", name: "Dot", breed: "Pug", size: "", human_id: "h1" };
  const pregnant = { id: "preg", name: "Nell", breed: "Poodle", size: "medium", human_id: "h1", is_pregnant: true };
  const pregnantUnsized = { id: "pregnosize", name: "Fern", breed: null, size: null, human_id: "h1", is_pregnant: true };

  function withRequests(dogs: unknown[], answer: (id: string) => boolean | Promise<boolean>) {
    const asked: string[] = [];
    const { db } = makeDb({ dogs: dogs as never });
    db.requestSizeCheck = async (id) => {
      asked.push(id);
      return await answer(id);
    };
    return { db, asked };
  }

  it("raises one request per unsized dog and none for sized or pregnant ones", async () => {
    const { db, asked } = withRequests([sized, unsized, unsizedToo, pregnant, pregnantUnsized], () => true);
    const listing = await listPetOptions(db, "h1");
    // The two plain unsized dogs; not the sized one (bookable), not the pregnant
    // sized one (hidden for its own reason), and not the pregnant unsized one
    // (the Flow's message sends it to a human either way).
    expect(asked.sort()).toEqual(["nosize", "nosize2"]);
    expect(listing).toMatchObject({ hiddenCount: 4, totalOnFile: 5, sizeChecksRaised: 2 });
  });

  it("counts only the requests the database accepted", async () => {
    // raise_dog_size_check_todo returns false when there is nothing to raise
    // (an unapproved owner, or the dog got a size between the read and the lock).
    const { db } = withRequests([unsized, unsizedToo], (id) => id === "nosize");
    expect((await listPetOptions(db, "h1")).sizeChecksRaised).toBe(1);
  });

  it("still lists the dogs when a request throws", async () => {
    const { db } = withRequests([sized, unsized], () => {
      throw new Error("rpc down");
    });
    const listing = await listPetOptions(db, "h1");
    expect(listing.options.map((o) => o.id)).toEqual(["ok"]);
    expect(listing.sizeChecksRaised).toBe(0);
  });

  it("works unchanged for a FlowDb that cannot raise requests", async () => {
    const { db } = makeDb({ dogs: [unsized] as never });
    expect(db.requestSizeCheck).toBeUndefined();
    expect(await listPetOptions(db, "h1")).toMatchObject({ hiddenCount: 1, sizeChecksRaised: 0 });
  });
});
