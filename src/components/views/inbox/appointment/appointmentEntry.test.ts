import { describe, expect, it } from "vitest";
import { appointmentEntryLayout } from "./appointmentEntry";

describe("appointmentEntryLayout", () => {
  it("lists both actions as rows under Another appointment when one is booked", () => {
    expect(appointmentEntryLayout({ hasUpcoming: true, canBook: true })).toEqual({
      primaryOffer: false,
      rowsLabel: "Another appointment",
      rows: ["offer", "book"],
    });
  });

  it("makes Available appointments the primary button when nothing is booked", () => {
    expect(appointmentEntryLayout({ hasUpcoming: false, canBook: true })).toEqual({
      primaryOffer: true,
      rowsLabel: null,
      rows: ["book"],
    });
  });

  it("drops Book appointments when the inbox cannot hand a booking over", () => {
    expect(appointmentEntryLayout({ hasUpcoming: true, canBook: false }).rows).toEqual(["offer"]);
    expect(appointmentEntryLayout({ hasUpcoming: false, canBook: false })).toEqual({
      primaryOffer: true,
      rowsLabel: null,
      rows: [],
    });
  });
});
