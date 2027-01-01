import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "../../contexts/ToastContext.jsx";
import { ServicesPaymentCard } from "../modals/booking-detail/ServicesPaymentCard.jsx";
import { NeedsAttentionView } from "./NeedsAttentionView.jsx";

const rpc = vi.hoisted(() => vi.fn());
vi.mock("../../supabase/client", () => ({ supabase: { rpc } }));
vi.mock("../../hooks/useNeedsAttention", () => ({
  useNeedsAttention: () => ({ available: true, loading: false, summary: { total: 0 }, refresh: vi.fn() }),
}));
vi.mock("../modals/booking-detail/ServicesAddonsCard.jsx", () => ({ ServicesAddonsCard: () => null }));
vi.mock("../../supabase/hooks/useBookingPaymentHistory", () => ({
  useBookingPaymentHistory: () => ({
    available: true, events: [{ id: 1, operation: "UPDATE", before_values: {}, after_values: {} }],
  }),
}));

const discrepancy = {
  bookingId: "visit-001", checkoutId: "check-001", bookingDate: "2030-03-12", slot: "14:00",
  kind: "amount_mismatch", requestedPence: 4700, takenPence: 4600, receivedAt: "2030-03-12T15:22:00Z",
  otherMethod: null, otherPence: null, reviewedAt: null, reviewedBy: null, outcome: null, reason: null,
};
const late = { ...discrepancy, kind: "already_paid", otherMethod: "cash", otherPence: 4700, takenPence: 4700 };
const note = "Checked the card receipt with the manager";

function detail() {
  return render(
    <ToastProvider>
      <ServicesPaymentCard
        booking={{ id: discrepancy.bookingId, payment: "Due at Pick-up" }}
        pricing={{ subtotal: 47, amountDue: 47 }}
        onUpdate={vi.fn()}
      />
    </ToastProvider>,
  );
}

function till(row, mode = "success") {
  let persisted = row;
  rpc.mockImplementation((name, args) => {
    if (name === "staff_terminal_exceptions") return { abortSignal: async () => ({
      data: args.p_booking_id || !persisted.outcome ? [persisted] : [], error: null,
    }) };
    if (name !== "resolve_terminal_exception") throw new Error("Unexpected write");
    const competing = mode === "competing";
    persisted = {
      ...row, outcome: args.p_outcome, reason: competing ? "Already reviewed" : args.p_reason,
      reviewedAt: "2030-03-12T15:23:00Z", reviewedBy: "test-reviewer",
      reviewedByName: competing ? "Other reviewer" : "Reviewer",
    };
    if (mode === "lost") return Promise.reject(new Error("lost response"));
    return competing ? { error: { message: "terminal_already_reviewed" } } : { data: persisted, error: null };
  });
  return () => persisted;
}

beforeEach(() => { rpc.mockReset(); });

describe("Terminal reviews", () => {
  it("includes a second payment outside the ordinary date range and survives reopening Needs Attention", async () => {
    till(late);
    const queue = () => render(<MemoryRouter><NeedsAttentionView /></MemoryRouter>);
    const first = queue();
    expect(await screen.findByText(/Urgent · awaiting review · Two payments/)).toBeVisible();
    expect(screen.queryByText("All clear")).toBeNull();
    first.unmount();
    queue();
    expect(await screen.findByText(/Appointment 2030-03-12 · 14:00/)).toBeVisible();
    expect(screen.getByText(/Card taken £47 · Earlier payment £47 \(Cash\)/)).toBeVisible();
    expect(screen.getByRole("link", { name: "Open booking to review" }))
      .toHaveAttribute("href", "/today?booking=visit-001&date=2030-03-12");
    expect(rpc).toHaveBeenCalledWith("staff_terminal_exceptions", {});
  });

  it.each([4600, 4800])("shows %i on the booking, disables further tender and records only a deliberate acceptance", async (takenPence) => {
    const persisted = till({ ...discrepancy, takenPence });
    const first = detail();
    expect(await screen.findByText(/Requested £47 · Card taken/))
      .toHaveTextContent(takenPence === 4600 ? "£46 (£1 less)" : "£48 (£1 more)");
    expect(screen.queryByText(/£47 to pay/)).toBeNull();
    fireEvent.click(screen.getByText("Payment history"));
    expect(screen.queryByRole("button", { name: "Restore" })).toBeNull();
    fireEvent.click(screen.getByText("Review receipts"));
    const accept = screen.getByRole("button", { name: "Accept £" + takenPence / 100 + " as final payment" });
    expect(accept).toBeDisabled();
    fireEvent.change(screen.getByRole("textbox"), { target: { value: " " + note + " " } });
    fireEvent.click(accept);
    expect(await screen.findByText(/Actual amount accepted · Reviewer/)).toBeVisible();
    expect(persisted()).toMatchObject({ requestedPence: 4700, takenPence, reason: note, outcome: "accepted_actual" });
    first.unmount();
    detail();
    expect(await screen.findByText(/Reviewed · Terminal amount differs/)).toBeVisible();
    expect(screen.queryByText("Review receipts")).toBeNull();
    expect(rpc.mock.calls.filter(([name]) => name !== "staff_terminal_exceptions")).toEqual([
      ["resolve_terminal_exception", { p_checkout_id: discrepancy.checkoutId, p_reason: note, p_outcome: "accepted_actual" }],
    ]);
  });

  it.each(["lost", "competing"])("reads the saved decision after a %s response without a second write", async mode => {
    const persisted = till(late, mode);
    detail();
    fireEvent.click(await screen.findByText("Review receipts"));
    fireEvent.change(screen.getByRole("textbox"), { target: { value: note } });
    fireEvent.click(screen.getByRole("button", { name: "Record as reconciled" }));
    expect(await screen.findByText(mode === "lost" ? /Reconciled · Reviewer/ : /Reconciled · Other reviewer/)).toBeVisible();
    expect(persisted()).toMatchObject({ outcome: "reconciled", otherMethod: "cash", otherPence: 4700, takenPence: 4700 });
    expect(rpc.mock.calls.filter(([name]) => name !== "staff_terminal_exceptions")).toHaveLength(1);
  });

  it("holds Booking Detail on a malformed response and rechecks before offering payment", async () => {
    rpc.mockReturnValueOnce({ abortSignal: async () => ({ data: [{ ...late, bookingId: "wrong" }] }) })
      .mockReturnValueOnce({ abortSignal: async () => ({ data: [] }) });
    detail();
    expect(await screen.findByRole("alert")).toHaveTextContent("Do not take another payment");
    expect(screen.queryByText(/£47 to pay/)).toBeNull();
    fireEvent.click(screen.getByText("Retry Terminal checks"));
    await waitFor(() => expect(screen.getByText(/£47 to pay/)).toBeVisible());
  });
});
