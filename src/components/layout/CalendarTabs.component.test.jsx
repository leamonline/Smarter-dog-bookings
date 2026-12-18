import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { CalendarTabs } from "./CalendarTabs.jsx";
import { BOOKING_STATUS } from "../../constants/salon";

// jsdom has no scrollIntoView; the tablist auto-scrolls the active tab.
window.HTMLElement.prototype.scrollIntoView = vi.fn();

const MON = "2026-07-06"; // a Monday — open by default
const dates = [{ dateStr: MON, dateObj: new Date(2026, 6, 6) }];

function renderTabs(bookings) {
  return render(
    <CalendarTabs
      dates={dates}
      selectedDay={0}
      onSelectDay={vi.fn()}
      bookingsByDate={{ [MON]: bookings }}
      dayOpenState={{ [MON]: true }}
      calendarMode="day"
    />,
  );
}

describe("CalendarTabs — day pill dog count", () => {
  it("does not count cancelled bookings", () => {
    renderTabs([
      { status: BOOKING_STATUS.BOOKED },
      { status: BOOKING_STATUS.COMPLETED },
      { status: BOOKING_STATUS.CANCELLED },
    ]);
    expect(screen.getByRole("tab", { name: /2 dogs/ })).toBeInTheDocument();
  });

  it("shows the empty marker when every booking on the day is cancelled", () => {
    renderTabs([{ status: BOOKING_STATUS.CANCELLED }]);
    expect(screen.getByRole("tab", { name: /0 dogs/ })).toBeInTheDocument();
  });
});

describe("CalendarTabs — waitlist badge", () => {
  const FUTURE = "2030-07-01"; // a Monday, always in the future for this suite
  const PAST = "2020-07-06";
  const days = [
    { dateStr: FUTURE, dateObj: new Date(2030, 6, 1) },
    { dateStr: PAST, dateObj: new Date(2020, 6, 6) },
  ];

  function renderWithWaitlist(waitlistCounts) {
    return render(
      <CalendarTabs
        dates={days}
        selectedDay={0}
        onSelectDay={vi.fn()}
        bookingsByDate={{}}
        dayOpenState={{}}
        waitlistCounts={waitlistCounts}
        calendarMode="day"
      />,
    );
  }

  it("shows how many people are waiting on an upcoming day and says it aloud", () => {
    renderWithWaitlist({ [FUTURE]: 3 });
    expect(screen.getByRole("tab", { name: /3 on the waitlist/ })).toBeInTheDocument();
    expect(screen.getByTestId("day-tab-waitlist")).toHaveAttribute("data-count", "3");
  });

  it("shows nothing when nobody is waiting, or the day has passed", () => {
    renderWithWaitlist({ [PAST]: 2 });
    expect(screen.queryByTestId("day-tab-waitlist")).not.toBeInTheDocument();
    expect(screen.queryByRole("tab", { name: /waitlist/ })).not.toBeInTheDocument();
  });
});
