import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { BookingCustomerPane } from "./BookingCustomerPane.jsx";

function renderPane(overrides = {}) {
  const props = {
    title: "Jo Bennett",
    subtitle: "Ruby · Lhasa Apso",
    expandedSection: "customer",
    bookingSuggested: false,
    suggestionDismissed: false,
    onExpand: vi.fn(),
    onDismissSuggestion: vi.fn(),
    onClose: vi.fn(),
    bookingPane: <div>Diary</div>,
    customerPane: <div>Customer details</div>,
    ...overrides,
  };
  return { ...render(<BookingCustomerPane {...props} />), props };
}

describe("BookingCustomerPane", () => {
  it("titles the panel with the customer and their dog, with Close panel", () => {
    const { props } = renderPane();
    expect(screen.getByRole("heading", { name: "Jo Bennett" })).toBeInTheDocument();
    expect(screen.getByText("Ruby · Lhasa Apso")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Close panel" }));
    expect(props.onClose).toHaveBeenCalledTimes(1);
  });

  it("hides Close panel where the panel is docked", () => {
    renderPane();
    expect(screen.getByRole("button", { name: "Close panel" }).className).toContain("wide:hidden");
  });

  it("shows a suggestion without switching tab and keeps dismissal for the session", () => {
    const { props, rerender } = renderPane({ bookingSuggested: true });
    expect(screen.getByText("The customer may want an appointment.")).toBeInTheDocument();
    expect(props.onExpand).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Dismiss appointment suggestion" }));
    expect(props.onDismissSuggestion).toHaveBeenCalledTimes(1);
    rerender(<BookingCustomerPane {...props} suggestionDismissed />);
    expect(screen.queryByText("The customer may want an appointment.")).not.toBeInTheDocument();
  });

  it("opens on the tab staff tapped, with Appointment and Customer as a segmented control", () => {
    renderPane();
    const appointment = screen.getByRole("button", { name: "Appointment" });
    const customer = screen.getByRole("button", { name: "Customer" });
    expect(appointment).toHaveAttribute("aria-pressed", "false");
    expect(customer).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("Customer details")).toBeInTheDocument();
    expect(screen.queryByText("Diary")).not.toBeInTheDocument();
  });

  it("switches to Appointment only when its tab is pressed", () => {
    const { props } = renderPane();
    fireEvent.click(screen.getByRole("button", { name: "Appointment" }));
    expect(props.onExpand).toHaveBeenCalledWith("booking");
    expect(props.onExpand).toHaveBeenCalledTimes(1);
  });

  it("lets the Appointment pane own its own scrolling so its footer stays pinned", () => {
    renderPane({ expandedSection: "booking" });
    // Booking pins its date strip and draft-offer footer and scrolls the slot
    // list itself; a scrollbar here too would push Insert into reply off-screen.
    const body = screen.getByText("Diary").parentElement;
    expect(body.className).toContain("overflow-hidden");
    expect(body.className).not.toContain("overflow-y-auto");
    expect(body.className).toContain("min-h-0");
    expect(screen.queryByText("Customer details")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Customer" })).toBeInTheDocument();
  });

  it("scrolls the Customer body itself", () => {
    renderPane({ expandedSection: "customer" });
    const body = screen.getByText("Customer details").parentElement;
    expect(body.className).toContain("overflow-y-auto");
    expect(body.className).toContain("min-h-0");
  });

  it("offers no dismissal control when nothing is suggested", () => {
    renderPane({ bookingSuggested: false });
    expect(screen.queryByRole("button", { name: "Dismiss appointment suggestion" })).not.toBeInTheDocument();
  });
});
