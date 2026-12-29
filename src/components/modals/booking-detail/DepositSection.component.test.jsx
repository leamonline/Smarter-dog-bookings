import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { DepositSection } from "./DepositSection.jsx";

const awaiting = {
  id: "b1",
  status: "Booked",
  payment: "Due at Pick-up",
  depositRequired: true,
  depositReference: "SDG-7K3M",
  depositDueBy: "2026-07-15T09:00:00Z",
  depositReceivedAt: null,
  depositAmount: 10,
};

describe("DepositSection", () => {
  it("shows reference + due time and fires mark-received", () => {
    const onMarkReceived = vi.fn();
    render(<DepositSection booking={awaiting} onMarkReceived={onMarkReceived} />);
    expect(screen.getByText("SDG-7K3M")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /deposit received/i }));
    expect(onMarkReceived).toHaveBeenCalled();
  });

  it("copies the deposit rule from the public terms", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { ...navigator, clipboard: { writeText } });
    try {
      render(<DepositSection booking={awaiting} onMarkReceived={() => {}} />);
      fireEvent.click(screen.getByRole("button", { name: /copy whatsapp message/i }));
      expect(await screen.findByRole("button", { name: "Copied!" })).toBeInTheDocument();
      const text = writeText.mock.calls[0][0];
      expect(text).toContain("with reference SDG-7K3M");
      expect(text).toContain(
        "If you cancel at least 24 hours before your appointment, you can choose a full refund of your deposit or credit on your account. With less notice, or if you don't show, we'll normally keep it.",
      );
      expect(text).not.toMatch(/non-refundable/i);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("renders nothing when not awaiting", () => {
    const { container } = render(
      <DepositSection
        booking={{ ...awaiting, payment: "Deposit Paid" }}
        onMarkReceived={() => {}}
      />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("renders nothing for an untagged booking", () => {
    const { container } = render(
      <DepositSection
        booking={{ ...awaiting, depositRequired: false }}
        onMarkReceived={() => {}}
      />,
    );
    expect(container).toBeEmptyDOMElement();
  });
});
