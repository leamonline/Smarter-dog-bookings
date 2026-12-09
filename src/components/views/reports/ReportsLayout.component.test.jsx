import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { ReportsLayout } from "./ReportsLayout.jsx";

vi.mock("../../../hooks/useUnpaidFortnight", () => ({
  useUnpaidFortnight: () => ({ available: true, count: 3 }),
}));
vi.mock("../../../hooks/useRetentionData", () => ({
  useRetentionData: () => ({ available: true, overdueCount: 4 }),
}));

function LocationProbe() {
  const location = useLocation();
  return <output aria-label="Current location">{`${location.pathname}${location.search}`}</output>;
}

describe("ReportsLayout", () => {
  it("navigates between Cash-up and Insights with nested routes", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={["/reports/cash-up"]}>
        <Routes>
          <Route path="/reports" element={<ReportsLayout />}>
            <Route path="cash-up" element={<div>Cash-up body</div>} />
            <Route path="insights" element={<div>Insights body</div>} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByRole("link", { name: "Cash-up" })).toHaveAttribute("aria-current", "page");
    await user.click(screen.getByRole("link", { name: "Insights" }));
    expect(screen.getByText("Insights body")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Insights" })).toHaveAttribute("aria-current", "page");
  });

  it("keeps Later as a disclosure with both report links", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={["/reports/cash-up?period=90"]}>
        <LocationProbe />
        <Routes>
          <Route path="/reports" element={<ReportsLayout />}>
            <Route path="cash-up" element={<div>Cash-up body</div>} />
            <Route path="insights" element={<div>Insights body</div>} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );
    const summary = screen.getByText("Later");
    expect(summary).toHaveTextContent("3 unpaid grooms · 4 dogs due back");
    expect(summary.closest("details")).not.toHaveAttribute("open");
    await user.click(summary);
    expect(summary.closest("details")).toHaveAttribute("open");
    await user.click(screen.getByRole("button", { name: /see who in the retention report/ }));
    expect(screen.getByLabelText("Current location")).toHaveTextContent("/reports/insights?period=90");
    expect(screen.getByRole("region", { name: "Report content" })).toHaveFocus();
    await user.click(screen.getByRole("button", { name: /open the cash-up sheet/ }));
    expect(screen.getByLabelText("Current location")).toHaveTextContent("/reports/cash-up?period=90");
    await user.click(summary);
    expect(summary.closest("details")).not.toHaveAttribute("open");
  });

  it("preserves report query state through an Insights to Cash-up round trip", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={["/reports/insights?period=90&date=2026-07-14"]}>
        <LocationProbe />
        <Routes>
          <Route path="/reports" element={<ReportsLayout />}>
            <Route path="cash-up" element={<div>Cash-up body</div>} />
            <Route path="insights" element={<div>Insights body</div>} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );

    const cashUp = screen.getByRole("link", { name: "Cash-up" });
    const insights = screen.getByRole("link", { name: "Insights" });
    expect(insights).toHaveAttribute("aria-current", "page");

    await user.click(cashUp);
    expect(screen.getByLabelText("Current location")).toHaveTextContent(
      "/reports/cash-up?period=90&date=2026-07-14",
    );
    expect(cashUp).toHaveAttribute("aria-current", "page");

    await user.click(insights);
    expect(screen.getByLabelText("Current location")).toHaveTextContent(
      "/reports/insights?period=90&date=2026-07-14",
    );
    expect(insights).toHaveAttribute("aria-current", "page");
  });
});
