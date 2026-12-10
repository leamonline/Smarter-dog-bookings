import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

vi.mock("../AddToCalendarButton", () => ({
  AddToCalendarButton: ({ bookingId }: { bookingId: string }) => <div data-testid="calendar">{bookingId}</div>,
}));
vi.mock("../DepositHoldInstructions", () => ({
  DepositHoldInstructions: ({ amount }: { amount: number }) => <div data-testid="deposit-howto">{amount}</div>,
}));
vi.mock("../../../supabase/hooks/useCustomerDogPhoto", () => ({
  useDogPhotoUrl: () => ({ url: null, onLoadError: vi.fn() }),
}));
vi.mock("../../ui/ScribbleUnderline.jsx", () => ({ ScribbleUnderline: () => null }));
vi.mock("../../ui/BrandStripe.jsx", () => ({ BrandStripe: () => null }));
vi.mock("../../ui/ServiceMascot.jsx", () => ({ ServiceMascot: () => <div data-testid="mascot" /> }));

import { BookingTerminalScreen, type BookingTerminalScreenProps } from "./BookingTerminalScreen";
import { InvalidRescheduleScreen } from "./NoticeScreens";

function props(over: Partial<BookingTerminalScreenProps> = {}): BookingTerminalScreenProps {
  return {
    kind: "booked",
    headingRef: createRef<HTMLHeadingElement>(),
    heroPhotoPath: null,
    heroServiceId: "full-groom",
    depositInfo: null,
    depositStatusUnknown: false,
    dogNameStr: "Alfie & Bea",
    dateLabel: "Monday, 15 June 2099",
    timeLabel: "9:00am",
    bookingRef: "ref-123",
    bookedIds: ["b1", "b2"],
    changeGuidance: "GUIDANCE LINE",
    onComplete: vi.fn(),
    ...over,
  };
}

const deposit = {
  amount: 20,
  reference: "R1",
  dueBy: "2099-06-10",
  bank: { accountName: "A", sortCode: "00-00-00", accountNumber: "00000000" },
} as unknown as NonNullable<BookingTerminalScreenProps["depositInfo"]>;

describe("BookingTerminalScreen", () => {
  it("booked: celebrates, shows the ref, one calendar button per booking and the guidance", () => {
    render(<BookingTerminalScreen {...props()} />);
    expect(screen.getByRole("heading", { level: 1, name: /all booked in/i })).toBeInTheDocument();
    expect(screen.getByText("See you soon!")).toBeInTheDocument();
    expect(screen.getByText("ref-123")).toBeInTheDocument();
    expect(screen.getAllByTestId("calendar").map((n) => n.textContent)).toEqual(["b1", "b2"]);
    expect(screen.getByText(/GUIDANCE LINE/)).toBeInTheDocument();
    expect(screen.getByText(/Can't wait to see Alfie & Bea/)).toBeInTheDocument();
  });

  it("booked with a deposit: says deposit needed and shows how to pay", () => {
    render(<BookingTerminalScreen {...props({ depositInfo: deposit })} />);
    expect(screen.getByRole("heading", { level: 1, name: /deposit needed/i })).toBeInTheDocument();
    expect(screen.getByRole("status", { name: /deposit needed/i })).toBeInTheDocument();
    expect(screen.getByText("Your £20 deposit")).toBeInTheDocument();
    expect(screen.getByTestId("deposit-howto")).toBeInTheDocument();
    expect(screen.queryByText("See you soon!")).toBeNull();
  });

  it("booked with an unknown deposit status: saved, but check the dashboard", () => {
    render(<BookingTerminalScreen {...props({ depositStatusUnknown: true })} />);
    expect(screen.getByRole("heading", { level: 1, name: /appointment saved/i })).toBeInTheDocument();
    expect(screen.getByText(/check your dashboard for any deposit step/i)).toBeInTheDocument();
    expect(screen.queryByText("See you soon!")).toBeNull();
  });

  it("booked with no ref hides the ref line", () => {
    render(<BookingTerminalScreen {...props({ bookingRef: "", bookedIds: [] })} />);
    expect(screen.queryByText(/Booking ref/)).toBeNull();
  });

  it("waitlisted: names the dogs and date, not the time", () => {
    render(<BookingTerminalScreen {...props({ kind: "waitlisted" })} />);
    expect(screen.getByRole("heading", { level: 1, name: /on the waitlist/i })).toBeInTheDocument();
    expect(screen.getByText(/added Alfie & Bea to the waitlist/)).toBeInTheDocument();
    expect(screen.getByText("Monday, 15 June 2099")).toBeInTheDocument();
    expect(screen.queryByText("9:00am")).toBeNull();
    expect(screen.queryByTestId("calendar")).toBeNull();
  });

  it("request sent: names dogs, date and time, and says the original stays booked", () => {
    render(<BookingTerminalScreen {...props({ kind: "requestSent" })} />);
    expect(screen.getByRole("heading", { level: 1, name: /request sent/i })).toBeInTheDocument();
    expect(screen.getByText("9:00am")).toBeInTheDocument();
    expect(screen.getByText(/original appointment stays booked/i)).toBeInTheDocument();
  });

  it.each(["booked", "waitlisted", "requestSent"] as const)("%s: the heading carries the focus ref and is focusable", (kind) => {
    const ref = createRef<HTMLHeadingElement>();
    render(<BookingTerminalScreen {...props({ kind, headingRef: ref })} />);
    expect(ref.current).toBe(screen.getByRole("heading", { level: 1 }));
    expect(ref.current?.getAttribute("tabindex")).toBe("-1");
  });

  it.each(["booked", "waitlisted", "requestSent"] as const)("%s: Back to dashboard calls onComplete once", async (kind) => {
    const onComplete = vi.fn();
    render(<BookingTerminalScreen {...props({ kind, onComplete })} />);
    await userEvent.click(screen.getByRole("button", { name: /back to dashboard/i }));
    expect(onComplete).toHaveBeenCalledTimes(1);
  });
});

describe("InvalidRescheduleScreen", () => {
  it("shows the alert with no heading and a way back", async () => {
    const onComplete = vi.fn();
    render(<InvalidRescheduleScreen onComplete={onComplete} />);
    expect(screen.getByRole("alert")).toHaveTextContent(/reschedule link isn’t valid/);
    expect(screen.queryByRole("heading")).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: /back to dashboard/i }));
    expect(onComplete).toHaveBeenCalledTimes(1);
  });
});
