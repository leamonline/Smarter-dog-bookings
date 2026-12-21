import { fireEvent, render, screen } from "@testing-library/react";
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

const HUMAN = { id: "41000000-0000-4000-8000-000000000002", name: "Sam" };

function renderDashboard(props = {}) {
  mocks.useCustomerDashboardData.mockReturnValue({
    dogs: [{ id: "dog-1", name: "Alfie" }],
    bookings: [],
    olderBookings: [],
    trustedHumans: [],
    loading: false,
    retrying: false,
    loadError: null,
    trustedHumansError: null,
    loaded: { dogs: true, bookings: true, trustedHumans: true },
    hasMorePast: false,
    loadingMore: false,
    loadMore: vi.fn(),
    refreshBookings: vi.fn(),
    retryLoad: vi.fn(),
    retryTrustedHumans: vi.fn(),
    saveContactDetails: vi.fn(),
    updateDog: vi.fn(),
    addDog: vi.fn(),
  });
  return render(
    <MemoryRouter>
      <ToastProvider>
        <CustomerDashboard humanRecord={HUMAN} onSignOut={vi.fn()} {...props} />
      </ToastProvider>
    </MemoryRouter>,
  );
}

describe("CustomerDashboard password breach banner", () => {
  it("hides the banner when passwordCompromised is false", () => {
    renderDashboard({ passwordCompromised: false });
    expect(screen.queryByRole("region", { name: "Password security notice" })).toBeNull();
  });

  it("shows a non-blocking warning banner with Change password and Dismiss actions", () => {
    const onChangePassword = vi.fn();
    const onDismissPasswordWarning = vi.fn();

    renderDashboard({
      passwordCompromised: true,
      onChangePassword,
      onDismissPasswordWarning,
    });

    const banner = screen.getByRole("region", { name: "Password security notice" });
    expect(banner).toHaveTextContent("Your password has appeared in a known data breach");
    expect(banner).toHaveTextContent(/This doesn't mean Smarter Dog has had a data breach/);

    fireEvent.click(screen.getByRole("button", { name: "Change password" }));
    expect(onChangePassword).toHaveBeenCalledOnce();

    fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(onDismissPasswordWarning).toHaveBeenCalledOnce();
  });
});
