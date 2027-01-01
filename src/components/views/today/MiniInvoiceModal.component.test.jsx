import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MiniInvoiceModal } from "./MiniInvoiceModal.jsx";
import { useBookingActions } from "./useBookingActions";
import { ModalShell } from "../../ui";

const bookingFixture = {
  id: "b1",
  dogName: "Jack",
  service: "full-groom",
  size: "small",
  slot: "09:00",
  addons: [],
  payment: "Due at Pick-up",
  depositAmount: null,
  priceOverride: null,
};

const dogFixture = { id: "d1", name: "Jack", customPrice: null };

afterEach(() => {
  vi.restoreAllMocks();
});

describe("MiniInvoiceModal", () => {
  it("prefills the outstanding balance and submits the selected method", async () => {
    const onSave = vi.fn().mockResolvedValue({ id: "b1" });
    render(
      <MiniInvoiceModal
        booking={{ ...bookingFixture, payment: "Deposit Paid", depositAmount: 10 }}
        dog={dogFixture}
        configPricing={null}
        onSave={onSave}
        onClose={vi.fn()}
      />,
    );

    expect(screen.getByRole("spinbutton", { name: "Take now" })).toHaveValue(32);
    fireEvent.click(screen.getByRole("radio", { name: "Card" }));
    fireEvent.click(screen.getByRole("button", { name: "Save payment" }));

    await waitFor(() =>
      expect(onSave).toHaveBeenCalledWith(
        expect.objectContaining({
          payment: "Paid in Full",
          paymentMethod: "card",
          // The £32 balance the till took, not the £42 appointment (#874).
          paidAmount: 32,
        }),
      ),
    );
  });

  it("keeps the compact add-on and method controls fully operable", () => {
    render(
      <MiniInvoiceModal
        booking={bookingFixture}
        dog={dogFixture}
        configPricing={null}
        onSave={vi.fn()}
        onClose={vi.fn()}
      />,
    );

    const fleaBath = screen.getByRole("button", { name: "Flea Bath, £10" });
    expect(fleaBath).toHaveAttribute("aria-pressed", "false");

    fireEvent.click(fleaBath);

    expect(fleaBath).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("spinbutton", { name: "Take now" })).toHaveValue(52);
    expect(screen.getAllByText("£52")).toHaveLength(2);

    fireEvent.click(screen.getByRole("radio", { name: "Card" }));
    expect(screen.getByRole("radio", { name: "Card" })).toBeChecked();
  });

  it.each([42, 32, 0, null])(
    "keeps a historic payment of %s when staff edit the price",
    async (paidAmount) => {
      const row = {
        ...bookingFixture,
        _bookingDate: "2026-12-29",
        payment: "Paid in Full",
        depositAmount: 10,
        depositMethod: "cash",
        paymentMethod: paidAmount ? "card" : null,
        paidAmount,
      };
      render(<SavedInvoice booking={{ ...row }} onUpdateBooking={async (saved) => Object.assign(row, saved)} />);
      const recorded = screen.getByRole("spinbutton", { name: "Recorded amount" });
      expect(recorded).toHaveValue(paidAmount);
      expect(screen.queryByRole("spinbutton", { name: "Take now" })).not.toBeInTheDocument();
      fireEvent.change(screen.getByRole("spinbutton", { name: "Base price" }), { target: { value: "46" } });
      expect(recorded).toHaveValue(paidAmount);
      fireEvent.click(screen.getByRole("button", { name: "Save payment" }));
      await waitFor(() => expect(row).toMatchObject({
        priceOverride: 46, payment: "Paid in Full", depositAmount: 10, depositMethod: "cash",
        paymentMethod: paidAmount ? "card" : null, paidAmount,
      }));
    },
  );

  it("requires an explicit correction and a method for a changed settled amount", async () => {
    const row = { ...bookingFixture, _bookingDate: "2026-12-29", payment: "Paid in Full",
      depositAmount: 10, paymentMethod: null, paidAmount: 42 };
    render(<SavedInvoice booking={{ ...row }} onUpdateBooking={async (saved) => Object.assign(row, saved)} />);
    fireEvent.change(screen.getByRole("spinbutton", { name: "Recorded amount" }), { target: { value: "32" } });
    fireEvent.click(screen.getByRole("button", { name: "Save payment" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Choose Cash, Card or Bank transfer");
    expect(row.paidAmount).toBe(42);
    fireEvent.click(screen.getByRole("radio", { name: "Card" }));
    fireEvent.click(screen.getByRole("button", { name: "Save payment" }));
    await waitFor(() => expect(row).toMatchObject({
      payment: "Paid in Full", depositAmount: 10, paymentMethod: "card", paidAmount: 32,
    }));
  });

  it.each([[null, /check the deposit/i], [60, /no balance to collect/i]])(
    "does not offer a tender when the deposit is %s",
    (depositAmount, instruction) => {
      const booking = { ...bookingFixture, priceOverride: 60, payment: "Deposit Paid", depositAmount };
      render(<SavedInvoice booking={booking} onUpdateBooking={vi.fn()} />);
      expect(screen.getByText(instruction)).toBeInTheDocument();
      expect(screen.queryByRole("radio")).not.toBeInTheDocument();
      expect(screen.queryByRole("spinbutton", { name: "Take now" })).not.toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Save payment" })).toBeDisabled();
    },
  );

  it("records the deposit separately, then keeps it through Today’s restricted balance update", async () => {
    const row = { ...bookingFixture, _bookingDate: "2026-12-29", priceOverride: 60 };
    // Mirror the restricted fields that the Today action names for persistence.
    const writeChangedFields = async (saved) => {
      for (const key of saved._changedFields) row[key] = saved[key];
      return { ...row };
    };
    const { unmount } = render(<SavedInvoice booking={{ ...row }} onUpdateBooking={writeChangedFields} />);
    fireEvent.change(screen.getByRole("spinbutton", { name: "Deposit" }), { target: { value: "15" } });
    fireEvent.change(screen.getByRole("combobox", { name: "Deposit method" }), { target: { value: "bank_transfer" } });
    expect(screen.getByRole("spinbutton", { name: "Take now" })).toHaveValue(45);
    fireEvent.change(screen.getByRole("spinbutton", { name: "Take now" }), { target: { value: "0" } });
    fireEvent.click(screen.getByRole("button", { name: "Save payment" }));
    await waitFor(() => expect(row).toMatchObject({
      payment: "Deposit Paid", depositAmount: 15, depositMethod: "bank_transfer", paymentMethod: null, paidAmount: null,
    }));
    unmount();
    render(<SavedInvoice booking={{ ...row }} onUpdateBooking={writeChangedFields} />);
    expect(screen.getByRole("combobox", { name: "Deposit method" })).toHaveValue("bank_transfer");
    expect(screen.getByRole("spinbutton", { name: "Take now" })).toHaveValue(45);
    fireEvent.click(screen.getByRole("radio", { name: "Card" }));
    fireEvent.click(screen.getByRole("button", { name: "Save payment" }));
    await waitFor(() => expect(row).toMatchObject({
      payment: "Paid in Full", depositAmount: 15, depositMethod: "bank_transfer",
      paymentMethod: "card", paidAmount: 45,
    }));
  });

  it("keeps edited values and shows an inline error when the save fails", async () => {
    const onSave = vi.fn().mockResolvedValue(null);
    render(
      <MiniInvoiceModal
        booking={bookingFixture}
        dog={dogFixture}
        configPricing={null}
        onSave={onSave}
        onClose={vi.fn()}
      />,
    );

    fireEvent.change(screen.getByRole("spinbutton", { name: "Base price" }), {
      target: { value: "46" },
    });
    fireEvent.click(screen.getByRole("radio", { name: "Cash" }));
    fireEvent.click(screen.getByRole("button", { name: "Save payment" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Payment could not be saved");
    expect(screen.getByRole("spinbutton", { name: "Base price" })).toHaveValue(46);
  });

  it("ignores backdrop dismissal while a save is pending", async () => {
    let resolveSave;
    const onSave = vi.fn(
      () =>
        new Promise((resolve) => {
          resolveSave = resolve;
        }),
    );
    const onClose = vi.fn();
    render(
      <MiniInvoiceModal
        booking={bookingFixture}
        dog={dogFixture}
        configPricing={null}
        onSave={onSave}
        onClose={onClose}
      />,
    );

    fireEvent.change(screen.getByRole("spinbutton", { name: "Base price" }), {
      target: { value: "46" },
    });
    fireEvent.click(screen.getByRole("radio", { name: "Cash" }));
    fireEvent.click(screen.getByRole("button", { name: "Save payment" }));

    const dialog = screen.getByRole("dialog", { name: "Invoice · Jack" });
    expect(screen.getByRole("button", { name: "Saving…" })).toBeDisabled();
    fireEvent.click(dialog.parentElement);
    expect(onClose).not.toHaveBeenCalled();

    resolveSave(null);
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Payment could not be saved",
    );
    expect(screen.getByRole("spinbutton", { name: "Base price" })).toHaveValue(46);
    expect(onClose).not.toHaveBeenCalled();
  });

  it("preserves an edited payment while pricing changes and rejects a partial balance", async () => {
    const onSave = vi.fn();
    render(
      <MiniInvoiceModal
        booking={bookingFixture}
        dog={dogFixture}
        configPricing={null}
        onSave={onSave}
        onClose={vi.fn()}
      />,
    );

    fireEvent.change(screen.getByRole("spinbutton", { name: "Take now" }), {
      target: { value: "20" },
    });
    fireEvent.change(screen.getByRole("spinbutton", { name: "Base price" }), {
      target: { value: "46" },
    });
    fireEvent.click(screen.getByRole("radio", { name: "Cash" }));
    fireEvent.click(screen.getByRole("button", { name: "Save payment" }));

    expect(screen.getByRole("spinbutton", { name: "Take now" })).toHaveValue(20);
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Enter the full £46 balance or update the deposit amount",
    );
    expect(onSave).not.toHaveBeenCalled();
  });

  it("uses a labelled mobile sheet while retaining modal accessibility behaviour", () => {
    render(
      <MiniInvoiceModal
        booking={bookingFixture}
        dog={dogFixture}
        configPricing={null}
        onSave={vi.fn()}
        onClose={vi.fn()}
      />,
    );

    const dialog = screen.getByRole("dialog", { name: "Invoice · Jack" });
    expect(dialog).toHaveClass("max-sm:rounded-t-modal-sheet");
    expect(dialog.parentElement).toHaveClass("items-end");
  });

  it("confirms dirty close with an in-product dialog, never window.confirm", () => {
    const onClose = vi.fn();
    const confirm = vi.spyOn(window, "confirm");
    render(
      <MiniInvoiceModal
        booking={bookingFixture}
        dog={dogFixture}
        configPricing={null}
        onSave={vi.fn()}
        onClose={onClose}
      />,
    );

    fireEvent.change(screen.getByRole("spinbutton", { name: "Deposit" }), {
      target: { value: "5" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));

    expect(confirm).not.toHaveBeenCalled();
    const discardDialog = screen.getByRole("dialog", { name: "Discard these invoice changes?" });
    expect(onClose).not.toHaveBeenCalled();

    // "Keep editing" backs out without losing the draft…
    fireEvent.click(within(discardDialog).getByRole("button", { name: "Keep editing" }));
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByRole("spinbutton", { name: "Deposit" })).toHaveValue(5);

    // …and "Discard changes" is the one destructive step that closes.
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    fireEvent.click(screen.getByRole("button", { name: "Discard changes" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe("ModalShell mobile presentation", () => {
  it("keeps the existing full-screen mobile presentation by default", () => {
    render(
      <ModalShell
        titleId="default-shell-title"
        onClose={vi.fn()}
        header={<h2 id="default-shell-title">Default shell</h2>}
      >
        Body
      </ModalShell>,
    );

    const dialog = screen.getByRole("dialog", { name: "Default shell" });
    expect(dialog).toHaveClass("max-sm:h-[100dvh]", "max-sm:rounded-none");
    expect(dialog.parentElement).toHaveClass("items-center");
  });
});

// Runs the invoice through the real save, so the assertions are on the booking
// row handed to the writer and not on what the modal passed along.
function SavedInvoice({ booking, onUpdateBooking }) {
  const actions = useBookingActions({
    dateStr: booking._bookingDate,
    toast: { show: vi.fn() },
    onUpdateBooking,
    onSendCollection: vi.fn(),
    onMessageOwner: vi.fn(),
    amountDueFor: () => 0,
  });
  return (
    <MiniInvoiceModal
      booking={booking}
      dog={dogFixture}
      configPricing={null}
      onSave={(patch) => actions.saveInvoice(booking, patch)}
      onClose={vi.fn()}
    />
  );
}

describe("MiniInvoiceModal Anal Glands price", () => {
  it.each([
    ["2026-12-24", "Anal Glands", 42],
    ["2026-12-25", "Anal Glands, £10", 52],
  ])("on %s offers %s and saves £%i", async (date, name, total) => {
    const onUpdateBooking = vi.fn(async (row) => row);
    render(
      <SavedInvoice
        booking={{ ...bookingFixture, _bookingDate: date }}
        onUpdateBooking={onUpdateBooking}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name }));
    expect(screen.getByRole("spinbutton", { name: "Take now" })).toHaveValue(total);
    fireEvent.click(screen.getByRole("radio", { name: "Card" }));
    fireEvent.click(screen.getByRole("button", { name: "Save payment" }));

    await waitFor(() => expect(onUpdateBooking).toHaveBeenCalledTimes(1));
    expect(onUpdateBooking.mock.calls[0][0]).toMatchObject({
      id: "b1",
      _bookingDate: date,
      addons: ["Anal Glands"],
      payment: "Paid in Full",
      paymentMethod: "card",
      paidAmount: total,
      // The base price only: with the add-on in it, the £10 would count twice.
      priceOverride: 42,
    });
  });
});
