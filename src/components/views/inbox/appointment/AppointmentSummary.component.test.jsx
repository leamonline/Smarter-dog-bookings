import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AppointmentSummary, AppointmentSummaryLine } from "./AppointmentSummary.jsx";

const TODAY = "2026-12-09";
const ruby = { id: "b1", date: TODAY, slot: "10:00", service: "full-groom", status: "Reconfirmed", dogName: "Ruby", dogId: "d1" };
const max = { id: "b2", date: TODAY, slot: "10:00", service: "bath-and-brush", status: "Reconfirmed", dogName: "Max", dogId: "d2" };

describe("AppointmentSummary", () => {
  it("shows the label, day and time, each dog with its size, and the status as a word", () => {
    render(<AppointmentSummary visit={[ruby, max]} todayStr={TODAY} dogSizeById={{ d1: "small" }} />);
    expect(screen.getByText("Next appointment")).toBeInTheDocument();
    expect(screen.getByText("Today · 10:00")).toBeInTheDocument();
    expect(screen.getByText("Ruby · Full groom")).toBeInTheDocument();
    expect(screen.getByText("Max · Bath & brush")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Small dog" })).toBeInTheDocument();
    expect(screen.getByText("Reconfirmed")).toBeInTheDocument();
    expect(screen.getByText("Status: Reconfirmed")).toBeInTheDocument();
  });

  it("offers View appointment and Reschedule for the visit", () => {
    const onView = vi.fn();
    const onReschedule = vi.fn();
    render(<AppointmentSummary visit={[ruby]} todayStr={TODAY} onView={onView} onReschedule={onReschedule} />);
    fireEvent.click(screen.getByRole("button", { name: "View appointment" }));
    fireEvent.click(screen.getByRole("button", { name: "Reschedule" }));
    expect(onView).toHaveBeenCalledWith(ruby);
    expect(onReschedule).toHaveBeenCalledWith(ruby);
  });

  it("renders nothing without a visit", () => {
    const { container } = render(<AppointmentSummary visit={[]} todayStr={TODAY} />);
    expect(container).toBeEmptyDOMElement();
  });
});

describe("AppointmentSummaryLine", () => {
  it("shrinks the visit to one line with its status", () => {
    render(<AppointmentSummaryLine visit={[ruby]} todayStr={TODAY} />);
    expect(screen.getByText("Today · 10:00 · Ruby · Full groom")).toBeInTheDocument();
    expect(screen.getByText("Reconfirmed")).toBeInTheDocument();
  });
});
