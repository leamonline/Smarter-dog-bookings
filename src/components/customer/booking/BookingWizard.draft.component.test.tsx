// Characterisation of the wizard's draft persistence on the ordinary path,
// using the REAL useDraftPersistence against jsdom localStorage. Every other
// BookingWizard.* suite mocks that hook, so none of them could notice the
// draft being written, restored or cleared wrongly when that code moved out of
// BookingWizard.tsx. The contract pinned here: the storage key (customers have
// drafts under it today), the saved shape, restore on remount, clear when the
// flow ends or is cancelled, and no draft traffic at all while rescheduling.
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  createMany: vi.fn(),
  listForHuman: vi.fn(),
  listDepositStamps: vi.fn(),
}));

const allocation = {
  dropOffTime: "09:00",
  assignments: [{ dogId: "dog-1", slot: "09:00" }],
  groupId: "new-group",
};

const KEY = "sdb:draft:booking:human-1";

const savedDraft = {
  step: 2,
  selectedDogs: [{ dogId: "dog-1", name: "Alfie", size: "small" }],
  services: { "dog-1": "full-groom" },
  selectedDate: "2099-06-15",
  slotAllocation: allocation,
};

vi.mock("../../../supabase/customerClient", () => ({
  customerReadyFor: () => true,
  customerSupabase: { rpc: vi.fn(), from: vi.fn() },
}));

vi.mock("../../../supabase/repositories/dogsRepo", () => ({
  listForHuman: mocks.listForHuman,
}));

vi.mock("../../../supabase/repositories/bookingsRepo", () => ({
  createMany: mocks.createMany,
  joinWaitlist: vi.fn(),
  requestCustomerOverrideReschedule: vi.fn(),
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

vi.mock("./DogSelection", () => ({ DogSelection: () => <div>Dogs step</div> }));
vi.mock("./ServiceSelection", () => ({
  ServiceSelection: ({ onNext }: { onNext: () => void }) => (
    <div>
      Services step
      <button type="button" onClick={onNext}>
        Next from services
      </button>
    </div>
  ),
}));
vi.mock("./DateSelection", () => ({ DateSelection: () => <div>Date step</div> }));
vi.mock("./SlotSelection", () => ({ SlotSelection: () => <div>Slot step</div> }));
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

function mountWizard(entry = "/customer/book") {
  const onCancel = vi.fn();
  const view = render(
    <MemoryRouter initialEntries={[entry]}>
      <BookingWizard
        humanRecord={{ id: "human-1", name: "Alex", surname: "Taylor" }}
        onComplete={vi.fn()}
        onCancel={onCancel}
      />
    </MemoryRouter>,
  );
  return { onCancel, ...view };
}

function stored(): { savedAt: number; data: typeof savedDraft } | null {
  const raw = window.localStorage.getItem(KEY);
  return raw ? JSON.parse(raw) : null;
}

describe("BookingWizard draft persistence", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
    mocks.listForHuman.mockResolvedValue({ dogs: [], error: null });
    mocks.createMany.mockResolvedValue({ ids: ["new-1"], error: null });
    mocks.listDepositStamps.mockResolvedValue({
      rows: [{
        id: "new-1", dogId: "dog-1", dog: { name: "Alfie" }, bookingDate: "2099-06-15",
        slot: "09:00", status: "Booked", depositRequired: false,
      }],
      error: null,
    });
  });

  it("starts at step 1 with no draft and writes one under the per-customer key", async () => {
    mountWizard();

    expect(await screen.findByText("Dogs step")).toBeInTheDocument();
    await waitFor(() => expect(stored()).not.toBeNull());
    expect(stored()?.data).toEqual({
      step: 1,
      selectedDogs: [],
      services: {},
      selectedDate: null,
      slotAllocation: null,
    });
    expect(typeof stored()?.savedAt).toBe("number");
  });

  it("restores the saved step and selections", async () => {
    window.localStorage.setItem(KEY, JSON.stringify({ savedAt: Date.now(), data: savedDraft }));
    mountWizard();

    expect(await screen.findByText("Services step")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Choose services" })).toBeInTheDocument();
  });

  it("saves the new step when the customer moves on, and a remount picks it up", async () => {
    const user = userEvent.setup();
    window.localStorage.setItem(KEY, JSON.stringify({ savedAt: Date.now(), data: savedDraft }));
    const first = mountWizard();

    await user.click(await screen.findByRole("button", { name: "Next from services" }));
    expect(await screen.findByText("Date step")).toBeInTheDocument();
    await waitFor(() => expect(stored()?.data.step).toBe(3));
    expect(stored()?.data).toEqual({ ...savedDraft, step: 3 });

    first.unmount();
    mountWizard();
    expect(await screen.findByText("Date step")).toBeInTheDocument();
  });

  it("ignores a draft older than seven days", async () => {
    const eightDays = 8 * 24 * 60 * 60 * 1000;
    window.localStorage.setItem(
      KEY,
      JSON.stringify({ savedAt: Date.now() - eightDays, data: savedDraft }),
    );
    mountWizard();

    expect(await screen.findByText("Dogs step")).toBeInTheDocument();
  });

  it("clears the draft once the booking lands", async () => {
    const user = userEvent.setup();
    window.localStorage.setItem(
      KEY,
      JSON.stringify({ savedAt: Date.now(), data: { ...savedDraft, step: 5 } }),
    );
    mountWizard();

    await user.click(await screen.findByRole("button", { name: "Confirm appointment" }));

    expect(await screen.findByRole("heading", { name: "All booked in!" })).toBeInTheDocument();
    await waitFor(() => expect(window.localStorage.getItem(KEY)).toBeNull());
  });

  it("Cancel clears the draft and calls onCancel", async () => {
    const user = userEvent.setup();
    window.localStorage.setItem(KEY, JSON.stringify({ savedAt: Date.now(), data: savedDraft }));
    const { onCancel } = mountWizard();

    await user.click(await screen.findByRole("button", { name: /Cancel booking and return/ }));

    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(window.localStorage.getItem(KEY)).toBeNull();
  });

  it("while rescheduling, ignores a saved draft and writes nothing", async () => {
    window.localStorage.setItem(KEY, JSON.stringify({ savedAt: Date.now(), data: savedDraft }));
    mountWizard("/customer/book?reschedule=40000000-0000-4000-8000-000000000001");

    expect(await screen.findByText("Dogs step")).toBeInTheDocument();
    // The pre-seeded draft is left exactly as it was: not restored, not rewritten.
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(stored()?.data).toEqual(savedDraft);
  });
});
