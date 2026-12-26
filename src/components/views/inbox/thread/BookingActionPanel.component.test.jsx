import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { BookingActionPanel } from "./BookingActionPanel.jsx";

const action = {
  id: "a1",
  action: "reschedule",
  payload: { booking_date: "2026-12-28", slot: "09:00", service: "full-groom", size: "small" },
};

it("announces why a booking suggestion could not be added", async () => {
  const onApply = vi.fn().mockResolvedValue({ ok: false, reason: "That slot is full" });
  render(<BookingActionPanel actions={[action]} onApply={onApply} onReject={vi.fn()} />);
  fireEvent.click(screen.getByRole("button", { name: "Add to Bookings" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("That slot is full");
});

it("names the rejection reason, and rejects only after confirming", async () => {
  const onReject = vi.fn().mockResolvedValue({ ok: true });
  render(<BookingActionPanel actions={[action]} onApply={vi.fn()} onReject={onReject} />);
  fireEvent.click(screen.getByRole("button", { name: "Reject" }));
  expect(onReject).not.toHaveBeenCalled();
  fireEvent.change(screen.getByRole("textbox", { name: "Reason for rejecting (optional)" }), {
    target: { value: "Wrong day" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Confirm reject" }));
  expect(onReject).toHaveBeenCalledWith("a1", "Wrong day");
  expect(await screen.findByRole("button", { name: "Add to Bookings" })).toBeInTheDocument();
});
