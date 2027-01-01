import { useState } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ToastProvider } from "../../../contexts/ToastContext.jsx";
import { PaymentStateSection } from "./PaymentStateSection.jsx";

const baseBooking = {
  id: "b1",
  service: "full-groom",
  size: "medium",
  addons: [],
  owner: "Tom Clark",
};

function renderSection({ booking, pricing, onUpdate = vi.fn() }) {
  return render(
    <ToastProvider>
      <PaymentStateSection
        booking={booking}
        pricing={pricing}
        isEditing={false}
        editData={{
          payment: booking.payment,
          paymentMethod: "card",
          paidAmount: null,
          depositAmount: booking.depositAmount ?? 0,
        }}
        setEditData={vi.fn()}
        onUpdate={onUpdate}
        currentDateStr="2026-07-13"
      />
    </ToastProvider>,
  );
}

function renderEditingSection({ booking = baseBooking, pricing, editData, setEditData = vi.fn() }) {
  return render(
    <ToastProvider>
      <PaymentStateSection
        booking={booking}
        pricing={pricing}
        isEditing
        editData={editData}
        setEditData={setEditData}
        onUpdate={vi.fn()}
        currentDateStr="2026-07-13"
      />
    </ToastProvider>,
  );
}

function EditablePaymentHarness({ pricing }) {
  const [editData, setEditData] = useState({
    payment: "Deposit Paid",
    paymentMethod: "card",
    paidAmount: null,
    depositAmount: 10,
  });
  return (
    <ToastProvider>
      <PaymentStateSection
        booking={{ ...baseBooking, payment: "Deposit Paid", depositAmount: 10 }}
        pricing={pricing}
        isEditing
        editData={editData}
        setEditData={setEditData}
        onUpdate={vi.fn()}
        currentDateStr="2026-07-13"
      />
    </ToastProvider>
  );
}

describe("PaymentStateSection", () => {
  it("shows a single due summary with accessible one-tap methods", () => {
    renderSection({
      booking: { ...baseBooking, status: "Ready for collection", payment: "Due at Pick-up" },
      pricing: { subtotal: 46, amountDue: 46 },
    });

    expect(screen.getByText("£46 to pay")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Record £46 cash payment" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Record £46 card payment" })).toBeInTheDocument();
    expect(screen.getByTestId("payment-state")).toHaveAttribute("data-priority", "high");
  });

  it("shows deposit arithmetic without a negative line", () => {
    renderSection({
      booking: { ...baseBooking, payment: "Deposit Paid", depositAmount: 10 },
      pricing: { subtotal: 46, depositPaid: 10, amountDue: 36, isDepositPaid: true },
    });

    expect(screen.getByText("£10 paid · £36 to pay")).toBeInTheDocument();
    expect(screen.queryByText(/−£/)).not.toBeInTheDocument();
  });

  it.each([-5, 0, null])("requires verification of a missing or invalid deposit (%s)", (depositAmount) => {
    renderSection({
      booking: { ...baseBooking, payment: "Deposit Paid", depositAmount },
      pricing: { subtotal: 46, depositPaid: -5, amountDue: 51, isDepositPaid: true },
    });

    expect(screen.getByText(/check the deposit amount/i)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Record £/ })).not.toBeInTheDocument();
    expect(screen.queryByText(/-?£5 paid/)).not.toBeInTheDocument();
  });

  it("shows no balance or collection controls when the deposit exactly covers the total", () => {
    renderSection({
      booking: { ...baseBooking, payment: "Deposit Paid", depositAmount: 46 },
      pricing: { subtotal: 46, depositPaid: 46, amountDue: 0, isDepositPaid: true },
    });

    expect(screen.getByText("£46 deposit paid · no balance to collect")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /record £/i })).not.toBeInTheDocument();
    expect(screen.queryByText("Record £0")).not.toBeInTheDocument();
  });

  it("shows no balance or collection controls when the deposit exceeds the total", () => {
    renderSection({
      booking: { ...baseBooking, payment: "Deposit Paid", depositAmount: 50 },
      pricing: { subtotal: 46, depositPaid: 50, amountDue: 0, isDepositPaid: true },
    });

    expect(screen.getByText("£50 deposit paid · no balance to collect")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /record £/i })).not.toBeInTheDocument();
    expect(screen.queryByText(/−£/)).not.toBeInTheDocument();
  });

  it("shows a compact paid confirmation without payment buttons", () => {
    renderSection({
      booking: {
        ...baseBooking,
        payment: "Paid in Full",
        paymentMethod: "card",
        paidAmount: 46,
      },
      pricing: { subtotal: 46, amountDue: 0, isPaidInFull: true },
    });

    expect(screen.getByText("Paid £46 · Card")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /record £/i })).not.toBeInTheDocument();
    expect(screen.queryByText("Paid £0")).not.toBeInTheDocument();
  });

  it("shows the recorded deposit method separately from the amount collected", () => {
    renderSection({
      booking: { ...baseBooking, payment: "Paid in Full", paymentMethod: "cash", paidAmount: 45,
        depositAmount: 15, depositMethod: "bank_transfer" },
      pricing: { subtotal: 60, amountDue: 0, isPaidInFull: true },
    });
    expect(screen.getByText("Deposit £15 · Bank transfer")).toBeInTheDocument();
    expect(screen.getByText("Balance collected £45 · Cash")).toBeInTheDocument();
  });

  it.each([[null, /amount not recorded/], [0, /Recorded payment £0/]])("preserves a settled amount of %s", (paidAmount, label) => {
    renderSection({
      booking: {
        ...baseBooking,
        payment: "Paid in Full",
        paymentMethod: "card",
        paidAmount,
      },
      pricing: { subtotal: 46, amountDue: 0, isPaidInFull: true },
    });

    expect(screen.getByText(label)).toBeInTheDocument();
    expect(screen.queryByText("Paid £46 · Card")).not.toBeInTheDocument();
  });

  it("keeps every payment method enabled when recording fails", async () => {
    const onUpdate = vi.fn().mockResolvedValue(null);
    renderSection({
      booking: { ...baseBooking, payment: "Due at Pick-up" },
      pricing: { subtotal: 46, amountDue: 46 },
      onUpdate,
    });

    fireEvent.click(screen.getByRole("button", { name: "Record £46 card payment" }));

    await waitFor(() => expect(onUpdate).toHaveBeenCalledTimes(1));
    await waitFor(() => {
      expect(screen.getByText("£46 to pay")).toBeInTheDocument();
      for (const button of screen.getAllByRole("button", { name: /Record £46 .* payment/ })) {
        expect(button).toBeEnabled();
      }
    });
  });

  it("shows an error and re-enables every payment method when recording rejects", async () => {
    const onUpdate = vi.fn().mockRejectedValue(new Error("save failed"));
    renderSection({
      booking: { ...baseBooking, payment: "Due at Pick-up" },
      pricing: { subtotal: 46, amountDue: 46 },
      onUpdate,
    });

    fireEvent.click(screen.getByRole("button", { name: "Record £46 card payment" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Couldn't record payment — try again");
    expect(screen.queryByText("Payment recorded")).not.toBeInTheDocument();
    for (const button of screen.getAllByRole("button", { name: /Record £46 .* payment/ })) {
      expect(button).toBeEnabled();
    }
  });

  it.each([["card", "card"], ["cash", "cash"], ["bank transfer", "bank_transfer"]])(
    "retains the £15 deposit when recording £45 by %s",
    async (label, paymentMethod) => {
      const booking = { ...baseBooking, payment: "Deposit Paid", depositAmount: 15, depositMethod: "card" };
      const row = { ...booking };
      renderSection({
        booking,
        pricing: { subtotal: 60, depositPaid: 15, amountDue: 45, isDepositPaid: true },
        onUpdate: async (updated) => Object.assign(row, updated),
      });
      fireEvent.click(screen.getByRole("button", { name: `Record £45 ${label} payment` }));
      await waitFor(() => expect(row).toMatchObject({
        payment: "Paid in Full", paymentMethod, paidAmount: 45, depositAmount: 15, depositMethod: "card",
      }));
    },
  );

  it("gives every edit-mode payment control an accessible name and touch-safe focus styling", () => {
    renderEditingSection({
      booking: { ...baseBooking, payment: "Paid in Full" },
      pricing: { subtotal: 46, amountDue: 0 },
      editData: {
        payment: "Paid in Full",
        paymentMethod: "card",
        paidAmount: 46,
        depositAmount: 10,
      },
    });

    for (const name of ["Payment status", "Paid by", "Amount taken"]) {
      const control = screen.getByRole(name === "Amount taken" ? "spinbutton" : "combobox", { name });
      expect(control).toHaveClass("min-h-11");
      expect(control.className).toContain("focus-visible:ring");
    }
  });

  it("names and constrains the deposit amount control below the booking total", () => {
    renderEditingSection({
      booking: { ...baseBooking, payment: "Deposit Paid", depositAmount: 10 },
      pricing: { subtotal: 46, amountDue: 36 },
      editData: {
        payment: "Deposit Paid",
        paymentMethod: "card",
        paidAmount: null,
        depositAmount: 10,
      },
    });

    const control = screen.getByRole("spinbutton", { name: "Deposit amount" });
    expect(control).toHaveAttribute("max", "45.99");
    expect(control).toHaveClass("min-h-11");
    expect(control.className).toContain("focus-visible:ring");
  });

  it("keeps an exact-total deposit as entered and surfaces shared validation", () => {
    render(<EditablePaymentHarness pricing={{ subtotal: 46, amountDue: 36 }} />);

    const control = screen.getByRole("spinbutton", { name: "Deposit amount" });
    fireEvent.change(control, { target: { value: "46" } });

    expect(control).toHaveValue(46);
    expect(control).not.toHaveValue(45.99);
    expect(control).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByText("Deposit must be less than the booking total")).toBeInTheDocument();
  });
});
