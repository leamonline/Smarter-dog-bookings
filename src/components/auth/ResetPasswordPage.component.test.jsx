import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

const mocks = vi.hoisted(() => ({
  updatePassword: vi.fn(),
  getSession: vi.fn(),
  onAuthStateChange: vi.fn(),
  isPasswordPwned: vi.fn(async () => false),
}));

vi.mock("../../supabase/hooks/useStaffAuthActions", () => ({
  useStaffAuthActions: () => ({
    connected: true,
    onAuthStateChange: mocks.onAuthStateChange,
    getSession: mocks.getSession,
    updatePassword: mocks.updatePassword,
  }),
}));

vi.mock("../../utils/pwnedPassword", async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    isPasswordPwned: mocks.isPasswordPwned,
  };
});

const { ResetPasswordPage } = await import("./ResetPasswordPage.jsx");

async function renderReady() {
  render(
    <MemoryRouter>
      <ResetPasswordPage />
    </MemoryRouter>,
  );
  await waitFor(() =>
    expect(screen.getByRole("button", { name: "Set new password" })).toBeInTheDocument(),
  );
}

function fillAndSubmit(password) {
  fireEvent.change(screen.getByPlaceholderText("12 characters or longer"), {
    target: { value: password },
  });
  fireEvent.change(screen.getByPlaceholderText("Same again"), {
    target: { value: password },
  });
  fireEvent.click(screen.getByRole("button", { name: "Set new password" }));
}

describe("ResetPasswordPage weak_password handling", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.isPasswordPwned.mockResolvedValue(false);
    mocks.getSession.mockResolvedValue({
      data: { session: { user: { email: "staff@example.test" } } },
    });
    mocks.onAuthStateChange.mockReturnValue({
      data: { subscription: { unsubscribe: vi.fn() } },
    });
  });

  it("shows breach wording when weak_password includes pwned", async () => {
    mocks.updatePassword.mockResolvedValue({
      error: { code: "weak_password", reasons: ["pwned"], message: "Password is weak." },
    });
    await renderReady();
    fillAndSubmit("clover-harbour-velvet-47");
    await waitFor(() =>
      expect(screen.getByText(/been in a data breach/i)).toBeInTheDocument(),
    );
  });

  it("shows generic policy wording when weak_password does not include pwned", async () => {
    mocks.updatePassword.mockResolvedValue({
      error: { code: "weak_password", reasons: ["length"], message: "Password is too short." },
    });
    await renderReady();
    fillAndSubmit("clover-harbour-velvet-47");
    await waitFor(() =>
      expect(
        screen.getByText("That password doesn't meet our security requirements. Please choose a stronger one."),
      ).toBeInTheDocument(),
    );
    expect(screen.queryByText(/data breach/i)).toBeNull();
  });
});
