import {
  computeBookingPricing,
  hasUnknownDeposit,
  type PricingConfig,
  getDogByIdOrName,
  isCountableBooking,
} from "./bookingRules";
import type { Booking, Dog } from "../types/index";

/**
 * Pure, React-free cash-up builder for the weekly Cash-Up sheet.
 *
 * Keep booking-day estimates separate from the staff receipt report.
 * Estimates use open days. Deposits and balances can arrive on any day.
 */

export type PayStatus = "paid" | "deposit" | "due";

export interface CashUpRow {
  /** The source booking — pass through so the UI can resolve display names. */
  booking: Booking;
  /** Expected appointment value (base price + add-ons, custom price honoured). */
  subtotal: number;
  /** Still to collect at pick-up (subtotal minus any deposit already paid). */
  amountDue: number | null;
  status: PayStatus;
}

export interface StatusBucket {
  count: number;
  /** Sum of expected `subtotal` for the bookings in this payment-status bucket. */
  amount: number;
}

export interface StatusBreakdown {
  paid: StatusBucket;
  deposit: StatusBucket;
  due: StatusBucket;
}

export interface CashUpDay {
  dateStr: string;
  rows: CashUpRow[];
  /** Expected total for the day (sum of row subtotals). */
  dayTotal: number;
  /** Expected still-to-collect for the day (sum of row amounts due). */
  dueTotal: number;
  statusBreakdown: StatusBreakdown;
}

export interface WeeklyCashUp {
  days: CashUpDay[];
  weekTotal: number;
  weekDueTotal: number;
  weekStatusBreakdown: StatusBreakdown;
}

function emptyBreakdown(): StatusBreakdown {
  return {
    paid: { count: 0, amount: 0 },
    deposit: { count: 0, amount: 0 },
    due: { count: 0, amount: 0 },
  };
}

function addToBreakdown(
  breakdown: StatusBreakdown,
  status: PayStatus,
  subtotal: number,
): void {
  const bucket = breakdown[status];
  bucket.count += 1;
  bucket.amount += subtotal;
}

/**
 * Build the weekly cash-up over the open days only.
 *
 * @param openDates       "YYYY-MM-DD" strings for the open days to include, in order.
 * @param bookingsByDate  Bookings keyed by "YYYY-MM-DD" (app-shaped or sample rows).
 * @param dogs            Dog map (any keying) — used only for each dog's custom price.
 */
export function buildWeeklyCashUp(
  openDates: string[],
  bookingsByDate: Record<string, Booking[]> | null | undefined,
  dogs: Record<string, Dog> | null | undefined,
  configPricing?: PricingConfig,
): WeeklyCashUp {
  const byDate = bookingsByDate || {};
  const weekStatusBreakdown = emptyBreakdown();
  let weekTotal = 0;
  let weekDueTotal = 0;

  const days: CashUpDay[] = openDates.map((dateStr) => {
    const statusBreakdown = emptyBreakdown();
    let dayTotal = 0;
    let dueTotal = 0;

    const dayBookings = (byDate[dateStr] || []).filter(isCountableBooking);

    const rows: CashUpRow[] = dayBookings.map((booking) => {
      const dog = getDogByIdOrName(
        dogs || {},
        booking._dogId || booking.dogName,
      );
      const pricing = computeBookingPricing({
        service: booking.service,
        size: booking.size,
        bookingDate: dateStr,
        addons: booking.addons,
        payment: booking.payment,
        depositAmount: booking.depositAmount,
        priceOverride: booking.priceOverride,
        customPrice: dog?.customPrice,
        configPricing,
      });

      const status: PayStatus = pricing.isPaidInFull
        ? "paid"
        : pricing.isDepositPaid
          ? "deposit"
          : "due";

      dayTotal += pricing.subtotal;
      const amountDue = hasUnknownDeposit(booking) ? null : pricing.amountDue;
      dueTotal += amountDue ?? 0;
      addToBreakdown(statusBreakdown, status, pricing.subtotal);
      addToBreakdown(weekStatusBreakdown, status, pricing.subtotal);

      return {
        booking,
        subtotal: pricing.subtotal,
        amountDue,
        status,
      };
    });

    weekTotal += dayTotal;
    weekDueTotal += dueTotal;

    return { dateStr, rows, dayTotal, dueTotal, statusBreakdown };
  });

  return { days, weekTotal, weekDueTotal, weekStatusBreakdown };
}
