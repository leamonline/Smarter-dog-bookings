// Every surface that shows the number, fed by one fake inbox: they must agree.
import { act, render, renderHook, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const DAY = 24 * 60 * 60 * 1000;
const NOW = Date.parse("2026-12-21T12:00:00Z");
const ago = (ms) => new Date(NOW - ms).toISOString();

const db = vi.hoisted(() => ({ rows: [], error: null, changed: [] }));

vi.mock("../client", () => {
  // Applies the filters the hook asks for, so the query is tested too.
  const query = () => {
    let rows = db.rows;
    let limited = null;
    const builder = {
      select: () => builder,
      eq: () => builder,
      order: () => builder,
      limit: (n) => { limited = n; return builder; },
      is: (column, value) => { rows = rows.filter((row) => (row[column] ?? null) === value); return builder; },
      gte: (column, value) => { rows = rows.filter((row) => row[column] >= value); return builder; },
      then: (resolve) => resolve(db.error
        ? { data: null, error: db.error, count: null }
        : { data: limited ? rows.slice(0, limited) : rows, error: null, count: rows.length }),
    };
    return builder;
  };
  const channel = {
    on: (_type, _filter, callback) => { db.changed.push(callback); return channel; },
    subscribe: () => channel,
  };
  return {
    supabase: {
      from: () => query(),
      channel: () => channel,
      removeChannel: () => { db.changed = []; },
      functions: { invoke: async () => ({ data: null, error: null }) },
    },
  };
});
vi.mock("./usePendingSignupsCount", () => ({ usePendingSignupsCount: () => ({ count: 0, loading: false }) }));
vi.mock("../../hooks/useNextOpenDayBrief", () => ({ useNextOpenDayBrief: () => ({ loading: true }) }));
vi.mock("../../components/views/today/ClosingChecklist.jsx", () => ({ ClosingChecklist: () => null }));
vi.mock("../../components/views/inbox/hooks/useInboxMessageSearch.js", () => ({
  useInboxMessageSearch: () => ({ messageMatchIds: new Set(), searching: false }),
}));

import { PrimaryNavigation } from "../../components/layout/MobileNavStrip.jsx";
import { TodayEmptyState } from "../../components/views/today/TodayEmptyState.jsx";
import { WhatsAppInboxCard } from "../../components/dashboard/WhatsAppInboxCard.jsx";
import { useInboxListState } from "../../components/views/inbox/workspace/useInboxListState";
import { useAwaitingReply } from "./useAwaitingReply";

const chat = (id, age, extra = {}) => ({
  id, channel: "whatsapp", closed_at: null, unread_count: 0,
  last_inbound_at: ago(age), last_message_direction: "inbound", ...extra,
});
const SEED = [
  chat("unread", 60_000, { unread_count: 2 }),
  chat("read", 3 * DAY),
  chat("replied", 2 * DAY, { last_outbound_at: ago(DAY), last_message_direction: "outbound" }),
  chat("day-13", 13 * DAY),
  chat("day-15", 15 * DAY, { unread_count: 4 }),
];

beforeEach(() => {
  vi.useFakeTimers({ now: NOW, toFake: ["Date", "setInterval", "clearInterval"] });
  Object.assign(db, { rows: SEED, error: null, changed: [] });
});
afterEach(() => vi.useRealTimers());

function InboxCount() {
  const { filterCounts, filteredConversations, activeConversations } = useInboxListState({
    conversations: SEED, isAppThreadId: () => false,
  });
  return (
    <p data-testid="inbox" data-open={activeConversations.length}>
      {filterCounts.awaiting}:{filteredConversations.map((c) => c.id).join(",")}
    </p>
  );
}

it("shows the same number in the navigation, Today, the Bookings panel and the Inbox", async () => {
  render(
    <MemoryRouter initialEntries={["/inbox?filter=awaiting"]}>
      <PrimaryNavigation />
      <TodayEmptyState dateStr="2026-12-21" isToday isDayOpen isOnline />
      <WhatsAppInboxCard />
      <InboxCount />
    </MemoryRouter>,
  );

  const badge = await screen.findByRole("link", { name: "Inbox — 3 awaiting reply" });
  expect(badge).toHaveTextContent("Inbox 3");
  expect(screen.getByRole("link", { name: "3 conversations awaiting reply" })).toBeInTheDocument();
  const panel = screen.getByRole("region", { name: "WhatsApp inbox, 3 awaiting reply" });
  expect(within(panel).getByText("3")).toBeInTheDocument();
  expect(panel).not.toHaveTextContent(/oldest/i);
  expect(screen.getByTestId("inbox")).toHaveTextContent("3:unread,read,day-13");
  // The 15-day-old chat is not counted, and is still there to find under Open.
  expect(screen.getByTestId("inbox")).toHaveAttribute("data-open", "5");
});

it("drops a chat when it passes 14 days, with no message to announce it", async () => {
  const { result, unmount } = renderHook(useAwaitingReply);
  await act(async () => {});
  expect(result.current.count).toBe(3);
  act(() => { vi.advanceTimersByTime(DAY + 60_000); });
  expect(result.current.ids.has("day-13")).toBe(false);
  expect(result.current.count).toBe(2);
  unmount();
});

it("keeps the last count and says so when a refresh fails", async () => {
  const { result, unmount } = renderHook(useAwaitingReply);
  await act(async () => {});
  expect(result.current).toMatchObject({ count: 3, loading: false, error: null });
  db.error = { message: "offline" };
  await act(async () => { db.changed[0](); });
  expect(result.current).toMatchObject({ count: 3, error: "Couldn’t check the inbox." });
  unmount();
});
