import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { WeeklyCashUp } from "./WeeklyCashUp.jsx";

const { loadWeekSnapshot, snapshot, settings } = vi.hoisted(() => {
  const loadWeekSnapshot = vi.fn();
  return { loadWeekSnapshot, snapshot: { connected: true, loadWeekSnapshot }, settings: { daySettings: {} } };
});
vi.mock("../../../supabase/hooks/useStaffWeekSnapshot", () => ({
  useStaffWeekSnapshot: () => snapshot,
}));
vi.mock("../../../supabase/hooks/useDaySettings", () => ({
  useDaySettings: () => settings,
}));
vi.mock("../../../lib/logger", () => ({ logger: { error: vi.fn() } }));

const ok = { data: [], error: null };
const emptyWeek = [ok, ok, ok];
const failedWeek = [{ data: null, error: { message: "Synthetic timeout" } }, ok, ok];

beforeEach(() => {
  loadWeekSnapshot.mockReset();
  settings.daySettings = {};
  settings.loading = false;
});

describe("WeeklyCashUp", () => {
  it("waits for the open days as well as the bookings before showing a total", async () => {
    settings.loading = true;
    loadWeekSnapshot.mockResolvedValue(emptyWeek);
    const { rerender } = render(<WeeklyCashUp />);
    await act(async () => {});

    // Bookings are in, open days are not: no totals for the default Mon–Wed.
    expect(screen.getByRole("status")).toHaveTextContent("Loading this week’s cash-up…");
    expect(screen.getByText(/^This week · starting Monday/)).toBeVisible();
    expect(screen.queryByText("Expected this week")).not.toBeInTheDocument();
    expect(screen.queryByText("£0")).not.toBeInTheDocument();
    expect(screen.queryByText(/open days only/)).not.toBeInTheDocument();

    settings.loading = false;
    rerender(<WeeklyCashUp key="settled" />);
    expect(await screen.findByText("Expected this week")).toBeVisible();
    expect(screen.queryByText("Loading this week’s cash-up…")).not.toBeInTheDocument();
  });

  it("shows a failed week as unavailable and retries that same week", async () => {
    loadWeekSnapshot.mockResolvedValueOnce(failedWeek).mockResolvedValueOnce(emptyWeek);
    const user = userEvent.setup();
    render(<WeeklyCashUp />);

    expect(await screen.findByRole("alert")).toHaveTextContent("Couldn’t load this week’s cash-up");
    expect(screen.queryByText("Expected this week")).not.toBeInTheDocument();
    expect(screen.queryByText("£0")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Try again" }));

    expect(await screen.findByText("Expected this week")).toBeVisible();
    expect(screen.getAllByText("£0").length).toBeGreaterThan(0);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(loadWeekSnapshot).toHaveBeenCalledTimes(2);
    expect(loadWeekSnapshot.mock.calls[1].slice(0, 2)).toEqual(loadWeekSnapshot.mock.calls[0].slice(0, 2));
  });

  it("keeps a confirmed closed week distinct from unavailable", async () => {
    loadWeekSnapshot.mockImplementation(async (start) => {
      const monday = new Date(`${start}T12:00:00Z`);
      settings.daySettings = Object.fromEntries([0, 1, 2].map((offset) => {
        const day = new Date(monday);
        day.setUTCDate(day.getUTCDate() + offset);
        return [day.toISOString().slice(0, 10), { isOpen: false }];
      }));
      return emptyWeek;
    });
    render(<WeeklyCashUp />);

    expect(await screen.findByText(/salon is closed every day this week/)).toBeVisible();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.queryByText("Expected this week")).not.toBeInTheDocument();
  });

  it("does not let a late failure overwrite a new week after navigation", async () => {
    const first = Promise.withResolvers();
    loadWeekSnapshot.mockReturnValueOnce(first.promise).mockResolvedValueOnce(emptyWeek);
    const user = userEvent.setup();
    render(<WeeklyCashUp />);

    await user.click(screen.getByRole("button", { name: "Next week" }));
    expect(await screen.findByText("Expected this week")).toBeVisible();
    expect(loadWeekSnapshot.mock.calls[0][2].aborted).toBe(true);
    expect(loadWeekSnapshot.mock.calls[1][0]).not.toBe(loadWeekSnapshot.mock.calls[0][0]);
    await act(async () => first.resolve(failedWeek));

    expect(screen.getByText("Expected this week")).toBeVisible();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
