import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "../../contexts/ToastContext.jsx";
import { StaffRescheduleReviews } from "./StaffRescheduleReviews";

const mock = vi.hoisted(() => ({
  enabled: true,
  list: vi.fn(),
  save: vi.fn(),
}));

vi.mock("../../supabase/staffRescheduleNotification", () => ({
  staffRescheduleNotificationsEnabled: () => mock.enabled,
}));
vi.mock("../../supabase/staffRescheduleReconciliation", () => ({
  listStaffRescheduleReviews: (...args: unknown[]) => mock.list(...args),
  saveStaffRescheduleReview: (...args: unknown[]) => mock.save(...args),
}));

const review = {
  operationId: "operation",
  attemptId: "attempt",
  kind: "move",
  attemptedAt: "2026-12-11T11:30:00Z",
  providerMessageId: null,
  channel: "whatsapp",
  recipient: "Synthetic owner",
  dogs: "Luna",
};

describe("staff reschedule delivery reviews", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mock.enabled = true;
    mock.list.mockResolvedValueOnce([review]).mockResolvedValue([]);
    mock.save.mockResolvedValue("pending");
  });

  it("keeps the review queue off when the feature is disabled", () => {
    mock.enabled = false;
    render(<StaffRescheduleReviews />);
    expect(mock.list).not.toHaveBeenCalled();
  });

  it("requires evidence and reason before authorising a retry for the listed attempt", async () => {
    render(<ToastProvider><StaffRescheduleReviews /></ToastProvider>);
    fireEvent.click(await screen.findByText("Reschedule delivery reviews (1)"));
    const retry = screen.getByRole("button", { name: "Confirm unsent and authorise retry" });
    expect(retry).toBeDisabled();
    fireEvent.change(screen.getByLabelText("Provider or Inbox reference"), { target: { value: "synthetic-check" } });
    expect(retry).toBeDisabled();
    fireEvent.change(screen.getByLabelText("Reason"), { target: { value: "Provider confirmed non-delivery" } });
    fireEvent.click(retry);
    expect(await screen.findByText("Retry authorised.")).toBeVisible();
    expect(mock.save).toHaveBeenCalledWith(review, "confirmed_unsent", "synthetic-check", "Provider confirmed non-delivery");
  });

  it("offers only an evidence-backed retry for a failed SMS", async () => {
    const failed = { ...review, state: "unsent", channel: "sms", failureCode: "provider_rejected" };
    mock.list.mockReset().mockResolvedValueOnce([failed]).mockResolvedValue([]);
    render(<ToastProvider><StaffRescheduleReviews /></ToastProvider>);
    fireEvent.click(await screen.findByText("Reschedule delivery reviews (1)"));
    expect(screen.getByText(/SMS not sent/)).toBeVisible();
    expect(screen.getByText("The provider rejected this SMS.")).toBeVisible();
    expect(screen.queryByRole("button", { name: "Mark delivered" })).toBeNull();
    const retry = screen.getByRole("button", { name: "Authorise SMS retry" });
    expect(retry).toBeDisabled();
    fireEvent.change(screen.getByLabelText("Provider or Inbox reference"), { target: { value: "ticket" } });
    fireEvent.change(screen.getByLabelText("Reason"), { target: { value: "Provider fixed" } });
    fireEvent.click(retry);
    expect(await screen.findByText("Retry authorised.")).toBeVisible();
    expect(mock.save).toHaveBeenCalledWith(failed, "confirmed_unsent", "ticket", "Provider fixed");
  });
});
