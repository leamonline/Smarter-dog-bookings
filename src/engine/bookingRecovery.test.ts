import { describe, it, expect } from "vitest";
import { completeBookingIds, knownBookingRefusal, pendingBooking, recoverBooking } from "./bookingRecovery";

const pending = {
  humanId: "h", date: "2026-12-20", sentAt: Date.parse("2026-12-14T10:00:00Z"),
  lines: [
    { dogId: "a", service: "full-groom", slot: "09:30" },
    { dogId: "b", service: "bath-and-brush", slot: "10:00" },
  ],
};
const [a, b] = pending.lines.map(line => ({
  id: "id-" + line.dogId, dog_id: line.dogId, booking_date: pending.date, group_id: "g",
  slot: line.slot + ":00", service: line.service, status: "Booked", created_at: "2026-12-14T10:00:01Z",
}));

describe("new booking recovery", () => {
  it("distinguishes database refusals from transport failures and partial replies", () => {
    expect(knownBookingRefusal("P0001")).toBe(true);
    expect(knownBookingRefusal("22023")).toBe(true);
    expect(knownBookingRefusal("42704")).toBe(true);
    expect(knownBookingRefusal("28000")).toBe(true);
    expect(knownBookingRefusal("FETCH")).toBe(false);
    expect(knownBookingRefusal()).toBe(false);
    expect(completeBookingIds(["id", "id"], 2)).toBe(false);
    expect(completeBookingIds(["id"], 2)).toBe(false);
    expect(completeBookingIds([" "], 1)).toBe(false);
  });

  it("orders a unique complete group by the submitted dogs", () => {
    expect(recoverBooking(pending, [b, a])).toEqual(["id-a", "id-b"]);
  });

  it("leaves missing, stale, mismatched and ambiguous appointments unresolved", () => {
    for (const rows of [
      [], [a], [a, b, b], [a, b, { ...b, dog_id: "other", id: "extra" }],
      [a, { ...b, id: a.id }], [a, { ...b, service: a.service }], [a, { ...b, slot: a.slot }],
      [a, { ...b, group_id: "other" }], [a, { ...b, booking_date: "2026-12-19" }],
      [a, { ...b, status: "Cancelled" }], [a, { ...b, status: "Completed" }],
      [a, { ...b, created_at: "2026-12-14T09:59:59Z" }], [a, { ...b, created_at: null }],
    ]) expect(recoverBooking(pending, rows)).toBeNull();
  });

  it("ignores another account and invalid history", () => {
    expect(pendingBooking({ pendingBooking: pending }, "other")).toBeNull();
    for (const lines of [[], [null], [pending.lines[0], pending.lines[0]]]) {
      expect(pendingBooking({ pendingBooking: { ...pending, lines } }, "h")).toBeNull();
    }
  });
});
