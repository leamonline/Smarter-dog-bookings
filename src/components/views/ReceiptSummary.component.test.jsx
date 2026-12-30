import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ReceiptSummary } from "./ReceiptSummary.jsx";

const rpc = vi.hoisted(() => vi.fn());
vi.mock("../../supabase/client", () => ({ supabase: { rpc } }));

const start = "2030-07-01";
const end = "2030-07-07";
const deposit = {
  bookingId: "visit-01", kind: "deposit", method: "bank_transfer",
  amount: 15, evidence: "recorded", day: start,
};
const balance = {
  bookingId: "visit-01", kind: "balance", method: "card",
  amount: 45, evidence: "verified", day: "2030-07-08",
};
function reply(data, error = null) {
  rpc.mockReturnValueOnce({ abortSignal: async () => ({ data, error }) });
}

beforeEach(() => rpc.mockReset());

describe("Staff receipt report", () => {
  it("reads the bank deposit on a closed week and just the verified card balance next week", async () => {
    reply([deposit]);
    reply([balance]);
    const { rerender } = render(<ReceiptSummary start={start} end={end} bookingsByDate={{}} />);
    expect(await screen.findByText("Received this week · £15")).toBeVisible();
    expect(rpc).toHaveBeenCalledWith("staff_checkout_receipts", { p_start: start, p_end: end });
    expect(screen.getByText("Bank transfer £15")).toBeVisible();
    rerender(<ReceiptSummary start={balance.day} />);
    expect(screen.queryByText(/£15/)).toBeNull();
    expect(await screen.findByText("Received on this date · £45")).toBeVisible();
    fireEvent.click(screen.getByText(/Deposits and balances/));
    expect(screen.getByText(/£45 · Card · Square matched/)).toBeVisible();
    expect(screen.queryByText(/£60/)).toBeNull();
  });

  it("keeps pence, shows the two methods and excludes unconfirmed entries", async () => {
    reply([deposit, { ...balance, day: start, amount: 45.25 },
      { ...balance, bookingId: "unresolved", day: null, amount: 77, evidence: "review" }]);
    render(<ReceiptSummary start={start} />);
    expect(await screen.findByText("Received on this date · £60.25")).toBeVisible();
    expect(screen.getByText("1 for review · excluded from totals")).toBeVisible();
    expect(screen.getByText("Card £45.25")).toBeVisible();
    fireEvent.click(screen.getByText(/Deposits and balances/));
    expect(screen.getByText(/Date unknown/)).toBeVisible();
    expect(screen.getByText(/£77 · Card · Check receipt/)).toBeVisible();
  });

  it("counts the actual card independently of cash and rejects a replay of the same receipt", async () => {
    const cash = { ...balance, day: start, amount: 47, method: "cash", evidence: "recorded" };
    const card = { ...balance, kind: "terminal", checkoutId: "card-1", day: start, amount: 46 };
    reply([cash, card]);
    reply([cash, card, card]);
    reply([card, { ...card, checkoutId: "card-2" }]);
    render(<ReceiptSummary start={start} />);
    expect(await screen.findByText("Received on this date · £93")).toBeVisible();
    expect(screen.getByText("Card £46")).toBeVisible();
    expect(screen.getByText("Cash £47")).toBeVisible();
    fireEvent.click(screen.getByText(/Deposits and balances/));
    expect(screen.getByText(/Terminal receipt/)).toBeVisible();
    fireEvent.click(screen.getByText("Refresh receipts"));
    expect(await screen.findByRole("alert")).toHaveTextContent("Receipts unavailable");
    fireEvent.click(screen.getByText("Retry receipts"));
    expect(await screen.findByText("Received on this date · £92")).toBeVisible();
  });

  it("rejects duplicate, malformed and out-of-window data, and offers a fresh read after failure", async () => {
    reply(null, { message: "denied" });
    reply([deposit, deposit]);
    reply([balance]);
    reply([{ ...deposit, amount: null }]);
    reply([]);
    render(<ReceiptSummary start={start} />);
    for (let i = 0; i < 4; i++) {
      expect(await screen.findByRole("alert")).toHaveTextContent("Receipts unavailable");
      expect(screen.queryByText(/£/)).toBeNull();
      fireEvent.click(screen.getByRole("button", { name: "Retry receipts" }));
    }
    expect(await screen.findByText("Received on this date · £0")).toBeVisible();
  });

  it("ignores a response arriving after a payment or navigation", async () => {
    let release;
    rpc.mockReturnValueOnce({ abortSignal: () => new Promise(resolve => { release = resolve; }) });
    reply([balance]);
    const { rerender } = render(<ReceiptSummary start={start} />);
    await waitFor(() => expect(release).toBeTypeOf("function"));
    rerender(<ReceiptSummary start={balance.day} />);
    expect(await screen.findByText(/Received on this date · £45/)).toBeVisible();
    await act(async () => release({ data: [deposit] }));
    expect(screen.getByText(/Received on this date · £45/)).toBeVisible();
    expect(screen.queryByText(/£15/)).toBeNull();
  });
});
