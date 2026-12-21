import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ConversationPane } from "./ConversationPane.jsx";

const conversations = [
  {
    id: "a",
    phone_e164: "+447700900111",
    humans: { name: "Amy", surname: "Adams" },
    last_customer_text: "First",
    last_inbound_at: "2026-08-03T08:00:00Z",
    unread_count: 0,
  },
  {
    id: "b",
    phone_e164: "+447700900222",
    humans: { name: "Bea", surname: "Brown" },
    last_customer_text: "Second",
    last_inbound_at: "2026-08-03T08:05:00Z",
    unread_count: 0,
  },
  {
    id: "c",
    phone_e164: "+447700900333",
    humans: { name: "Cara", surname: "Cole" },
    last_customer_text: "Third",
    last_inbound_at: "2026-08-03T08:10:00Z",
    unread_count: 0,
  },
];

function renderPane(overrides = {}) {
  const onSelectConversation = vi.fn();
  const props = {
    conversations,
    displayedConversations: conversations,
    loadingList: false,
    listError: null,
    refreshList: vi.fn(),
    searchQuery: "",
    onSearchQueryChange: vi.fn(),
    onClearSearch: vi.fn(),
    isSearching: false,
    trimmedQuery: "",
    listFilter: "all",
    filterCounts: {
      all: 3,
      awaiting_reply: 0,
      failed_sends: 0,
      unread: 0,
      drafts: 0,
      done: 0,
    },
    onFilterChange: vi.fn(),
    conversationSummary: "3 active conversations",
    selectedId: null,
    selectedIds: new Set(),
    onSelectConversation,
    onToggleSelect: vi.fn(),
    ...overrides,
  };

  return { ...render(<ConversationPane {...props} />), onSelectConversation, props };
}

describe("ConversationPane", () => {
  it("never claims an empty inbox or search before the answer is in", () => {
    const loading = renderPane({ conversations: [], displayedConversations: [], loadingList: true });
    expect(screen.getByText("Loading messages…")).toBeInTheDocument();
    expect(screen.queryByText("No WhatsApp conversations yet")).not.toBeInTheDocument();
    loading.unmount();

    const searching = renderPane({ displayedConversations: [], isSearching: true, trimmedQuery: "nail", searchingMessages: true });
    expect(screen.getByText(/^Searching all messages for/)).toBeInTheDocument();
    expect(screen.queryByText(/No messages match/)).not.toBeInTheDocument();
    searching.unmount();

    const failed = renderPane({ displayedConversations: [], isSearching: true, trimmedQuery: "nail", searchFailed: true });
    expect(screen.getByText(/Older messages couldn’t be searched/)).toBeInTheDocument();
    failed.unmount();

    renderPane({ displayedConversations: [], isSearching: true, trimmedQuery: "nail" });
    expect(screen.getByText(/No messages match/)).toBeInTheDocument();
  });

  it("moves focus among visible open buttons and activates them with Enter and Space", async () => {
    const user = userEvent.setup();
    const { onSelectConversation } = renderPane({
      displayedConversations: [conversations[0], conversations[2]],
      selectedId: "a",
    });
    const list = screen.getByRole("list", { name: "Conversations" });
    const [first, last] = within(list).getAllByRole("button");

    expect(first).toHaveAttribute("aria-current", "true");
    first.focus();
    await user.keyboard("{ArrowUp}");
    expect(first).toHaveFocus();
    await user.keyboard("{ArrowDown}{ArrowDown}");
    expect(last).toHaveFocus();
    expect(onSelectConversation).not.toHaveBeenCalled();
    await user.keyboard("{Enter}{ArrowUp} ");
    expect(first).toHaveFocus();
    expect(onSelectConversation.mock.calls).toEqual([["c"], ["a"]]);
  });

  it("keeps an externally selected conversation in view without taking focus", () => {
    const { props, rerender } = renderPane();
    const list = screen.getByRole("list", { name: "Conversations" });
    const [first, second] = within(list).getAllByRole("button");
    const scrollIntoView = vi.fn();
    second.scrollIntoView = scrollIntoView;
    first.focus();

    rerender(<ConversationPane {...props} selectedId="b" />);

    expect(second).toHaveAttribute("aria-current", "true");
    expect(scrollIntoView).toHaveBeenCalledWith({ block: "nearest" });
    expect(first).toHaveFocus();
  });

  it("opens the failed message from a failed row instead of the thread", async () => {
    const user = userEvent.setup();
    const failed = { ...conversations[1], has_failed_message: true };
    const onShowFailed = vi.fn();
    const { onSelectConversation } = renderPane({
      displayedConversations: [conversations[0], failed, conversations[2]],
      onShowFailed,
    });
    const list = screen.getByRole("list", { name: "Conversations" });
    const openFailed = within(list).getAllByRole("button")[1];
    expect(screen.queryByRole("checkbox")).toBeNull();
    openFailed.focus();
    await user.keyboard(" ");
    expect(onShowFailed.mock.calls).toEqual([[failed]]);
    expect(onSelectConversation).not.toHaveBeenCalled();
  });
});

it("keeps nonadjacent days in queue order with real timestamps in Needs you", () => {
  const items = conversations.map((row, i) => ({
    ...row, last_message_at: i === 1 ? "2026-08-02T10:00:00Z" : "2026-08-01T10:00:00Z",
  }));
  renderPane({ displayedConversations: items, openMode: "needs" });
  const list = screen.getByRole("list", { name: "Conversations" });
  expect(within(list).getAllByRole("heading").map(el => el.textContent)).toEqual(["In priority order"]);
  expect(within(list).getAllByRole("button").map(el => el.textContent.slice(0, 3)))
    .toEqual(["Amy", "Bea", "Car"]);
  const times = [...list.querySelectorAll("[data-inbox-timestamp]")];
  expect(times.map(el => el.title)).toEqual(items.map(item =>
    new Date(item.last_message_at).toLocaleString("en-GB", {
      timeZone: "Europe/London", dateStyle: "medium", timeStyle: "short",
    })));
});
