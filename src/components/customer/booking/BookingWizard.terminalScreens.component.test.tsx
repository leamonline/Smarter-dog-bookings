// Characterisation of the wizard's four terminal screens (invalid reschedule,
// request sent, waitlisted, booked), written BEFORE they were moved out of
// BookingWizard.tsx so the move could be checked against what they did.
//
// What the older BookingWizard.* suites already pin: the request-sent heading
// and its "original appointment stays booked" line (partialReschedule), the
// invalid-reschedule alert (partialReschedule) and the booked moment's visuals
// (bookedMoment). What none of them pin, and this file does: the waitlist
// screen, that every screen's "Back to dashboard" calls onComplete, and that
// focus lands on each screen's <h1>.
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  createMany: vi.fn(),
  joinWaitlist: vi.fn(),
  requestCustomerOverrideReschedule: vi.fn(),
  listForHuman: vi.fn(),
  listDepositStamps: vi.fn(),
  step: { current: 5 as 4 | 5 },
}));

const allocation = {
  dropOffTime: "09:00",
  assignments: [
    { dogId: "dog-1", slot: "09:00" },
    { dogId: "dog-2", slot: "09:30" },
  ],
  groupId: "new-group",
};

vi.mock("../../../supabase/customerClient", () => ({
  customerReadyFor: () => true,
  customerSupabase: { rpc: vi.fn(), from: vi.fn() },
}));

vi.mock("../../../hooks/useDraftPersistence", () => ({
  useDraftPersistence: () => ({
    restored: {
      step: mocks.step.current,
      selectedDogs: [
        { dogId: "dog-1", name: "Alfie", size: "small" },
        { dogId: "dog-2", name: "Bea", size: "small" },
      ],
      services: { "dog-1": "full-groom", "dog-2": "full-groom" },
      selectedDate: "2099-06-15",
      slotAllocation: allocation,
    },
    save: vi.fn(),
    clear: vi.fn(),
  }),
}));

vi.mock("../../../supabase/repositories/dogsRepo", () => ({
  listForHuman: mocks.listForHuman,
}));

vi.mock("../../../supabase/repositories/bookingsRepo", () => ({
  createMany: mocks.createMany,
  joinWaitlist: mocks.joinWaitlist,
  requestCustomerOverrideReschedule: mocks.requestCustomerOverrideReschedule,
  rescheduleCustomerBooking: vi.fn(),
  listDepositStamps: mocks.listDepositStamps,
  getDepositSettings: vi.fn().mockResolvedValue({ bank: null }),
  listOnDateForCapacity: vi.fn().mockResolvedValue({ bookings: [], error: null }),
  listBlockedSeats: vi.fn().mockResolvedValue({ byDate: {} }),
  listImmediateSlots: vi.fn().mockResolvedValue({ date: null, slots: [] }),
}));

vi.mock("../../../engine/capacity", () => ({
  findGroupedSlots: vi.fn(() => [allocation]),
}));

vi.mock("../../../supabase/rpc", () => ({
  logBookingDenial: vi.fn().mockResolvedValue(undefined),
  logFunnelEvent: vi.fn().mockResolvedValue(undefined),
}));

vi.mock("./DogSelection", () => ({ DogSelection: () => null }));
vi.mock("./ServiceSelection", () => ({ ServiceSelection: () => null }));
vi.mock("./DateSelection", () => ({ DateSelection: () => null }));
vi.mock("./SlotSelection", () => ({
  SlotSelection: ({ onJoinWaitlist }: { onJoinWaitlist: () => void }) => (
    <button type="button" onClick={onJoinWaitlist}>
      Join the waitlist
    </button>
  ),
}));
vi.mock("./BookingConfirmation", () => ({
  BookingConfirmation: ({ onConfirm }: { onConfirm: () => void }) => (
    <button type="button" onClick={onConfirm}>
      Confirm appointment
    </button>
  ),
}));
vi.mock("../AddToCalendarButton", () => ({ AddToCalendarButton: () => null }));
vi.mock("../../ui/ScribbleUnderline.jsx", () => ({ ScribbleUnderline: () => null }));

import { BookingWizard } from "./BookingWizard";

const RESCHEDULE_ID = "40000000-0000-4000-8000-000000000001";

function renderWizard(entry: string | { pathname: string; state?: unknown; search?: string }) {
  const onComplete = vi.fn();
  render(
    <MemoryRouter initialEntries={[entry]}>
      <BookingWizard
        humanRecord={{ id: "human-1", name: "Alex", surname: "Taylor" }}
        onComplete={onComplete}
        onCancel={vi.fn()}
      />
    </MemoryRouter>,
  );
  return { onComplete };
}

describe("BookingWizard terminal screens", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.step.current = 5;
    mocks.listForHuman.mockResolvedValue({ dogs: [], error: null });
    mocks.createMany.mockResolvedValue({ ids: ["new-1", "new-2"], error: null });
    mocks.listDepositStamps.mockResolvedValue({
      rows: ["Alfie", "Bea"].map((name, i) => ({
        id: `new-${i + 1}`, dogId: `dog-${i + 1}`, dog: { name }, bookingDate: "2099-06-15", groupId: "new-group",
        slot: "09:00", status: "Booked", depositRequired: false,
      })),
      error: null,
    });
    mocks.joinWaitlist.mockResolvedValue({ error: null });
    mocks.requestCustomerOverrideReschedule.mockResolvedValue({
      request: { requestId: "r-1", status: "pending_staff", replayed: false },
      error: null,
    });
  });

  it("waitlist: names both dogs and the long date, and moves focus to the heading", async () => {
    mocks.step.current = 4;
    const user = userEvent.setup();
    renderWizard("/customer/book");

    await user.click(await screen.findByRole("button", { name: "Join the waitlist" }));

    const heading = await screen.findByRole("heading", { name: "You're on the waitlist!" });
    expect(mocks.joinWaitlist).toHaveBeenCalledWith(
      expect.anything(),
      { humanId: "human-1", targetDate: "2099-06-15", services: { "dog-1": "full-groom", "dog-2": "full-groom" } },
    );
    expect(screen.getByText(/added Alfie & Bea to the waitlist for/)).toBeInTheDocument();
    expect(screen.getByText("Monday, 15 June 2099")).toBeInTheDocument();
    await waitFor(() => expect(heading).toHaveFocus());
  });

  it("waitlist: Back to dashboard calls onComplete", async () => {
    mocks.step.current = 4;
    const user = userEvent.setup();
    const { onComplete } = renderWizard("/customer/book");

    await user.click(await screen.findByRole("button", { name: "Join the waitlist" }));
    await user.click(await screen.findByRole("button", { name: /Back to dashboard/ }));

    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it("waitlist: a failed join keeps the wizard on step 4 with a retryable message", async () => {
    mocks.step.current = 4;
    mocks.joinWaitlist.mockResolvedValue({ error: new Error("rls") });
    const user = userEvent.setup();
    renderWizard("/customer/book");

    await user.click(await screen.findByRole("button", { name: "Join the waitlist" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(/couldn.t add you to the waitlist/i);
    expect(screen.queryByRole("heading", { name: "You're on the waitlist!" })).not.toBeInTheDocument();
  });

  it("request sent: names both dogs, the date and 12-hour time, focuses the heading, and Back calls onComplete", async () => {
    const user = userEvent.setup();
    const { onComplete } = renderWizard(
      `/customer/book?reschedule=${RESCHEDULE_ID}&approval=request`,
    );

    await user.click(await screen.findByRole("button", { name: "Confirm appointment" }));

    const heading = await screen.findByRole("heading", { name: "Request sent" });
    expect(screen.getByText(/preferred time for Alfie & Bea on/)).toBeInTheDocument();
    expect(screen.getByText("Monday, 15 June 2099")).toBeInTheDocument();
    expect(screen.getByText("9:00am")).toBeInTheDocument();
    await waitFor(() => expect(heading).toHaveFocus());

    await user.click(screen.getByRole("button", { name: /Back to dashboard/ }));
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it("request sent: the leave-the-page warning is on mid-flow and off once the request is sent", async () => {
    const user = userEvent.setup();
    const leave = () => {
      const event = new Event("beforeunload", { cancelable: true });
      window.dispatchEvent(event);
      return event.defaultPrevented;
    };
    renderWizard(`/customer/book?reschedule=${RESCHEDULE_ID}&approval=request`);

    await user.click(await screen.findByRole("button", { name: "Confirm appointment" }));
    await screen.findByRole("heading", { name: "Request sent" });

    expect(leave()).toBe(false);
  });

  it("confirm step: leaving the page is still warned about before anything is sent", async () => {
    renderWizard(`/customer/book?reschedule=${RESCHEDULE_ID}&approval=request`);
    await screen.findByRole("button", { name: "Confirm appointment" });

    const event = new Event("beforeunload", { cancelable: true });
    window.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
  });

  it("invalid reschedule: shows the alert, no heading, and Back calls onComplete", async () => {
    const user = userEvent.setup();
    const { onComplete } = renderWizard("/customer/book?reschedule=not-a-uuid");

    expect(await screen.findByRole("alert")).toHaveTextContent(/reschedule link isn.t valid/i);
    expect(screen.queryByRole("heading")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Back to dashboard/ }));
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it("booked: shows the plain heading with one name per dog, focuses it, and Back calls onComplete", async () => {
    const user = userEvent.setup();
    const { onComplete } = renderWizard("/customer/book");

    await user.click(await screen.findByRole("button", { name: "Confirm appointment" }));

    const heading = await screen.findByRole("heading", { name: "All booked in!" });
    expect(screen.getByText(/Can.t wait to see Alfie & Bea on/)).toBeInTheDocument();
    expect(screen.getByText("Booking ref ·", { exact: false })).toHaveTextContent("new-1");
    await waitFor(() => expect(heading).toHaveFocus());

    await user.click(screen.getByRole("button", { name: /Back to dashboard/ }));
    expect(onComplete).toHaveBeenCalledTimes(1);
  });
});
