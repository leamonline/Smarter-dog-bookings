import { describe, expect, it } from "vitest";
import { getAddonPrice, getAddonsTotal } from "../constants/salon";
import type { Booking } from "../types/index";
import { computeBookingPricing } from "./bookingRules";
import { buildWeeklyCashUp } from "./cashup";
import { buildCollectedRows } from "./dayStack";
import { computeRevenue } from "./pricing";
import { computeCollectedByMethod } from "./reportsAnalytics";
import type { AnalyticsBooking } from "./reportsAnalytics";
import { buildTakingsByMethod, paymentState } from "./today";

// Anal Glands costs £10 for appointments from 25 December 2026 and was free
// before. A small full groom is £42, so it is £42 the day before, £52 after.
const CASES = [
  { date: "2026-12-24", total: 42 },
  { date: "2026-12-25", total: 52 },
  { date: "2027-01-04", total: 52 },
];

const booking = (date: string, extra: Partial<Booking> = {}) => ({
  id: "b1", dogName: "Biscuit", service: "full-groom", size: "small", slot: "09:00",
  status: "Completed", addons: ["Anal Glands"], payment: "Due at Pick-up",
  _bookingDate: date, ...extra,
}) as unknown as Booking;

describe("Anal Glands price by appointment date", () => {
  it("leaves other add-ons alone and charges when there is no date yet", () => {
    expect(getAddonPrice("Flea Bath", "2026-12-24")).toBe(10);
    expect(getAddonPrice("Sensitive Shampoo", "2026-12-25")).toBe(0);
    expect(getAddonPrice("Anal Glands")).toBe(10);
    expect(getAddonsTotal(["Flea Bath", "Anal Glands"], "2026-12-24")).toBe(10);
    expect(getAddonsTotal(["Flea Bath", "Anal Glands"], "2026-12-25")).toBe(20);
  });

  it.each(CASES)("is the same everywhere on $date: £$total", ({ date, total }) => {
    const due = booking(date);
    // Paid with no recorded amount is the only paid row that is priced again.
    const paid = booking(date, { payment: "Paid in Full", paidAmount: null });
    const row = {
      ...paid, booking_date: date, dog_id: "d1", deposit_amount: null,
    } as unknown as AnalyticsBooking;

    expect(computeBookingPricing({ ...due, bookingDate: date }).subtotal).toBe(total);
    expect(paymentState(due).amountDue).toBe(total);
    expect(computeRevenue([due], {})).toBe(total);
    expect(buildWeeklyCashUp([date], { [date]: [due] }, {}).weekTotal).toBe(total);
    expect(buildTakingsByMethod([paid]).total).toBe(total);
    expect(buildCollectedRows([due], buildTakingsByMethod([due]))[0].amount).toBe(total);
    expect(
      computeCollectedByMethod([row], {}, 7, new Date(`${date}T12:00:00Z`), () => true).total,
    ).toBe(total);
  });
});
