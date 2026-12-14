import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ClosedDayView } from "./ClosedDayView.jsx";

// The real card reads the whole salon context; this view only decides which
// bookings are flagged and in what order, so a plain stand-in is enough.
vi.mock("../booking/BookingCardNew.jsx", () => ({
  BookingCardNew: ({ booking }) => <div data-testid="card">{`${booking.slot} ${booking.dogName}`}</div>,
}));

const booking = (id, slot, status, dogName = id) => ({ id, slot, status, dogName });

describe("ClosedDayView", () => {
  it("keeps the last appointment and reopen action in the desktop scroll region", () => {
    const bookings = Array.from({ length: 10 }, (_, index) =>
      booking(String(index), String(8 + index).padStart(2, "0") + ":00", "Booked", "Dog " + index)
    );
    render(<ClosedDayView onOpen={vi.fn()} bookings={bookings} />);
    const list = screen.getByRole("region", { name: "Closed day appointments" });
    expect(list).toHaveClass("lg:min-h-0", "lg:overflow-y-auto");
    expect(within(list).getByText("17:00 Dog 9")).toBeInTheDocument();
    expect(within(list).getByRole("button", { name: "Reopen the day" })).toBeInTheDocument();
  });

  it("says nothing is scheduled when the closed day is empty", () => {
    render(<ClosedDayView onOpen={() => {}} bookings={[]} />);
    expect(screen.getByText("Nothing scheduled for today.")).toBeInTheDocument();
    expect(screen.queryByTestId("closed-day-rearrange-banner")).not.toBeInTheDocument();
  });

  it("names the date when it is not today", () => {
    render(<ClosedDayView onOpen={() => {}} bookings={[]} dateObj={new Date(2026, 11, 2)} />);
    expect(screen.getByText("Closed on Wednesday 2 December")).toBeInTheDocument();
    expect(screen.getByText("Nothing scheduled for Wednesday 2 December.")).toBeInTheDocument();
  });

  it("keeps live bookings visible, flagged, in time order", () => {
    render(
      <ClosedDayView
        onOpen={() => {}}
        bookings={[
          booking("late", "12:00", "Reconfirmed"),
          booking("early", "08:30", "Reconfirmed"),
          booking("mid", "10:00", "Booked"),
        ]}
      />,
    );
    expect(screen.getByTestId("closed-day-rearrange-banner")).toHaveTextContent(
      "Closed — 3 bookings need to be rearranged",
    );
    expect(screen.getAllByTestId("card").map((node) => node.textContent)).toEqual([
      "08:30 early",
      "10:00 mid",
      "12:00 late",
    ]);
    expect(screen.getAllByRole("group", { name: "Needs to be rearranged" })).toHaveLength(3);
  });

  it("does not flag a visit that already finished", () => {
    render(
      <ClosedDayView
        onOpen={() => {}}
        bookings={[booking("done", "09:00", "Completed"), booking("live", "10:00", "Booked")]}
      />,
    );
    expect(screen.getByTestId("closed-day-rearrange-banner")).toHaveTextContent(
      "Closed — 1 booking needs to be rearranged",
    );
    const flagged = screen.getAllByRole("group", { name: "Needs to be rearranged" });
    expect(flagged).toHaveLength(1);
    expect(within(flagged[0]).getByTestId("card")).toHaveTextContent("10:00 live");
  });

  it("still says the day is closed when only finished bookings are left", () => {
    render(
      <ClosedDayView
        onOpen={() => {}}
        bookings={[booking("gone", "09:00", "Cancelled"), booking("done", "10:00", "Completed")]}
      />,
    );
    expect(screen.getByTestId("closed-day-nothing-to-rearrange")).toHaveTextContent(
      "Closed — nothing left to rearrange",
    );
    expect(screen.queryByTestId("closed-day-rearrange-banner")).toBeNull();
    expect(screen.queryAllByRole("group", { name: "Needs to be rearranged" })).toHaveLength(0);
  });

  it("still offers to reopen the day", async () => {
    const onOpen = vi.fn();
    render(<ClosedDayView onOpen={onOpen} bookings={[booking("a", "08:30", "Booked")]} />);
    await userEvent.click(screen.getByRole("button", { name: "Reopen the day" }));
    expect(onOpen).toHaveBeenCalledTimes(1);
  });
});
