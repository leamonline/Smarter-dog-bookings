import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ useCustomerDashboardData: vi.fn() }));

vi.mock("../../supabase/customerClient", () => ({
  customerSupabase: { rpc: vi.fn() },
}));

vi.mock("../../supabase/hooks/useCustomerDashboardData", () => ({
  useCustomerDashboardData: mocks.useCustomerDashboardData,
}));

vi.mock("./AddToCalendarButton.tsx", () => ({
  AddToCalendarButton: () => <span>Calendar action</span>,
}));

import { CustomerDashboard } from "./CustomerDashboard.jsx";
import { ToastProvider } from "../../contexts/ToastContext.jsx";
import { BOOKING_STATUS } from "../../constants/salon";

/**
 * Each region of the dashboard owns its loading and failure. The page-level
 * alert is for the reads the booking card depends on (dogs → bookings); the
 * trusted-humans card reports and retries its own read, so an outage there
 * neither raises a page alert nor passes for "no trusted humans".
 */

const HUMAN = { id: "41000000-0000-4000-8000-000000000001", name: "Sam" };

function hookResult(overrides = {}) {
  const { loaded, ...rest } = overrides;
  return {
    dogs: [],
    bookings: [],
    olderBookings: [],
    trustedHumans: [],
    loading: false,
    retrying: false,
    loadError: null,
    trustedHumansError: null,
    loaded: { dogs: true, bookings: true, trustedHumans: true, ...loaded },
    hasMorePast: false,
    loadingMore: false,
    loadMore: vi.fn(),
    refreshBookings: vi.fn(),
    retryLoad: vi.fn(),
    retryTrustedHumans: vi.fn(),
    saveContactDetails: vi.fn(),
    updateDog: vi.fn(),
    addDog: vi.fn(),
    ...rest,
  };
}

function renderDashboard(overrides) {
  const result = hookResult(overrides);
  mocks.useCustomerDashboardData.mockReturnValue(result);
  render(
    <MemoryRouter>
      <ToastProvider>
        <CustomerDashboard humanRecord={HUMAN} onSignOut={vi.fn()} />
      </ToastProvider>
    </MemoryRouter>,
  );
  return result;
}

function trustedHumansCard() {
  return screen.getByRole("heading", { name: "Trusted humans" }).closest(".portal-card");
}

describe("CustomerDashboard per-card loading", () => {
  it("keeps a trusted-humans failure inside its own card", () => {
    const hook = renderDashboard({
      trustedHumansError: new Error("permission denied"),
      loaded: { trustedHumans: false },
    });

    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    const card = within(trustedHumansCard());
    expect(card.getByText(/couldn.t load your trusted humans/i)).toBeInTheDocument();

    fireEvent.click(card.getByRole("button", { name: "Try again" }));
    expect(hook.retryTrustedHumans).toHaveBeenCalledTimes(1);
  });

  it("shows the booking action while trusted humans are still on their way", () => {
    renderDashboard({ loaded: { trustedHumans: false } });

    expect(
      within(trustedHumansCard()).getByText(/fetching your trusted humans/i),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: /Book a groom/ }).length)
      .toBeGreaterThan(0);
  });

  it("offers a retry on the page-level alert when the booking reads failed", () => {
    const hook = renderDashboard({
      loadError: new Error("permission denied"),
      loaded: { bookings: false },
    });

    const alert = within(screen.getByRole("alert"));
    fireEvent.click(alert.getByRole("button", { name: "Try again" }));
    expect(hook.retryLoad).toHaveBeenCalledTimes(1);
  });

  it("disables the page-level retry while one is already running", () => {
    renderDashboard({
      loadError: new Error("permission denied"),
      loaded: { bookings: false },
      retrying: true,
    });

    const button = within(screen.getByRole("alert")).getByRole("button", {
      name: "Trying again…",
    });
    expect(button).toBeDisabled();
  });
});

it("offers calendar sync for a first booking without opening history", () => {
  renderDashboard({ bookings: [{
    id: "first", bookingDate: "2099-06-15", slot: "09:00", status: "Booked",
    service: "full-groom", dog: { name: "Alfie" }, depositRequired: false,
  }] });
  fireEvent.click(screen.getByRole("button", { name: "Sync all appointments to your calendar" }));
  expect(screen.getByRole("heading", { name: "Sync to Calendar" })).toBeInTheDocument();
});

it("omits calendar sync without upcoming appointments", () => {
  renderDashboard({});
  expect(screen.queryByRole("button", { name: /Sync all appointments/ })).not.toBeInTheDocument();
});

it("keeps same-day no-shows out of upcoming appointments without changing history or active cards", () => {
  vi.useFakeTimers({ toFake: ["Date"] });
  try {
    vi.setSystemTime(new Date(2026, 11, 20, 12));
    const booking = (id, bookingDate, status, name) => ({
      id, bookingDate, slot: "09:00", status,
      service: "full-groom", dog: { name }, depositRequired: false,
    });

    renderDashboard({ bookings: [
      booking("no-show-today", "2026-12-20", BOOKING_STATUS.NO_SHOW, "Milo"),
      booking("booked-today", "2026-12-20", BOOKING_STATUS.BOOKED, "Alfie"),
      booking("reconfirmed-tomorrow", "2026-12-21", BOOKING_STATUS.RECONFIRMED, "Pippin"),
      booking("cancelled", "2026-12-22", BOOKING_STATUS.CANCELLED, "Rex"),
      booking("no-show-history", "2026-12-19", BOOKING_STATUS.NO_SHOW, "Bramble"),
    ] });

    expect(screen.queryByText("Milo")).not.toBeInTheDocument();
    expect(screen.queryByText("Rex")).not.toBeInTheDocument();
    expect(screen.getByText("Alfie")).toBeInTheDocument();
    expect(screen.getByText("Pippin")).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Cancel" })).toHaveLength(2);

    fireEvent.click(screen.getByRole("button", { name: /Past appointments/ }));
    expect(screen.getByText(/Bramble/)).toBeInTheDocument();
    expect(screen.queryByText("Milo")).not.toBeInTheDocument();
  } finally {
    vi.useRealTimers();
  }
});
