import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "../../contexts/ToastContext.jsx";
import { BookingMainPanel } from "./BookingMainPanel.jsx";

describe("Jump to current time", () => {
  afterEach(() => vi.useRealTimers());

  it("follows the clock into a closure and disappears outside salon hours", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 8, 21, 8, 59, 30));
    render(
      <ToastProvider>
        <BookingMainPanel
          currentDateObj={new Date(2026, 8, 21)}
          currentDateStr="2026-09-21"
          bookings={[]}
          isOpen
          activeSlots={["08:30", "09:00", "09:30"]}
          closures={[{ id: "c1", from: "09:00", to: "09:30", reason: "break" }]}
        />
      </ToastProvider>,
    );
    const jump = screen.getByRole("button", { name: "Jump to current time" });
    const first = screen.getByText("Now", { selector: '[aria-current="time"]' }).parentElement;
    first.scrollIntoView = vi.fn();
    fireEvent.click(jump);
    expect(first.scrollIntoView).toHaveBeenCalledWith({ block: "center" });

    act(() => vi.advanceTimersByTime(30_000));
    const closure = screen.getByText("Now", { selector: '[aria-current="time"]' }).parentElement;
    expect(closure).toHaveTextContent("Closed for break");
    closure.scrollIntoView = vi.fn();
    fireEvent.click(jump);
    expect(closure.scrollIntoView).toHaveBeenCalledWith({ block: "center" });

    act(() => vi.advanceTimersByTime(60 * 60_000));
    expect(screen.queryByRole("button", { name: "Jump to current time" })).toBeNull();
  });
});
