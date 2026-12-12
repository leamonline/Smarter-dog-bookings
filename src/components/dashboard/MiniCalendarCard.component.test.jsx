import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { MiniCalendarCard } from "./MiniCalendarCard.jsx";

vi.mock("../../supabase/hooks/useMonthBookings", () => ({
  useMonthBookings: () => ({ monthBookingsByDate: {}, monthBookingsLoading: true }),
}));
vi.mock("../../supabase/hooks/useMonthDaySettings", () => ({
  useMonthDaySettings: () => ({ monthDayOpenState: {}, monthDaySettingsLoading: false }),
}));

it("browses across years without selecting a day or promising availability", () => {
  const onSelectDate = vi.fn();
  render(<MiniCalendarCard currentDateObj={new Date(2026, 11, 31)} onSelectDate={onSelectDate} />);
  const picker = screen.getByRole("combobox", { name: "Jump to month" });
  fireEvent.change(picker, { target: { value: screen.getByRole("option", { name: "March 2027" }).value } });
  fireEvent.click(screen.getByRole("button", { name: "Previous month" }));
  expect(picker).toHaveDisplayValue("February 2027");
  expect(onSelectDate).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Monday 1 February, loading" }));
  expect(onSelectDate).toHaveBeenCalledWith(new Date(2027, 1, 1));
});
