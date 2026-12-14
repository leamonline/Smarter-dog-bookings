// Component test for the right-rail container. Mocks every hook so
// the sort + all-calm-collapse logic can be exercised without a
// running Supabase. We pin a small set of scenarios that the operator
// will hit in practice — all-calm, mixed, attention-first.

import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock context providers + heavy children so the test stays focused
// on the rail's own logic. BookingHistoryCard owns its own data hook
// — we render a stub.
vi.mock("./BookingHistoryCard.jsx", () => ({
  BookingHistoryCard: () => <div data-testid="activity-feed" />,
}));
vi.mock("../../contexts/ToastContext.jsx", () => ({
  useToast: () => ({ show: vi.fn() }),
}));

// Hooks return whatever the test sets up in inboxState / etc.
let inboxState;
let remindersState;
let waitlistState;
let todosState;

vi.mock("../../supabase/hooks/useWhatsAppSummary", () => ({
  useWhatsAppSummary: () => inboxState,
}));
vi.mock("../../supabase/hooks/useTomorrowReminders", () => ({
  useTomorrowReminders: () => remindersState,
}));
vi.mock("../../supabase/hooks/useWaitlistUpcoming", () => ({
  useWaitlistUpcoming: () => waitlistState,
}));
vi.mock("../../supabase/hooks/useTodos", () => ({
  useTodos: () => todosState,
}));

// supabase client is touched by the cards via the lifted hooks above;
// since we've mocked those hooks the client itself is unreachable, but
// the import still needs to resolve.
vi.mock("../../supabase/client", () => ({ supabase: null }));

import { RightWorkflowSidebar } from "./RightWorkflowSidebar.jsx";

function setupHooks({
  inbox = {},
  reminders = {},
  waitlist = {},
  todos = {},
} = {}) {
  inboxState = {
    awaitingReply: 0,
    oldestUnansweredAt: null,
    aiSummary: { text: "", loading: false, error: null },
    loading: false,
    ...inbox,
  };
  remindersState = {
    targetDate: "2026-05-25",
    rows: [],
    sentCount: 0,
    totalCount: 0,
    loading: false,
    error: null,
    refresh: vi.fn(),
    ...reminders,
  };
  waitlistState = { entries: [], loading: false, ...waitlist };
  todosState = {
    todos: [],
    loading: false,
    addTodo: vi.fn(),
    addTodos: vi.fn(),
    toggleTodo: vi.fn(),
    removeTodo: vi.fn(),
    moveTodo: vi.fn(),
    ...todos,
  };
}

function renderRail(props = {}) {
  return render(
    <MemoryRouter>
      <RightWorkflowSidebar
        onOpenWaitlist={vi.fn()}
        onOpenTodos={vi.fn()}
        {...props}
      />
    </MemoryRouter>,
  );
}

describe("RightWorkflowSidebar", () => {
  beforeEach(() => {
    setupHooks();
  });

  it("collapses to a single calm row when all four cards are calm", () => {
    const onOpenReminders = vi.fn();
    renderRail({ onOpenReminders });
    const summary = screen.getByText("All caught up");
    expect(summary).toBeVisible();
    expect(screen.getByText("Waitlist empty")).not.toBeVisible();
    expect(screen.queryByLabelText(/WhatsApp inbox/i)).not.toBeInTheDocument();
    fireEvent.click(summary);
    fireEvent.click(screen.getByRole("button", { name: "No bookings tomorrow" }));
    expect(onOpenReminders).toHaveBeenCalledOnce();
  });

  it("does not collapse while any hook is loading", () => {
    setupHooks({ todos: { loading: true } });
    renderRail();
    expect(screen.queryByText("All caught up")).toBeNull();
    expect(screen.getByLabelText(/WhatsApp inbox/i)).toBeInTheDocument();
  });

  it.each([
    ["waitlist", "Waitlist empty"],
    ["inbox", "Inbox clear"],
    ["todos", "All sorted"],
    ["reminders", "No bookings tomorrow"],
  ])("does not report %s as clear when the fetch failed", (key, label) => {
    setupHooks({ [key]: { error: "offline" } });
    renderRail();
    expect(screen.queryByText("All caught up")).toBeNull();
    expect(screen.queryByText(label)).toBeNull();
    expect(screen.queryByText("offline")).toBeNull();
    expect(screen.getByRole("alert")).toBeVisible();
  });

  it("keeps counts visible and expands the inbox actions on demand", () => {
    setupHooks({
      // active inbox is loud; reminders / waitlist / todos stay calm.
      inbox: {
        awaitingReply: 2,
        oldestUnansweredAt: new Date(Date.now() - 30 * 60_000).toISOString(),
      },
    });
    renderRail();
    const summary = screen.getByLabelText(/WhatsApp inbox/i).querySelector("button[aria-expanded]");
    expect(summary).toHaveTextContent("WhatsApp inbox2");
    expect(screen.getByText("Open inbox")).not.toBeVisible();
    fireEvent.click(summary);
    expect(screen.getByText("Open inbox")).toBeVisible();
    // ...while the calm cards drop into the compact summary row instead of
    // competing as full cards.
    expect(screen.queryByLabelText(/Waitlist/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/To-do list/i)).not.toBeInTheDocument();
    expect(
      screen.getByRole("status", { name: /right rail summary/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/waitlist empty/i)).toBeInTheDocument();
    expect(screen.getByText(/all sorted/i)).toBeInTheDocument();
  });

  it("orders attention before active among the loud cards", () => {
    setupHooks({
      // active: 2 messages, oldest 30 mins ago
      inbox: {
        awaitingReply: 2,
        oldestUnansweredAt: new Date(Date.now() - 30 * 60_000).toISOString(),
      },
      // attention: 3 overdue todos
      todos: {
        todos: [
          { done: false, created_at: new Date(Date.now() - 14 * 86_400_000).toISOString() },
          { done: false, created_at: new Date(Date.now() - 14 * 86_400_000).toISOString() },
          { done: false, created_at: new Date(Date.now() - 14 * 86_400_000).toISOString() },
        ],
      },
      // calm: empty waitlist, no reminders
    });
    renderRail();

    const labels = screen
      .getAllByRole("region", { hidden: true })
      .map((el) => el.getAttribute("aria-label"))
      .filter(Boolean);
    const inboxIdx = labels.findIndex((l) => l?.startsWith("WhatsApp inbox"));
    const todoIdx = labels.findIndex((l) => l?.startsWith("To-do list"));

    // To-do (attention) sorts before Inbox (active) among the full cards; the
    // calm waitlist/reminders are now chips in the summary row, not regions.
    expect(todoIdx).toBeGreaterThanOrEqual(0);
    expect(inboxIdx).toBeGreaterThanOrEqual(0);
    expect(todoIdx).toBeLessThan(inboxIdx);
  });
});
