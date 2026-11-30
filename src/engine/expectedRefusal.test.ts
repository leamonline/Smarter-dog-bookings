import { describe, expect, it } from "vitest";
import { isExpectedRefusal } from "./expectedRefusal";

describe("isExpectedRefusal", () => {
  it("treats the handled application codes as refusals", () => {
    for (const code of ["SDC01", "SDC02", "SDC03", "SDC04", "SDR01", "SDR02", "SDR05"]) {
      expect(isExpectedRefusal({ code, message: "anything" })).toBe(true);
    }
  });

  it("recognises booking_not_cancellable even when the code is lost", () => {
    expect(isExpectedRefusal({ message: "booking_not_cancellable" })).toBe(true);
    expect(isExpectedRefusal({ message: "appointment_already_started" })).toBe(true);
  });

  it("treats a duplicate dog and slot as a refusal only for the named indexes", () => {
    for (const name of ["bookings_no_duplicate_dog_per_slot", "bookings_one_active_per_dog_slot"]) {
      expect(
        isExpectedRefusal({
          code: "23505",
          message: `duplicate key value violates unique constraint "${name}"`,
        }),
      ).toBe(true);
    }
  });

  it("keeps any other unique violation reportable", () => {
    expect(isExpectedRefusal({ code: "23505", message: "duplicate key" })).toBe(false);
    expect(
      isExpectedRefusal({
        code: "23505",
        message: 'duplicate key value violates unique constraint "humans_phone_key"',
      }),
    ).toBe(false);
    expect(
      isExpectedRefusal({
        code: "23505",
        message: 'duplicate key value violates unique constraint "booking_visits_one_active_lineage"',
      }),
    ).toBe(false);
    // The name alone, without the 23505 code, is not enough either.
    expect(isExpectedRefusal({ message: 'constraint "bookings_one_active_per_dog_slot"' })).toBe(false);
  });

  it("recognises gate refusals by DETAIL code or wording", () => {
    expect(isExpectedRefusal({ code: "P0001", message: "x", details: "seat_blocked" })).toBe(true);
    expect(isExpectedRefusal({ code: "P0001", message: "Not enough capacity (2-2-1 rule)" })).toBe(true);
    expect(isExpectedRefusal({ code: "P0001", message: "The salon is closed on that date" })).toBe(true);
    expect(isExpectedRefusal({ code: "P0001", message: "This dog is pregnant" })).toBe(true);
    expect(isExpectedRefusal({ code: "P0001", message: "13:00 is closed — large dog at 12:00 triggered early close" })).toBe(true);
  });

  it("keeps an unclassified P0001 reportable", () => {
    expect(isExpectedRefusal({ code: "P0001", message: "something unexpected" })).toBe(false);
  });

  it("keeps genuine faults reportable", () => {
    expect(isExpectedRefusal({ code: "42501", message: "new row violates row-level security policy" })).toBe(false);
    expect(isExpectedRefusal({ code: "57014", message: "canceling statement due to statement timeout" })).toBe(false);
    expect(isExpectedRefusal({ code: "SDR03", message: "unknown_reschedule_request" })).toBe(false);
    expect(isExpectedRefusal({ message: "Failed to fetch" })).toBe(false);
    expect(isExpectedRefusal(null)).toBe(false);
    expect(isExpectedRefusal(undefined)).toBe(false);
  });
});
