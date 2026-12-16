import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BrowserRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  rpc: vi.fn(),
  from: vi.fn(),
  depositRows: vi.fn(),
  createGroup: vi.fn(),
  dogCount: 1,
  listOnDateForCapacity: vi.fn(),
  listBlockedSeats: vi.fn(),
  listImmediateSlots: vi.fn(),
  getDepositSettings: vi.fn(),
  listForHuman: vi.fn(),
}));

const allocation = {
  dropOffTime: "09:00",
  assignments: [{ dogId: "dog-1", slot: "09:00" }, { dogId: "dog-2", slot: "09:00" }],
  groupId: "new-group",
};

vi.mock("../../../supabase/customerClient", () => ({
  customerReadyFor: () => true,
  customerSupabase: {
    rpc: mocks.rpc,
    from: mocks.from,
  },
}));

vi.mock("../../../hooks/useDraftPersistence", () => ({
  useDraftPersistence: () => ({
    restored: {
      step: 5,
      selectedDogs: [
        { dogId: "dog-1", name: "Alfie", size: "small" },
        { dogId: "dog-2", name: "Bea", size: "small" },
      ].slice(0, mocks.dogCount),
      services: { "dog-1": "full-groom", "dog-2": "full-groom" },
      selectedDate: "2099-06-15",
      slotAllocation: allocation,
    },
    save: vi.fn(),
    clear: vi.fn(),
  }),
}));

vi.mock("../../../supabase/repositories/humansRepo", () => ({ getBookingRules: vi.fn().mockResolvedValue(null) }));

vi.mock("../../../supabase/repositories/dogsRepo", () => ({
  listForHuman: mocks.listForHuman,
}));

vi.mock("../../../supabase/repositories/bookingsRepo", async (original) => ({
  ...await original<typeof import("../../../supabase/repositories/bookingsRepo")>(),
  joinWaitlist: vi.fn(),
  listOnDateForCapacity: mocks.listOnDateForCapacity,
  listBlockedSeats: mocks.listBlockedSeats,
  listImmediateSlots: mocks.listImmediateSlots,
  getDepositSettings: mocks.getDepositSettings,
  requestCustomerOverrideReschedule: vi.fn(),
  rescheduleCustomerBooking: vi.fn(),
}));

vi.mock("../../../engine/capacity", () => ({
  findGroupedSlots: vi.fn(() => [allocation]),
}));

vi.mock("../../../supabase/rpc", () => ({
  createCustomerBookingGroup: mocks.createGroup,
  getCustomerChangeDeadlinePreview: vi.fn().mockResolvedValue({ data: null, error: null }),
  getCustomerBookingRules: (client: { rpc: (name: string) => unknown }) =>
    client.rpc("current_customer_booking_rules"),
  logBookingDenial: vi.fn().mockResolvedValue(undefined),
  logFunnelEvent: vi.fn().mockResolvedValue(undefined),
}));

vi.mock("./DogSelection", () => ({ DogSelection: () => null }));
vi.mock("./ServiceSelection", () => ({ ServiceSelection: () => null }));
vi.mock("./DateSelection", () => ({ DateSelection: () => null }));
vi.mock("./SlotSelection", () => ({ SlotSelection: () => null }));
vi.mock("./BookingConfirmation", () => ({
  BookingConfirmation: ({ onConfirm }: { onConfirm: () => void }) => (
    <button type="button" onClick={onConfirm}>
      Confirm appointment
    </button>
  ),
}));
vi.mock("../AddToCalendarButton", () => ({
  AddToCalendarButton: () => null,
}));
vi.mock("../../ui/ScribbleUnderline.jsx", () => ({
  ScribbleUnderline: () => null,
}));

import { BookingWizard } from "./BookingWizard";

const stamp = {
  id: "booking-1", dog_id: "dog-1", dogs: { name: "Alfie" },
  booking_date: "2099-06-15", slot: "09:00", group_id: "new-group",
  status: "Booked", payment: "Due at Pick-up", deposit_received_at: null as string | null,
  deposit_required: true, deposit_reference: "SDG-7K3M",
  deposit_due_by: "2099-06-14T09:00:00Z", deposit_amount: 10 as number | null,
};
const sibling = { ...stamp, id: "booking-2", dog_id: "dog-2", dogs: { name: "Bea" } };
let stored: typeof stamp[];

function renderReceipt() {
  return render(
    <BrowserRouter>
      <BookingWizard humanRecord={{ id: "human-1", name: "Alex", surname: "Taylor" }}
        onComplete={vi.fn()} onCancel={vi.fn()} />
    </BrowserRouter>,
  );
}

async function bookPair() {
  mocks.dogCount = 2;
  const view = renderReceipt();
  await userEvent.click(await screen.findByRole("button", { name: "Confirm appointment" }));
  return view;
}

describe("BookingWizard deposit truthfulness", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.history.replaceState(null, "", "/new");
    mocks.rpc.mockResolvedValue({
      data: { bookingHorizonDays: 180 },
      error: null,
    });
    mocks.listForHuman.mockResolvedValue({
      dogs: [
        {
          id: "dog-1",
          name: "Alfie",
          breed: "Poodle",
          size: "small",
          reportedSize: "small",
          isPregnant: false,
        },
      ],
      error: null,
    });
    mocks.listOnDateForCapacity.mockResolvedValue({
      bookings: [],
      error: null,
    });
    mocks.listBlockedSeats.mockResolvedValue({ byDate: {} });
    mocks.listImmediateSlots.mockResolvedValue({ date: null, slots: [] });
    stored = [];
    mocks.dogCount = 1;
    mocks.createGroup.mockImplementation((_client, { bookings }: { bookings: { dog_id: string }[] }) => {
      const rows = bookings.map(({ dog_id }) => dog_id === "dog-1" ? stamp : sibling);
      stored.push(...rows);
      return { data: rows.map(({ id }) => ({ id })), error: null };
    });
    mocks.getDepositSettings.mockResolvedValue({
      bank: {
        accountName: "Smarter Dog",
        sortCode: "01-02-03",
        accountNumber: "12345678",
      },
      releaseHours: 12,
    });
    mocks.depositRows.mockImplementation(() => ({ data: [...stored].reverse(), error: null }));
    mocks.from.mockReturnValue({
      select: vi.fn(() => ({
        in: mocks.depositRows,
      })),
    });
  });

  it("asks once for both dogs, then rereads the saved rows on a receipt refresh", async () => {
    const view = await bookPair();
    async function checkTransfer() {
      const notice = await screen.findByRole("status", { name: "Deposit needed" });
      expect(notice).toHaveTextContent("For Alfie and Bea.");
      expect(notice).toHaveTextContent(/Please send the £20 deposit by .*10:00 BST using reference SDG-7K3M/);
      expect(screen.getAllByText(/Please send/)).toHaveLength(1);
      expect(screen.getAllByRole("button", { name: "Copy reference" })).toHaveLength(1);
    }
    await checkTransfer();
    view.unmount();
    renderReceipt();
    await checkTransfer();
    expect(mocks.depositRows).toHaveBeenCalledTimes(2);
    expect(stored).toEqual([stamp, sibling]);
  });

  it.each([
    ["empty result", []],
    ["one missing", [stamp]],
    ["extra row", [stamp, sibling, { ...sibling, id: "extra" }]],
    ["wrong dog", [stamp, { ...sibling, dog_id: "dog-3" }]],
    ["different visit", [stamp, { ...sibling, group_id: "different" }]],
    ["missing reference", [stamp, { ...sibling, deposit_reference: null }]],
    ["absent deadline", [stamp, { ...sibling, deposit_due_by: null }]],
    ["duplicate", [stamp, stamp]],
    ["unexpected ID", [stamp, { ...sibling, id: "another" }]],
    ["conflicting deadlines", [stamp, { ...sibling, deposit_due_by: "2099-06-14T10:00:00Z" }]],
  ] as const)("withholds the whole payment for %s and rechecks without rebooking", async (_, rows) => {
    mocks.depositRows.mockResolvedValueOnce({ data: rows, error: null });
    await bookPair();
    await screen.findByText(/check your dashboard for any deposit step/i);
    expect(screen.getByRole("heading", { name: "Appointment saved" })).toBeVisible();
    expect(screen.queryByText(/Please send/)).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: /check deposit again/i }));
    expect(await screen.findByRole("status", { name: "Deposit needed" })).toHaveTextContent("£20");
    expect(stored).toEqual([stamp, sibling]);
  });

  it("keeps different references with their own dogs, amounts and deadlines", async () => {
    mocks.depositRows.mockResolvedValueOnce({
      data: [
        { ...sibling, deposit_reference: "SDG-ABCD", deposit_amount: 15, deposit_due_by: "2099-06-14T11:00:00Z" },
        { ...stamp, deposit_amount: 8.25 },
      ], error: null,
    });
    await bookPair();
    const notices = await screen.findAllByRole("status", { name: "Deposit needed" });
    expect(notices).toHaveLength(2);
    expect(notices[0]).toHaveTextContent(/For Alfie.*£8.25.*10:00 BST.*SDG-7K3M/);
    expect(notices[1]).toHaveTextContent(/For Bea.*£15.*12:00 BST.*SDG-ABCD/);
    expect(stored).toEqual([stamp, sibling]);
  });

  it("adds different stored amounts exactly and leaves bank details out when unavailable", async () => {
    mocks.depositRows.mockResolvedValueOnce({
      data: [{ ...stamp, deposit_amount: 7.15 }, { ...sibling, deposit_amount: 11.35 }], error: null,
    });
    mocks.getDepositSettings.mockResolvedValueOnce({ bank: null });
    await bookPair();
    const notice = await screen.findByRole("status", { name: "Deposit needed" });
    expect(notice).toHaveTextContent("£18.50 deposit");
    expect(notice).not.toHaveTextContent("Bank details");
    expect(stored).toEqual([stamp, sibling]);
  });

  it("asks only for the outstanding dog on a fresh read after payment", async () => {
    const view = await bookPair();
    await screen.findByRole("status", { name: "Deposit needed" });
    expect(window.history.state.usr).toEqual({ savedBooking: {
      humanId: "human-1", bookingIds: ["booking-1", "booking-2"], dogIds: ["dog-1", "dog-2"],
    } });
    view.unmount();
    stored[0] = { ...stamp, payment: "Deposit Paid" };
    stored[1] = { ...sibling, deposit_amount: null };
    renderReceipt();
    const notice = await screen.findByRole("status", { name: "Deposit needed" });
    expect(notice).toHaveTextContent(/For Bea.*£10 deposit/);
    expect(notice).not.toHaveTextContent("Alfie");
    expect(stored).toEqual([{ ...stamp, payment: "Deposit Paid" }, { ...sibling, deposit_amount: null }]);
  });

  it("confirms a verified single dog without a deposit or bank read", async () => {
    mocks.depositRows.mockResolvedValueOnce({
      data: [{ ...stamp, deposit_required: false, deposit_reference: null, deposit_due_by: null, deposit_amount: null }],
      error: null,
    });
    renderReceipt();
    await userEvent.click(await screen.findByRole("button", { name: "Confirm appointment" }));
    expect(await screen.findByRole("heading", { name: "All booked in!" })).toBeInTheDocument();
    expect(screen.queryByText(/Please send/)).toBeNull();
    expect(mocks.getDepositSettings).not.toHaveBeenCalled();
    expect(stored).toEqual([stamp]);
  });

  it("presents a deposit hold without saying the appointment is confirmed", async () => {
    const user = userEvent.setup();
    renderReceipt();
    await user.click(
      await screen.findByRole("button", { name: "Confirm appointment" }),
    );

    expect(
      await screen.findByRole("heading", { name: "Deposit needed" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/holding Alfie.s appointment/i)).toBeInTheDocument();
    const notice = screen.getByRole("status", { name: "Deposit needed" });
    expect(notice).toHaveTextContent(
      /please send the £10 deposit by .* using reference SDG-7K3M to hold this appointment/i,
    );
    expect(notice).toHaveTextContent(
      /if we can.t match it by then, the appointment will be released automatically/i,
    );
    expect(screen.queryByRole("heading", { name: "All booked in!" })).toBeNull();
    expect(screen.queryByText(/can.t wait to see/i)).toBeNull();
    expect(screen.queryByText(/confirmed once your deposit arrives/i)).toBeNull();
    expect(stored).toEqual([stamp]);
  });

  it("fails honest when the new booking's deposit status cannot be checked", async () => {
    mocks.depositRows.mockResolvedValueOnce({
      data: null,
      error: { message: "temporary read failure" },
    });
    const user = userEvent.setup();
    renderReceipt();
    await user.click(
      await screen.findByRole("button", { name: "Confirm appointment" }),
    );

    expect(
      await screen.findByRole("heading", { name: "Appointment saved" }),
    ).toBeInTheDocument();
    expect(await screen.findByText(/check your dashboard for any deposit step/i)).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "All booked in!" })).toBeNull();
    expect(screen.queryByText(/can.t wait to see/i)).toBeNull();
    await user.click(await screen.findByRole("button", { name: /check deposit again/i }));
    expect(await screen.findByRole("status", { name: "Deposit needed" })).toHaveTextContent("£10");
    expect(mocks.depositRows.mock.calls).toEqual([["id", ["booking-1"]], ["id", ["booking-1"]]]);
    expect(stored).toEqual([stamp]);
  });
});
