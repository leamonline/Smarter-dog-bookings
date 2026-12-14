import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { StaffSearch } from "./StaffSearch";
import type { StaffAppData } from "../hooks/useStaffAppData";
import { readStaffSearch } from "../supabase/repositories/staffSearchRepo";

vi.mock("../supabase/repositories/staffSearchRepo", async importOriginal => ({
  ...await importOriginal<typeof import("../supabase/repositories/staffSearchRepo")>(),
  readStaffSearch: vi.fn(),
}));

const booking = { id: 12, dogName: "Poppy", _dogId: "d1", owner: "Jess Hill", slot: "09:00" };
const data = {
  dogs: { Poppy: { id: "d1", name: "Poppy", humanId: "Jess Hill" } },
  humans: { "Jess Hill": { id: "h1", fullName: "Jess Hill", phone: "07700 900111" } },
  bookingsByDate: { "2026-12-03": [booking] },
  dogsApi: { ensureDogsByIds: vi.fn() },
} as unknown as StaffAppData;

function props() {
  return { data, open: true, isOnline: false, selectedDogId: null, selectedHumanId: null,
    selectedBooking: null, onOpenDog: vi.fn(), onOpenHuman: vi.fn(), onOpenRemoteBooking: vi.fn(), onOpenBooking: vi.fn(), onClose: vi.fn() };
}

function search(value: string) {
  fireEvent.change(screen.getByRole("searchbox"), { target: { value } });
}

describe("staff search", () => {
  it("opens profiles and dated bookings by identity, including UK phone variants", () => {
    const actions = props();
    render(<StaffSearch {...actions} />);
    search("pOpPy");
    fireEvent.click(screen.getByRole("button", { name: /Poppy Jess Hill Dog/ }));
    expect(actions.onOpenDog).toHaveBeenCalledWith("d1");
    search("+44 7700-900111");
    fireEvent.keyDown(screen.getByRole("searchbox"), { key: "Enter" });
    expect(actions.onOpenHuman).toHaveBeenCalledWith("h1");
    search("3/12/2026");
    fireEvent.click(screen.getByRole("button", { name: /Poppy 3 Dec 2026 .* Booking/ }));
    expect(actions.onOpenBooking).toHaveBeenCalledWith(12, booking);
    expect(actions.onClose).toHaveBeenCalledTimes(3);
    search("missing");
    expect(screen.getByRole("status")).toHaveTextContent("No matches");
    expect(readStaffSearch).not.toHaveBeenCalled();
  });

  it("deduplicates recents across entry points and resets on staff change", () => {
    const actions = props();
    const { rerender } = render(<StaffSearch {...actions} open={false} selectedDogId="d1" />);
    rerender(<StaffSearch {...actions} open={false} selectedHumanId="h1" />);
    act(() => { window.dispatchEvent(new CustomEvent("smarterdog:booking-viewed", { detail: 12 })); });
    rerender(<StaffSearch {...actions} selectedDogId="d1" />);
    const buttons = screen.getAllByRole("button").slice(1);
    expect(buttons).toHaveLength(3);
    expect(buttons[0]).toHaveTextContent("Dog");
    expect(buttons[1]).toHaveTextContent("Booking");
    expect(buttons[2]).toHaveTextContent("Customer");
    rerender(<StaffSearch {...actions} key="different-staff" />);
    expect(screen.queryByText("Poppy")).not.toBeInTheDocument();
  });

  it("opens a cross-week result and reports partial reads without losing local matches", async () => {
    const actions = props();
    const outside = { ...booking, id: "b2", date: "2027-01-06" };
    vi.mocked(readStaffSearch).mockResolvedValueOnce({ humans: [], dogs: [],
      bookings: [outside] } as unknown as Awaited<ReturnType<typeof readStaffSearch>>)
      .mockRejectedValueOnce(new Error("unavailable"));
    render(<StaffSearch {...actions} isOnline />);
    search("6/1/2027");
    fireEvent.click(await screen.findByRole("button", { name: /6 Jan 2027/ }));
    expect(actions.onOpenRemoteBooking).toHaveBeenCalledWith("b2", "2027-01-06");
    expect(actions.onOpenBooking).not.toHaveBeenCalled();
    search("Jess");
    expect(await screen.findByText(/Couldn’t complete/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Jess Hill .* Customer/ })).toBeInTheDocument();
  });

  it("prevents searchbox blur on result mousedown before click closes and opens the customer", () => {
    const actions = props();
    render(<StaffSearch {...actions} />);
    const searchbox = screen.getByRole("searchbox");
    searchbox.focus();
    search("Jess");

    const customerButton = screen.getByRole("button", { name: /Jess Hill .* Customer/ });
    const mousedownAllowed = fireEvent.mouseDown(customerButton);
    expect(mousedownAllowed).toBe(false);
    expect(searchbox).toHaveFocus();

    fireEvent.click(customerButton);
    expect(actions.onClose).toHaveBeenCalledTimes(1);
    expect(actions.onOpenHuman).toHaveBeenCalledWith("h1");
  });
});
