import { render, screen, cleanup } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  auth: {
    user: { id: "synthetic-user", phone: "+447700900111" },
    humanRecord: { id: "synthetic-human", has_password: true },
    loading: false,
    hasPassword: true,
    mustSetPassword: false,
    passwordCompromised: true,
    clearMustSetPassword: vi.fn(),
    clearPasswordCompromised: vi.fn(),
    openChangePassword: vi.fn(),
    cancelChangePassword: vi.fn(),
    refreshHumanRecord: vi.fn(),
    signOut: vi.fn(),
  },
  signup: { loading: false, status: "approved" },
  gate: { loading: false, complete: true },
}));

vi.mock("./supabase/hooks/useCustomerAuth", () => ({ useCustomerAuth: () => state.auth }));
vi.mock("./supabase/hooks/useCustomerSignupGate", () => ({ useCustomerSignupGate: () => state.signup }));
vi.mock("./supabase/hooks/useCustomerProfileGate", () => ({ useCustomerProfileGate: () => state.gate }));
vi.mock("./components/customer/CustomerDashboard.jsx", () => ({
  CustomerDashboard: ({ passwordCompromised, onChangePassword, onDismissPasswordWarning }) => (
    <div>
      <p>Dashboard screen</p>
      <p>Flagged: {String(passwordCompromised)}</p>
      <button type="button" onClick={onChangePassword}>Open change password</button>
      <button type="button" onClick={onDismissPasswordWarning}>Dismiss banner</button>
    </div>
  ),
}));
vi.mock("./components/customer/onboarding/SetPasswordGate.jsx", () => ({
  SetPasswordGate: ({ mode, reason, onCancel }) => (
    <div>
      <p>SetPasswordGate:{mode}:{reason ?? "none"}</p>
      {onCancel && <button type="button" onClick={onCancel}>Not now, back to booking</button>}
    </div>
  ),
}));

import CustomerApp from "./CustomerApp.jsx";

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("CustomerApp breached-password routing", () => {
  it("lands returning customers with a compromised password on the dashboard instead of blocking", async () => {
    state.auth.hasPassword = true;
    state.auth.mustSetPassword = false;
    state.auth.passwordCompromised = true;

    render(<MemoryRouter initialEntries={["/"]}><CustomerApp /></MemoryRouter>);

    expect(await screen.findByText("Dashboard screen")).toBeInTheDocument();
    expect(screen.getByText("Flagged: true")).toBeInTheDocument();
    expect(screen.queryByText(/SetPasswordGate/)).toBeNull();

    screen.getByRole("button", { name: "Open change password" }).click();
    expect(state.auth.openChangePassword).toHaveBeenCalledOnce();

    screen.getByRole("button", { name: "Dismiss banner" }).click();
    expect(state.auth.clearPasswordCompromised).toHaveBeenCalledOnce();
  });

  it("shows SetPasswordGate with cancel when opened voluntarily for a breached password", async () => {
    state.auth.hasPassword = true;
    state.auth.mustSetPassword = true;
    state.auth.passwordCompromised = true;

    render(<MemoryRouter initialEntries={["/"]}><CustomerApp /></MemoryRouter>);

    expect(await screen.findByText("SetPasswordGate:reset:breach")).toBeInTheDocument();
    screen.getByRole("button", { name: "Not now, back to booking" }).click();
    expect(state.auth.cancelChangePassword).toHaveBeenCalledOnce();
  });

  it("keeps SetPasswordGate mandatory (no cancel) for first-time setup and OTP reset", async () => {
    state.auth.hasPassword = false;
    state.auth.mustSetPassword = false;
    state.auth.passwordCompromised = false;

    const { unmount } = render(<MemoryRouter initialEntries={["/"]}><CustomerApp /></MemoryRouter>);
    expect(await screen.findByText("SetPasswordGate:set:none")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Not now, back to booking" })).toBeNull();
    unmount();

    state.auth.hasPassword = true;
    state.auth.mustSetPassword = true;
    state.auth.passwordCompromised = false;

    render(<MemoryRouter initialEntries={["/"]}><CustomerApp /></MemoryRouter>);
    expect(await screen.findByText("SetPasswordGate:reset:none")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Not now, back to booking" })).toBeNull();
  });
});
