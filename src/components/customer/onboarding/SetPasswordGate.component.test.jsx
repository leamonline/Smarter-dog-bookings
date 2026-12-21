import { describe, it, expect, beforeEach, vi } from "vitest";
import { act, render, screen, fireEvent, waitFor } from "@testing-library/react";
import { ToastProvider } from "../../../contexts/ToastContext.jsx";

function setSupabase(value) {
  globalThis.__setPasswordGateSupabase = value;
}

vi.mock("../../../supabase/customerClient", () => ({
  get customerSupabase() {
    return globalThis.__setPasswordGateSupabase;
  },
}));

// The gate's own HaveIBeenPwned check is a network call; pin it to "clean" so
// these tests exercise the server-side outcomes, not the local pre-check.
vi.mock("../../../utils/pwnedPassword", async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    isPasswordPwned: vi.fn(async () => globalThis.__setPasswordGatePwned === true),
  };
});

const { SetPasswordGate } = await import("./SetPasswordGate.jsx");

function renderGate(props = {}) {
  return render(
    <ToastProvider>
      <SetPasswordGate username="+447700900111" onComplete={vi.fn()} onSignOut={vi.fn()} {...props} />
    </ToastProvider>,
  );
}

async function submitPassword(pw) {
  fireEvent.change(screen.getByLabelText(/^(New password|Password)$/), { target: { value: pw } });
  fireEvent.change(screen.getByLabelText("Confirm password"), { target: { value: pw } });
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: /Set password|Save new password/ }));
  });
}

describe("SetPasswordGate", () => {
  beforeEach(() => {
    globalThis.__setPasswordGatePwned = false;
    setSupabase({ auth: { updateUser: vi.fn(async () => ({ error: null })) } });
  });

  it("explains a breach-triggered change in plain words", () => {
    renderGate({ mode: "reset", reason: "breach" });
    expect(screen.getByRole("heading", { name: "Set a new password" })).toBeInTheDocument();
    expect(
      screen.getByText(/appears on a public list of leaked passwords from other websites, so it isn't safe to keep/),
    ).toBeInTheDocument();
    expect(screen.getByText(/This doesn't mean Smarter Dog has had a data breach/)).toBeInTheDocument();
  });

  it("keeps the ordinary reset copy when there is no breach reason", () => {
    renderGate({ mode: "reset" });
    expect(screen.getByText(/Choose a new password/)).toBeInTheDocument();
    expect(screen.queryByText(/data breach/)).toBeNull();
  });

  it("shows a three-random-words tip and fills/reveals a suggested passphrase", () => {
    renderGate({ mode: "reset", reason: "breach" });
    expect(screen.getByText(/three random words/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Suggest a password" }));

    const pwInput = screen.getByLabelText("New password");
    const confirmInput = screen.getByLabelText("Confirm password");
    expect(pwInput).toHaveAttribute("type", "text");
    expect(confirmInput).toHaveAttribute("type", "text");
    expect(pwInput.value).toMatch(/^[a-z]+-[a-z]+-[a-z]+-\d{2}$/);
    expect(confirmInput.value).toBe(pwInput.value);
    expect(screen.getByRole("button", { name: "Save new password" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Suggest another password" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent(/Suggested password filled in/);
  });

  it("blocks a locally detected breached password with helpful guidance", async () => {
    const updateUser = vi.fn(async () => ({ error: null }));
    setSupabase({ auth: { updateUser } });
    globalThis.__setPasswordGatePwned = true;
    renderGate();

    await submitPassword("password123");

    await waitFor(() => {
      const alert = screen.getByRole("alert");
      expect(alert).toHaveTextContent(/public list of leaked passwords from other websites/);
      expect(alert).toHaveTextContent(/This doesn't mean Smarter Dog has had a data breach/);
      expect(alert).toHaveTextContent(/three random words/i);
    });
    expect(updateUser).not.toHaveBeenCalled();
  });

  it("does not describe an unspecified server password-policy rejection as a data breach", async () => {
    setSupabase({
      auth: {
        updateUser: vi.fn(async () => ({
          error: { code: "weak_password", message: "Password is known to be weak and easy to guess, please choose a different one." },
        })),
      },
    });
    renderGate();
    await submitPassword("correct horse battery");
    await waitFor(() =>
      expect(screen.getByRole("alert")).toHaveTextContent(
        "That password doesn't meet our security requirements. Please choose a stronger one.",
      ),
    );
  });

  it("explains a confirmed server breach without implying that the salon was breached", async () => {
    setSupabase({ auth: { updateUser: vi.fn(async () => ({
      error: { code: "weak_password", reasons: ["pwned"], message: "Password is weak." },
    })) } });
    renderGate();
    await submitPassword("correct horse battery");
    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/public list of leaked passwords from other websites/);
      expect(screen.getByRole("alert")).toHaveTextContent("This doesn't mean Smarter Dog has had a data breach.");
    });
  });

  it("surfaces any other server message verbatim", async () => {
    setSupabase({
      auth: {
        updateUser: vi.fn(async () => ({
          error: { code: "validation_failed", message: "Password should be at least 12 characters." },
        })),
      },
    });
    renderGate();
    await submitPassword("only-eight");
    await waitFor(() =>
      expect(screen.getByRole("alert")).toHaveTextContent("Password should be at least 12 characters."),
    );
  });

  it("shows 'Not now, back to booking' only when onCancel is provided", () => {
    const onCancel = vi.fn();
    const { rerender } = renderGate({ mode: "reset", reason: "breach" });
    expect(screen.queryByRole("button", { name: "Not now, back to booking" })).toBeNull();

    rerender(
      <ToastProvider>
        <SetPasswordGate
          mode="reset"
          reason="breach"
          username="+447700900111"
          onComplete={vi.fn()}
          onCancel={onCancel}
          onSignOut={vi.fn()}
        />
      </ToastProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Not now, back to booking" }));
    expect(onCancel).toHaveBeenCalledOnce();
  });
});
