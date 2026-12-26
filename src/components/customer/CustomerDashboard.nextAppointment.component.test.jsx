// The dashboard leads with the next appointment, says only what is true of it
// today, and offers only what the server would accept.
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ data: vi.fn(), rpc: vi.fn(), waitlist: vi.fn(), url: vi.fn() }));

vi.mock("../../supabase/customerClient", () => ({ customerSupabase: { rpc: mocks.rpc } }));
vi.mock("../../supabase/hooks/useCustomerDashboardData", () => ({ useCustomerDashboardData: mocks.data }));
vi.mock("../../supabase/repositories/bookingsRepo", async (original) => ({
  ...(await original()),
  getDepositSettings: () => Promise.resolve({ bank: null, releaseHours: 12 }),
}));
vi.mock("../../supabase/hooks/useCustomerWaitlist", () => ({ useCustomerWaitlist: mocks.waitlist }));
vi.mock("../../supabase/hooks/useCustomerCalendarFeed", () => ({
  useCustomerCalendarFeed: () => ({ getEventDownloadUrl: mocks.url }),
}));

import { CustomerDashboard } from "./CustomerDashboard.jsx";
import { ToastProvider } from "../../contexts/ToastContext.jsx";

const booking = (over = {}) => ({
  id: "b1", bookingDate: "2027-01-05", slot: "09:30", status: "Booked", service: "full-groom",
  dogId: "d1", dog: { name: "Alfie" }, depositRequired: false, payment: "Due at Pick-up", ...over,
});
const preview = (over = {}) => ({
  deadline: "2027-01-04T09:30:00", passed: false, allowCancellations: true,
  allowRescheduling: true, minCancellationHours: 24, ...over,
});
const answer = (data, error = null) =>
  mocks.rpc.mockImplementation(async (name) =>
    name === "customer_change_deadline_preview" ? { data, error } : { data: null, error: null });

function Where() {
  const { pathname } = useLocation();
  return <output data-testid="where">{pathname}</output>;
}

async function show(bookings) {
  mocks.data.mockReturnValue({
    dogs: [{ id: "d1", name: "Alfie" }], bookings, olderBookings: [], trustedHumans: [],
    loading: false, loadError: null, loaded: { dogs: true, bookings: true, trustedHumans: true },
    hasMorePast: false, loadingMore: false, refreshBookings: vi.fn(),
  });
  const view = render(
    <MemoryRouter><Where /><ToastProvider><CustomerDashboard humanRecord={{ id: "h1", name: "Sam" }} onSignOut={vi.fn()} /></ToastProvider></MemoryRouter>,
  );
  await act(async () => {});
  return view;
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-12-24T10:00:00Z"));
  mocks.rpc.mockReset();
  answer(preview());
  mocks.waitlist.mockReturnValue({ entries: [], failed: false, reload: vi.fn(), change: vi.fn() });
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("what the card says", () => {
  it("says how soon the groom is and until when it can be moved", async () => {
    await show([booking()]);
    const card = screen.getByRole("region", { name: /Appointment for Alfie/ });
    expect(card).toHaveTextContent("In 12 days");
    expect(within(card).getByRole("heading")).toHaveTextContent("Next groom: Tuesday 5 January, 9:30am");
    expect(card).toHaveTextContent("You can move this online until 9:30am on Monday 4 January.");
  });

  it("puts a deposit due before the rest of the appointment", async () => {
    await show([booking({
      depositRequired: true, depositReceivedAt: null, depositAmount: 10,
      depositReference: "SDG-K7QM", depositDueBy: "2026-12-25T09:00:00Z",
    })]);
    const notice = screen.getByRole("status", { name: "Deposit needed" });
    expect(notice.compareDocumentPosition(screen.getByRole("listitem")) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it.each([
    ["Arrived", "Alfie is with us", /when it's time to collect/],
    ["Ready for collection", "Alfie is nearly ready to go home", /check your messages for your collection time/],
  ])("follows a dog who is %s", async (status, title, body) => {
    await show([booking({ bookingDate: "2026-12-24", status })]);
    const card = screen.getByRole("region", { name: /Appointment for Alfie/ });
    expect(within(card).getByRole("heading")).toHaveTextContent(title);
    expect(card).toHaveTextContent(body);
    expect(card).not.toHaveTextContent(/doorbell/);
    expect(within(card).queryByRole("button")).not.toBeInTheDocument();
    expect(within(card).getByRole("link", { name: "Message us on WhatsApp" })).toBeInTheDocument();
  });

  it("keeps the drop-off time of a dog who is still to come", async () => {
    await show([
      booking({ groupId: "g", bookingDate: "2026-12-24", status: "Arrived" }),
      booking({ id: "b2", groupId: "g", bookingDate: "2026-12-24", slot: "11:00", dogId: "d2", dog: { name: "Biscuit" } }),
    ]);
    const card = screen.getByRole("region", { name: /Appointment for/ });
    expect(within(card).getByRole("heading")).toHaveTextContent(/^Alfie is with us$/);
    const [alfie, biscuit] = within(card).getAllByRole("listitem");
    expect(alfie).toHaveTextContent(/With us$/);
    expect(biscuit).toHaveTextContent(/Drop off at 11:00am$/);
    expect(card).toHaveTextContent("Please ring the doorbell when you bring Biscuit.");
  });

  it("offers the next groom as soon as today's is finished", async () => {
    await show([booking({ bookingDate: "2026-12-24", status: "Completed" })]);
    expect(screen.queryByRole("region", { name: /Appointment for/ })).not.toBeInTheDocument();
    expect(screen.getByText("Alfie's last groom was today.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Book the same groom again" })).toBeInTheDocument();
  });
});

describe("moving an appointment", () => {
  it.each([
    [{ passed: true }, /too close to move this online/],
    [{ allowRescheduling: false }, /switched off for now/],
  ])("explains instead of offering a refusal (%o)", async (over, copy) => {
    answer(preview(over));
    await show([booking()]);
    const card = screen.getByRole("region", { name: /Appointment for Alfie/ });
    await waitFor(() => expect(within(card).queryByRole("button", { name: "Reschedule" })).not.toBeInTheDocument());
    expect(card).toHaveTextContent(copy);
    expect(within(card).getByRole("button", { name: "Cancel" })).toBeInTheDocument();
  });

  it("stops offering it when the deadline passes with the page open", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2027-01-04T09:20:00Z"));
    await show([booking()]);
    expect(screen.getByRole("button", { name: "Reschedule" })).toBeInTheDocument();
    answer(preview({ passed: true }));
    await act(() => vi.advanceTimersByTimeAsync(10 * 60_000 + 2000));
    expect(screen.queryByRole("button", { name: "Reschedule" })).not.toBeInTheDocument();
    expect(screen.getByText(/too close to move this online/)).toBeInTheDocument();
  });

  it("asks about the earliest dog in the visit", async () => {
    await show([booking({ groupId: "g", slot: "10:00" }), booking({ id: "b2", groupId: "g", slot: "09:00" })]);
    expect(mocks.rpc).toHaveBeenCalledWith("customer_change_deadline_preview", { p_booking_date: "2027-01-05", p_slot: "09:00" });
  });

  it("keeps Reschedule, and promises nothing, when the check fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    answer(null, { message: "offline" });
    await show([booking()]);
    expect(screen.getByRole("button", { name: "Reschedule" })).toBeInTheDocument();
    expect(screen.queryByText(/move this online/)).not.toBeInTheDocument();
  });

  it("still lets a staff-approved time be changed by request", async () => {
    answer(preview({ passed: true }));
    await show([booking({ staffCapacityOverride: true })]);
    expect(screen.getByRole("button", { name: "Request a change" })).toBeInTheDocument();
    expect(mocks.rpc).not.toHaveBeenCalledWith("customer_change_deadline_preview", expect.anything());
  });
});

describe("the rest of the page", () => {
  it("can book another groom at any screen size", async () => {
    const { container } = await show([booking()]);
    fireEvent.click(container.querySelector(".portal-after-bookings button"));
    expect(screen.getByTestId("where")).toHaveTextContent("/new");
  });

  it("hides the floating button only while the page's own is in view", async () => {
    let report;
    vi.stubGlobal("IntersectionObserver", class {
      constructor(cb) { report = cb; }
      observe() {}
      disconnect() {}
    });
    const { container } = await show([booking()]);
    const bar = () => container.querySelector(".portal-sticky-cta");
    expect(bar()).toBeInTheDocument();
    act(() => report([{ isIntersecting: true }]));
    expect(bar()).not.toBeInTheDocument();
    act(() => report([{ isIntersecting: false }]));
    expect(bar()).toBeInTheDocument();
  });

  it("shows WhatsApp as the only way to get in touch, without the number", async () => {
    const { container } = await show([booking()]);
    expect(within(screen.getByRole("contentinfo")).getByRole("link", { name: "Message us on WhatsApp" }))
      .toHaveAttribute("href", expect.stringContaining("wa.me"));
    expect(container.innerHTML).not.toMatch(/07873|tel:|mailto:|bookings@/);
  });

  it("puts a held waitlist time above the appointments, and an ordinary entry below", async () => {
    const entry = { id: "w1", date: "2027-01-04", preference: "Morning", services: { d1: "full-groom" } };
    const order = () => screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent);
    mocks.waitlist.mockReturnValue({ entries: [entry], failed: false });
    const first = await show([booking()]);
    expect(order().indexOf("Your waitlist")).toBe(1);
    first.unmount();
    mocks.waitlist.mockReturnValue({ entries: [{ ...entry, time: "09:30", until: "2026-12-24T11:00:00Z" }], failed: false });
    await show([booking()]);
    expect(order()[0]).toBe("Your waitlist");
  });

  it("says when the calendar file could not be fetched", async () => {
    mocks.url.mockResolvedValue(null);
    await show([booking()]);
    fireEvent.click(screen.getByRole("button", { name: "Add to calendar" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("We couldn’t open your calendar. Please try again.");
  });
});
