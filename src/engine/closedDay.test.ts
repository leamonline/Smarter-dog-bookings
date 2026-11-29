import { describe, expect, it } from "vitest";
import { BOOKING_STATUS } from "../constants/salon";
import { bookingsNeedingRearranging, needsRearranging, rearrangeSummary } from "./closedDay";

describe("needsRearranging", () => {
  it("flags every live status on a closed day", () => {
    for (const status of [
      BOOKING_STATUS.BOOKED,
      BOOKING_STATUS.RECONFIRMED,
      BOOKING_STATUS.ARRIVED,
      BOOKING_STATUS.READY_FOR_COLLECTION,
    ]) {
      expect(needsRearranging({ status }, false)).toBe(true);
    }
  });

  it("leaves finished visits alone", () => {
    for (const status of [
      BOOKING_STATUS.COMPLETED,
      BOOKING_STATUS.CANCELLED,
      BOOKING_STATUS.NO_SHOW,
    ]) {
      expect(needsRearranging({ status }, false)).toBe(false);
    }
  });

  it("flags nothing on an open day", () => {
    expect(needsRearranging({ status: BOOKING_STATUS.BOOKED }, true)).toBe(false);
  });

  it("treats a missing booking as nothing to flag", () => {
    expect(needsRearranging(null, false)).toBe(false);
    expect(needsRearranging(undefined, false)).toBe(false);
  });
});

describe("bookingsNeedingRearranging", () => {
  it("keeps order and drops finished visits", () => {
    const bookings = [
      { id: "a", status: BOOKING_STATUS.RECONFIRMED },
      { id: "b", status: BOOKING_STATUS.COMPLETED },
      { id: "c", status: BOOKING_STATUS.BOOKED },
    ];
    expect(bookingsNeedingRearranging(bookings, false).map((b) => b.id)).toEqual(["a", "c"]);
    expect(bookingsNeedingRearranging(bookings, true)).toEqual([]);
    expect(bookingsNeedingRearranging(undefined, false)).toEqual([]);
  });
});

describe("rearrangeSummary", () => {
  it("agrees with the count", () => {
    expect(rearrangeSummary(1)).toBe("1 booking needs to be rearranged");
    expect(rearrangeSummary(3)).toBe("3 bookings need to be rearranged");
  });
});
