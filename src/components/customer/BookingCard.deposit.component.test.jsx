import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";

vi.mock("../../supabase/customerClient", () => ({
  customerSupabase: { rpc: vi.fn() },
}));

vi.mock("../../supabase/repositories/bookingsRepo", () => ({
  cancelCustomerBooking: vi.fn(),
  listIdsInGroup: vi.fn(),
  cancelMany: vi.fn(),
  getDepositSettings: () =>
    Promise.resolve({
      bank: { accountName: "Smarter Dog", sortCode: "01-02-03", accountNumber: "12345678" },
      releaseHours: 12,
    }),
}));

vi.mock("./AddToCalendarButton.tsx", () => ({
  AddToCalendarButton: () => <span>Calendar action</span>,
}));

import { BookingCard } from "./BookingCard.jsx";

const base = {
  id: "40000000-0000-4000-8000-000000000001",
  bookingDate: "2099-06-15",
  slot: "09:00",
  service: "full-groom",
  status: "Booked",
  payment: "Due at Pick-up",
  depositRequired: false,
  dog: { name: "Alfie" },
};

const awaiting = {
  ...base,
  depositRequired: true,
  depositReference: "SDG-7K3M",
  depositDueBy: "2099-06-14T09:00:00Z",
  depositReceivedAt: null,
  depositAmount: 10,
};

function renderCard(next, refresh = vi.fn()) {
  return render(
    <MemoryRouter>
      <BookingCard
        upcomingBookings={Array.isArray(next) ? next : [next]}
        dogs={[{ name: "Alfie" }]}
        onBook={() => {}}
        onBookingChanged={refresh}
      />
    </MemoryRouter>,
  );
}

describe("BookingCard — awaiting deposit", () => {
  it("asks for one £20 transfer for the visit, including after refresh", async () => {
    const rows = [
      { ...awaiting, groupId: "group" },
      { ...awaiting, groupId: "group", id: "b2", dog: { name: "Bea" } },
    ];
    for (const data of [rows, [...rows].reverse()]) {
      const view = renderCard(data);
      await screen.findAllByText("01-02-03");
      const notice = screen.getByRole("status", { name: "Deposit needed" });
      expect(notice).toHaveTextContent("For Alfie and Bea.");
      expect(notice).toHaveTextContent(/Please send the £20 deposit by .*10:00 BST using reference SDG-7K3M/);
      expect(screen.getAllByText(/Please send/)).toHaveLength(1);
      expect(screen.getAllByRole("button", { name: "Copy reference" })).toHaveLength(1);
      view.unmount();
    }
  });

  it("keeps different transfers and separate visits distinct", async () => {
    renderCard([
      { ...awaiting, groupId: "group", depositAmount: 8.25 },
      { ...awaiting, groupId: "group", id: "b2", dog: { name: "Bea" }, depositAmount: 15,
        depositReference: "SDG-ABCD", depositDueBy: "2099-06-14T11:00:00Z" },
      { ...awaiting, groupId: "group", id: "b3", bookingDate: "2099-06-16" },
    ]);
    await screen.findAllByText("01-02-03");
    const notices = screen.getAllByRole("status", { name: "Deposit needed" });
    expect(notices).toHaveLength(3);
    expect(notices[0]).toHaveTextContent(/For Alfie.*£8.25.*10:00 BST.*SDG-7K3M/);
    expect(notices[1]).toHaveTextContent(/For Bea.*£15.*12:00 BST.*SDG-ABCD/);
    expect(notices[2]).toHaveTextContent(/For Alfie.*£10.*SDG-7K3M/);
  });

  it("shows only the unpaid sibling and its saved amount", async () => {
    renderCard([
      { ...awaiting, groupId: "group", payment: "Paid in Full" },
      { ...awaiting, groupId: "group", id: "b2", dog: { name: "Bea" }, depositAmount: 7.5 },
    ]);
    await screen.findByText("01-02-03");
    const notice = screen.getByRole("status", { name: "Deposit needed" });
    expect(notice).toHaveTextContent(/For Bea.*£7.50 deposit/);
    expect(notice).not.toHaveTextContent("Alfie");
  });

  it("rechecks a conflicting deadline without giving payment instructions", async () => {
    const refresh = vi.fn().mockRejectedValue(new Error("offline"));
    renderCard([
      { ...awaiting, groupId: "group" },
      { ...awaiting, groupId: "group", id: "b2", depositDueBy: "2099-06-14T11:00:00Z" },
    ], refresh);
    await userEvent.click(screen.getByRole("button", { name: "Check deposit again" }));
    expect(refresh).toHaveBeenCalledTimes(1);
    expect(screen.getByText("Appointment saved")).toBeInTheDocument();
    expect(screen.queryByText(/Please send/)).toBeNull();
  });

  it("states the payment deadline and automatic-release consequence", async () => {
    renderCard(awaiting);
    expect(await screen.findByText(/deposit needed to hold this booking/i)).toBeInTheDocument();
    expect(screen.getByText("SDG-7K3M")).toBeInTheDocument();
    expect(await screen.findByText(/01-02-03/)).toBeInTheDocument();
    const notice = screen.getByRole("status", { name: "Deposit needed" });
    expect(notice).toHaveTextContent(
      /please send the £10 deposit by .* using reference SDG-7K3M to hold this appointment/i,
    );
    expect(notice).toHaveTextContent(
      /if we can.t match it by then, the appointment will be released automatically/i,
    );
    expect(screen.queryByText(/confirmed once your deposit arrives/i)).toBeNull();
    expect(notice).toHaveTextContent(
      /cancel at least 24 hours before your appointment, you can choose a full refund of your deposit or credit on your account/i,
    );
    expect(notice).toHaveTextContent(/with less notice, or if you don.t show, we.ll normally keep it/i);
    expect(notice).not.toHaveTextContent(/non-refundable/i);
  });

  it("shows nothing deposit-related for a normal booking", () => {
    renderCard(base);
    expect(screen.queryByText(/deposit needed/i)).toBeNull();
  });

  it("shows nothing once the deposit is received", () => {
    renderCard({ ...awaiting, payment: "Deposit Paid", depositReceivedAt: "2099-06-13T10:00:00Z" });
    expect(screen.queryByText(/deposit needed/i)).toBeNull();
  });
});
