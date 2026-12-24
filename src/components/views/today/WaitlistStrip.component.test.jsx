import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { WaitlistStrip } from "./WaitlistStrip.jsx";

let store = { entries: [], loading: false, error: null };
vi.mock("../../../supabase/hooks/useWaitlistUpcoming", async (importOriginal) => ({
  ...(await importOriginal()),
  useWaitlistUpcoming: () => store,
}));

const entry = (id, date, name, extra = {}) => ({
  id,
  target_date: date,
  human_id: `h-${id}`,
  preference: "Any time",
  humans: { id: `h-${id}`, name, surname: "Smith" },
  ...extra,
});

function renderStrip(props = {}) {
  const handlers = { onOpenHuman: vi.fn(), onGoToDate: vi.fn(), onManage: vi.fn() };
  render(
    <WaitlistStrip dateStr="2026-12-21" realTodayStr="2026-12-21" isToday {...handlers} {...props} />,
  );
  return handlers;
}

describe("WaitlistStrip", () => {
  beforeEach(() => {
    store = { entries: [], loading: false, error: null };
  });

  it("takes no room when nobody is waiting", () => {
    renderStrip();
    expect(screen.queryByTestId("today-waitlist-strip")).not.toBeInTheDocument();
  });

  it("lists who is waiting on the day with their preference, and opens a customer", async () => {
    store.entries = [
      entry("1", "2026-12-21", "Ann", { preference: "Morning" }),
      entry("2", "2026-12-21", "Bob"),
      entry("3", "2026-12-22", "Cat"),
    ];
    const { onOpenHuman } = renderStrip();
    const user = userEvent.setup();
    const line = screen.getByRole("button", { name: /2 waiting for a space today.*Ann Smith · Bob Smith/ });
    expect(line).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("button", { name: "Manage waitlist" })).not.toBeInTheDocument();
    await user.click(line);
    expect(line).toHaveAttribute("aria-expanded", "true");
    await user.click(screen.getByRole("button", { name: /Ann Smith.*Morning/ }));
    expect(onOpenHuman).toHaveBeenCalledWith("h-1");
  });

  it("points to the next days with people waiting and moves to them", async () => {
    store.entries = [entry("3", "2026-12-22", "Cat"), entry("4", "2026-12-22", "Dan")];
    const { onGoToDate, onManage } = renderStrip();
    expect(screen.getByText("Nobody waiting today")).toBeInTheDocument();
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: /Nobody waiting today.*2 waiting soon/ }));
    await user.click(screen.getByRole("button", { name: /22 Dec, 2 waiting/ }));
    expect(onGoToDate).toHaveBeenCalledWith("2026-12-22");
    await user.click(screen.getByRole("button", { name: "Manage waitlist" }));
    expect(onManage).toHaveBeenCalledWith("2026-12-21");
  });
});
