import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { getSeatStatesForSlot as getFrontendSeatStates } from "../engine/capacity";
import { SALON_SLOTS } from "../constants/salon";
import { getSeatStatesForSlot as getDenoSeatStates } from "../../supabase/functions/_shared/capacity";
import { generateVEvent, mapStatus } from "../../supabase/functions/_shared/ics-generator";

describe("capacity getSeatStatesForSlot frontend <-> Edge parity", () => {
  it("matches on overbooked large-dog + staff-blocked slots via two-pass booking anchors", () => {
    const bookings = [
      { id: "b1", slot: "12:00", size: "large" as const, status: "Booked" },
      { id: "b2", slot: "12:00", size: "small" as const, status: "Reconfirmed" },
    ];
    const overrides = { 0: "blocked" as const };

    const front = getFrontendSeatStates(bookings as never, "12:00", SALON_SLOTS, overrides);
    const deno = getDenoSeatStates(bookings as never, "12:00", SALON_SLOTS, overrides);

    expect(
      deno.map((s) => ({
        type: s.type,
        seatIndex: s.seatIndex,
        id: (s.booking as { id?: string } | undefined)?.id ?? null,
      })),
    ).toEqual(
      front.map((s) => ({ type: s.type, seatIndex: s.seatIndex, id: s.booking?.id ?? null })),
    );
    // Both bookings keep their booking cards rather than one being displaced by the large dog's reservation pass.
    expect(
      deno.filter((s) => s.type === "booking").map((s) => (s.booking as { id?: string } | undefined)?.id),
    ).toEqual(["b1", "b2"]);
  });
});

describe("ICS status mapping and calendar feed fixes", () => {
  it("maps No-show and Cancelled to CANCELLED and active/null statuses to CONFIRMED", () => {
    expect(mapStatus("Booked")).toBe("CONFIRMED");
    expect(mapStatus("Reconfirmed")).toBe("CONFIRMED");
    expect(mapStatus(null)).toBe("CONFIRMED");
    expect(mapStatus(undefined)).toBe("CONFIRMED");
    expect(mapStatus("Cancelled")).toBe("CANCELLED");
    expect(mapStatus("No-show")).toBe("CANCELLED");

    const ics = generateVEvent(
      {
        bookingId: "b-noshow",
        bookingDate: "2026-12-01",
        slot: "09:00",
        dogName: "Alfie",
        service: "full-groom",
        status: "No-show",
        pickupOffsetMins: 120,
      },
      "Europe/London",
    );
    expect(ics).toContain("STATUS:CANCELLED");
  });

  it("calendar-feed skips empty UUID queries, avoids 'null' surnames, and paginates staff rows", () => {
    const src = readFileSync("supabase/functions/calendar-feed/handler.ts", "utf8");
    expect(src).not.toContain("__none__");
    expect(src).toContain("[h.name, h.surname].filter(Boolean)");
    expect(src).toContain(".range(from, from + PAGE_SIZE - 1)");
  });

  it("apply-customer-confirm uses DST-aware visitStartInstant and inspects Postgres error details", () => {
    const src = readFileSync("supabase/functions/apply-customer-confirm/handler.ts", "utf8");
    expect(src).toContain("visitStartInstant(newDate, newSlot).getTime()");
    expect(src).not.toContain("${newDate}T${newSlot}:00+01:00");
    expect(src).toContain("isCapacityError(msg, applyErr.details)");
    expect(src).toContain("isCapacityError(msg, updateErr.details)");
  });
});
