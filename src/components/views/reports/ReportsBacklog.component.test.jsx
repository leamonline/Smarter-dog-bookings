import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ReportsBacklog } from "./ReportsBacklog.jsx";

const unpaidState = { available: true, count: 2 };
const retentionState = { available: true, overdueCount: 3 };
vi.mock("../../../hooks/useUnpaidFortnight", () => ({
  useUnpaidFortnight: () => unpaidState,
}));

afterEach(() => {
  unpaidState.available = true;
  unpaidState.count = 2;
  retentionState.available = true;
  retentionState.overdueCount = 3;
});

describe("ReportsBacklog", () => {
  it("names what is inside Later, stays closed by default, and reveals both notes once opened", () => {
    const { container } = render(<ReportsBacklog retention={retentionState} todayStr="2026-07-14" onOpenReports={vi.fn()} />);

    expect(screen.getByText("Later")).toBeInTheDocument();
    // Says what the notes are, not "2 things worth reviewing".
    expect(screen.getByText("2 unpaid grooms · 3 dogs due back")).toBeInTheDocument();
    expect(container.querySelector("details")).not.toHaveAttribute("open");

    fireEvent.click(screen.getByText("Later"));
    expect(screen.getByText(/2 grooms in the last fortnight/)).toBeInTheDocument();
    expect(screen.getByText(/3 dogs are due back with no booking/)).toBeInTheDocument();
  });

  it("uses singular copy for one of each", () => {
    unpaidState.count = 1;
    retentionState.overdueCount = 1;
    render(<ReportsBacklog retention={retentionState} todayStr="2026-07-14" onOpenReports={vi.fn()} />);
    expect(screen.getByText("1 unpaid groom · 1 dog due back")).toBeInTheDocument();
  });

  it("renders nothing when neither source is available (offline)", () => {
    unpaidState.available = false;
    retentionState.available = false;
    const { container } = render(<ReportsBacklog retention={retentionState} todayStr="2026-07-14" onOpenReports={vi.fn()} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("hides a zero-count note rather than saying zero", () => {
    unpaidState.count = 0;
    render(<ReportsBacklog retention={retentionState} todayStr="2026-07-14" onOpenReports={vi.fn()} />);
    expect(screen.getByText("3 dogs due back")).toBeInTheDocument();
    fireEvent.click(screen.getByText("Later"));
    expect(screen.queryByText(/fortnight/)).not.toBeInTheDocument();
  });

  it("sends each note to the report that holds its list", () => {
    const onOpenReports = vi.fn();
    render(<ReportsBacklog retention={retentionState} todayStr="2026-07-14" onOpenReports={onOpenReports} />);
    fireEvent.click(screen.getByText("Later"));
    fireEvent.click(screen.getByText(/2 grooms in the last fortnight/));
    expect(onOpenReports).toHaveBeenLastCalledWith("/reports/cash-up");
    fireEvent.click(screen.getByText(/3 dogs are due back with no booking/));
    expect(onOpenReports).toHaveBeenLastCalledWith("/reports/insights");
  });


});
