// While Insights loads it must not look like results: no bars, no figures, no
// advice about numbers that belong to another period.
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ReportsInsightsView } from "./ReportsInsightsView.jsx";

const report = vi.hoisted(() => ({ value: null }));
vi.mock("../../../hooks/useReportsData.ts", async (importOriginal) => ({
  ...(await importOriginal()),
  useReportsData: () => report.value,
}));

vi.mock("../../../contexts/SalonContext", () => ({
  useSalon: () => ({ bookingsByDate: {}, dogs: {}, humans: {} }),
}));

const renderView = () => render(
  <MemoryRouter initialEntries={["/reports/insights"]}>
    <ReportsInsightsView />
  </MemoryRouter>,
);

beforeEach(() => {
  report.value = { loading: true, error: null, stats: { curN: 3 }, chartLabels: [], insights: [], analytics: {} };
});

describe("Insights loading", () => {
  it("shows plain, labelled placeholders and no figures", () => {
    const { container } = renderView();
    expect(screen.getByRole("status", { name: "Loading figures" })).toHaveAttribute("aria-busy", "true");
    expect(screen.getAllByText("Loading chart…")).toHaveLength(2);
    // Nothing sized like a bar, nothing pulsing.
    expect(container.querySelector("[style*='height']")).toBeNull();
    expect(container.querySelector(".animate-skeleton-pulse")).toBeNull();
    // Three bookings from the last period would otherwise trigger this notice.
    expect(screen.queryByText(/Not enough bookings to compare/)).not.toBeInTheDocument();
  });

  it("only says there is nothing to report once loading has finished", () => {
    report.value = { ...report.value, stats: { curN: 0 } };
    const { unmount } = renderView();
    expect(screen.queryByText("No bookings in this period")).not.toBeInTheDocument();
    unmount();

    report.value = { ...report.value, loading: false };
    renderView();
    expect(screen.getByText("No bookings in this period")).toBeInTheDocument();
    expect(screen.queryByText("Loading chart…")).not.toBeInTheDocument();
  });

  it("shows a failure as a failure", () => {
    report.value = { ...report.value, loading: false, error: "timeout", stats: { curN: 0 } };
    renderView();
    expect(screen.getByRole("alert")).toHaveTextContent("Couldn't load reports");
    expect(screen.queryByText("No bookings in this period")).not.toBeInTheDocument();
  });
});
