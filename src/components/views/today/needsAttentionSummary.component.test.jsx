import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { BOOKING_STATUS } from "../../../constants/index";
import { buildDailyBriefBoard } from "../../../engine/dailyBrief";
import { buildBoardTokens, buildAttentionSummary } from "../../../engine/salonBoard";
import { buildDayStack } from "../../../engine/dayStack";
import { paymentState } from "../../../engine/today";
import { dayOverview } from "./dayOverview";
import { NeedsAttentionSummary } from "./NeedsAttentionSummary.jsx";

const NOW = new Date("2026-07-14T09:00:00Z"); // 10:00 London
const TODAY = "2026-07-14";

function booking(overrides) {
  return {
    dogName: "Dog",
    breed: "Cockapoo",
    size: "small",
    service: "full-groom",
    owner: "Rik Patel",
    status: BOOKING_STATUS.BOOKED,
    slot: "11:00",
    addons: [],
    payment: "Due at Pick-up",
    _dogId: `dog-${overrides.id}`,
    _ownerId: `owner-${overrides.id}`,
    _bookingDate: TODAY,
    ...overrides,
  };
}

function overviewFor(bookings) {
  const board = buildDailyBriefBoard(bookings, TODAY, NOW);
  const tokens = buildBoardTokens({ board, now: NOW, isToday: true });
  const rows = buildDayStack({ bookings, dateStr: TODAY, now: NOW, includeCollected: true });
  return dayOverview(rows, buildAttentionSummary(tokens, true), (row) => paymentState(row), new Map());
}

describe("day overview", () => {
  const bookings = [
    booking({ id: "a", slot: "08:30" }),
    booking({ id: "b", slot: "12:30", payment: "Paid in Full" }),
    booking({ id: "w", status: BOOKING_STATUS.READY_FOR_COLLECTION, priceOverride: 52.35 }),
  ];

  it("keeps empty counts quiet and disables actions with no matching bookings", () => {
    render(<NeedsAttentionSummary overview={overviewFor([])} isToday />);
    expect(screen.getAllByRole("button")).toHaveLength(6);
    for (const button of screen.getAllByRole("button")) expect(button).toBeDisabled();
  });

  it("names the six groups and preserves pence in the amount due", () => {
    const onSelectReason = vi.fn();
    render(<NeedsAttentionSummary overview={overviewFor(bookings)} isToday onSelectReason={onSelectReason} />);
    for (const [reason, text] of Object.entries({
      booked: "3 booked", here: "1 here", ready: "1 ready", next: "12:30 next arrival",
      late: "1 late", outstanding: "£94.35 due",
    })) {
      fireEvent.click(screen.getByRole("button", { name: "Highlight " + text }));
      expect(onSelectReason).toHaveBeenLastCalledWith(reason);
    }
  });

  it("marks the active segment and clears it on a second press", () => {
    const onSelectReason = vi.fn();
    render(<NeedsAttentionSummary overview={overviewFor(bookings)} isToday activeReason="late" onSelectReason={onSelectReason} />);
    const active = screen.getByRole("button", { name: "Stop highlighting 1 late" });
    expect(active).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(active);
    expect(onSelectReason).toHaveBeenCalledWith(null);
  });

  it("omits clock-based controls on a browsed date", () => {
    render(<NeedsAttentionSummary overview={overviewFor(bookings)} isToday={false} />);
    expect(screen.queryByRole("button", { name: /next arrival|late/ })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /3 booked/ })).toBeInTheDocument();
  });
});
