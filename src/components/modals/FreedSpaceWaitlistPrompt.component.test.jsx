import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { FreedSpaceWaitlistPrompt } from "./FreedSpaceWaitlistPrompt.jsx";
import { announceFreedSpace } from "../../hooks/waitlistIntents";

let store = { entries: [], loading: false, error: null };
vi.mock("../../supabase/hooks/useWaitlistUpcoming", () => ({
  useWaitlistUpcoming: () => store,
  refreshWaitlistUpcoming: vi.fn(),
}));

const entry = (id, date, name, preference) => ({
  id,
  target_date: date,
  human_id: `h-${id}`,
  preference,
  humans: { id: `h-${id}`, name, surname: "Jones" },
});

function renderPrompt() {
  const handlers = { onOpenHuman: vi.fn(), onBookPerson: vi.fn() };
  render(<FreedSpaceWaitlistPrompt {...handlers} />);
  return handlers;
}

describe("FreedSpaceWaitlistPrompt", () => {
  beforeEach(() => {
    store = { entries: [], loading: false, error: null };
  });

  it("stays hidden when nobody is waiting for the freed day", () => {
    store.entries = [entry("1", "2026-12-22", "Ann", "Any time")];
    renderPrompt();
    act(() => announceFreedSpace({ dateStr: "2026-12-21", slot: "09:30", dogName: "Rex" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("lists who is waiting, people the slot suits first, and books one", async () => {
    store.entries = [
      entry("1", "2026-12-21", "Ann", "Afternoon"),
      entry("2", "2026-12-21", "Bob", "Morning"),
    ];
    const { onBookPerson } = renderPrompt();
    act(() => announceFreedSpace({ dateStr: "2026-12-21", slot: "09:30", dogName: "Rex" }));
    const dialog = await screen.findByRole("dialog");
    expect(dialog).toHaveTextContent("Rex’s 09:30 booking is off the diary. 2 people are waiting");
    const rows = within(screen.getByRole("list", { name: "People waiting" })).getAllByRole("listitem");
    expect(rows[0]).toHaveTextContent("Bob Jones");
    expect(rows[0]).toHaveTextContent("suits 09:30");
    expect(rows[1]).toHaveTextContent("not 09:30");
    await userEvent.setup().click(within(rows[0]).getByRole("button", { name: "Book Bob Jones at 09:30" }));
    expect(onBookPerson).toHaveBeenCalledWith({ humanId: "h-2", dateStr: "2026-12-21", slot: "09:30" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
