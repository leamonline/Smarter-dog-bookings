// Smoke-level tests for InboxView. The view destructures ~28 values
// from useWhatsAppInbox and switches between 6 list modes; locking
// these entry-point states now means the planned mode-extraction
// (register item #10) can be validated as a no-op rather than a
// rewrite.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { act, render, screen, fireEvent, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { ToastProvider } from "../../../contexts/ToastContext.jsx";

function setInboxState(value) {
  globalThis.__useWhatsAppInboxMock = value;
}

function setMessageSearch(value) {
  globalThis.__useInboxMessageSearchMock = value;
}

function setCustomerContext(value) {
  globalThis.__useCustomerContextMock = value;
}

// The diary defaults to today, so pin the day settings to whatever "today"
// resolves to in this run rather than a fixed calendar date.
function todayStr() {
  const now = new Date();
  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");
}

vi.mock("../../../supabase/hooks/useWhatsAppInbox", () => ({
  useWhatsAppInbox: () => globalThis.__useWhatsAppInboxMock,
}));

vi.mock("../../../contexts/SalonContext", () => ({
  useSalon: () => ({
    daySettings: { [todayStr()]: { isOpen: true, extraSlots: [], overrides: {} } },
    bookingsByDate: {},
  }),
}));

vi.mock("../../../supabase/hooks/useSalonConfig", () => ({
  useSalonConfig: () => ({ config: { dailyDogCap: 14 }, loading: false, error: null }),
}));

vi.mock("./hooks/useCustomerContext.js", () => ({
  useCustomerContext: () =>
    globalThis.__useCustomerContextMock ?? {
      customer: null,
      loading: false,
      error: null,
    },
}));

vi.mock("./hooks/useInboxMessageSearch.js", () => ({
  useInboxMessageSearch: () =>
    globalThis.__useInboxMessageSearchMock ?? {
      messageMatchIds: new Set(),
      searching: false,
    },
}));

// Pass-through: records the props ThreadPane gets, renders the real one.
const threadPaneSpy = vi.hoisted(() => ({ props: [] }));
vi.mock("./workspace/ThreadPane.jsx", async (importOriginal) => {
  const actual = await importOriginal();
  const Real = actual.ThreadPane;
  return {
    ...actual,
    ThreadPane: (props) => {
      threadPaneSpy.props.push(props);
      return <Real {...props} />;
    },
  };
});

const { InboxView } = await import("./InboxView.jsx");

function baseState(overrides = {}) {
  return {
    conversations: [],
    loadingList: false,
    listError: null,
    selectedId: null,
    selectedConversation: null,
    messages: [],
    draft: null,
    bookingActions: [],
    attachedActions: [],
    loadingDetail: false,
    detailError: null,
    selectConversation: vi.fn(),
    approveDraft: vi.fn(),
    rejectDraft: vi.fn(),
    sendManualReply: vi.fn(),
    applyBookingAction: vi.fn(),
    rejectBookingAction: vi.fn(),
    setAIMode: vi.fn(),
    resolveConversation: vi.fn(),
    reopenConversation: vi.fn(),
    bulkResolveConversations: vi.fn((ids) => Promise.resolve({ ok: true, ids })),
    bulkReopenConversations: vi.fn(() => Promise.resolve({ ok: true })),
    updateConversationNotes: vi.fn(),
    sendTemplate: vi.fn(),
    sendOutboundTemplate: vi.fn(),
    sendOutboundSMS: vi.fn(),
    generateReplyForConversation: vi.fn(),
    dogNames: [],
    dogNamesById: {},
    actionInFlight: false,
    refreshList: vi.fn(),
    ...overrides,
  };
}

function renderInbox(state = baseState()) {
  setInboxState(state);
  return render(
    <MemoryRouter>
      <ToastProvider>
        <InboxView />
      </ToastProvider>
    </MemoryRouter>,
  );
}

vi.mock("../../../engine/utils", () => ({
  getDefaultOpenForDate: () => true,
  isDateOpen: () => true,
}));

describe("InboxView", () => {
  beforeEach(() => {
    setInboxState(baseState());
    setMessageSearch({ messageMatchIds: new Set(), searching: false });
    setCustomerContext(undefined);
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders the Inbox header on first paint", () => {
    renderInbox();
    expect(screen.getByRole("heading", { name: "Inbox" })).toBeInTheDocument();
  });

  describe("mark complete advances to the next open conversation", () => {
    const conversation = (id, overrides = {}) => ({
      id,
      phone_e164: "+447700900123",
      humans: { name: `Customer ${id}` },
      closed_at: null,
      ...overrides,
    });

    it.each([
      ["next row", [conversation("a"), conversation("b"), conversation("c")], "a", "b"],
      ["wraps at the end", [conversation("a"), conversation("b")], "b", "a"],
      ["last open row", [conversation("a")], "a", null],
    ])("opens the %s after a successful close", async (_, conversations, selectedId, expectedId) => {
      const state = baseState({
        conversations,
        selectedId,
        selectedConversation: conversations.find((item) => item.id === selectedId),
        resolveConversation: vi.fn().mockResolvedValue({ ok: true }),
      });
      const view = renderInbox(state);
      state.selectConversation.mockImplementation((id) => {
        state.selectedId = id;
        state.selectedConversation = conversations.find((item) => item.id === id) ?? null;
        setInboxState({ ...state });
        view.rerender(<MemoryRouter><ToastProvider><InboxView /></ToastProvider></MemoryRouter>);
      });

      fireEvent.click(screen.getByRole("button", { name: "Mark conversation complete" }));

      await waitFor(() => expect(state.selectConversation).toHaveBeenCalledWith(expectedId));
      const props = threadPaneSpy.props.at(-1);
      expect(props.selectedId).toBe(expectedId);
      expect(props.conversation?.id ?? null).toBe(expectedId);
      fireEvent.click(screen.getByRole("button", { name: "Undo" }));
      expect(state.reopenConversation).toHaveBeenCalledWith(selectedId);
    });

    it("keeps the current conversation selected when closing fails", async () => {
      const selected = conversation("a");
      const state = baseState({
        conversations: [selected, conversation("b")],
        selectedId: selected.id,
        selectedConversation: selected,
        resolveConversation: vi.fn().mockResolvedValue({ ok: false, reason: "Please try again" }),
      });
      renderInbox(state);
      fireEvent.click(screen.getByRole("button", { name: "Mark conversation complete" }));
      await screen.findByText("Could not close: Please try again");
      expect(state.selectConversation).not.toHaveBeenCalled();
    });

    it("respects the active filter", async () => {
      const selected = conversation("a", { unread_count: 1 });
      const state = baseState({
        conversations: [selected, conversation("b"), conversation("c", { unread_count: 1 })],
        selectedId: selected.id,
        selectedConversation: selected,
        resolveConversation: vi.fn().mockResolvedValue({ ok: true }),
      });
      renderInbox(state);
      fireEvent.click(screen.getByRole("button", { name: /^Unread:/ }));
      fireEvent.click(screen.getByRole("button", { name: "Mark conversation complete" }));
      await waitFor(() => expect(state.selectConversation).toHaveBeenCalledWith("c"));
    });

    it("skips closed search results and conversations outside the search", async () => {
      const selected = conversation("a", { humans: { name: "Match A" } });
      const state = baseState({
        conversations: [selected,
          conversation("b", { humans: { name: "Match B" }, closed_at: "2026-11-12T09:00:00Z" }),
          conversation("c"), conversation("d", { humans: { name: "Match D" } })],
        selectedId: selected.id,
        selectedConversation: selected,
        resolveConversation: vi.fn().mockResolvedValue({ ok: true }),
      });
      renderInbox(state);
      fireEvent.change(screen.getByRole("searchbox", { name: "Search all messages" }), {
        target: { value: "Match" },
      });
      fireEvent.click(screen.getByRole("button", { name: "Mark conversation complete" }));
      await waitFor(() => expect(state.selectConversation).toHaveBeenCalledWith("d"));
    });

    it("opens a newly visible conversation if search changes during the save", async () => {
      let finishClose;
      const selected = conversation("a", { humans: { name: "Only match" } });
      const state = baseState({
        conversations: [selected, conversation("b")],
        selectedId: selected.id,
        selectedConversation: selected,
        resolveConversation: vi.fn(() => new Promise((resolve) => { finishClose = resolve; })),
      });
      renderInbox(state);
      fireEvent.change(screen.getByRole("searchbox", { name: "Search all messages" }), {
        target: { value: "Only match" },
      });
      fireEvent.click(screen.getByRole("button", { name: "Mark conversation complete" }));
      fireEvent.click(screen.getByRole("button", { name: "Clear search" }));
      await act(async () => { finishClose({ ok: true }); });
      expect(state.selectConversation).toHaveBeenCalledWith("b");
    });

    it.each(["different customer", "next customer closed"])("uses current state when saving finishes: %s", async (scenario) => {
      let finishClose;
      const selected = conversation("a");
      const state = baseState({
        conversations: [selected, conversation("b"), conversation("c")],
        selectedId: selected.id,
        selectedConversation: selected,
        resolveConversation: vi.fn(() => new Promise((resolve) => { finishClose = resolve; })),
      });
      const view = renderInbox(state);
      fireEvent.click(screen.getByRole("button", { name: "Mark conversation complete" }));
      const changed = scenario === "different customer"
        ? { selectedId: "c", selectedConversation: state.conversations[2] }
        : { conversations: [selected, conversation("b", { closed_at: "2026-11-13T09:00:00Z" }), conversation("c")] };
      setInboxState({ ...state, ...changed });
      view.rerender(<MemoryRouter><ToastProvider><InboxView /></ToastProvider></MemoryRouter>);
      await act(async () => { finishClose({ ok: true }); });
      if (scenario === "different customer") expect(state.selectConversation).not.toHaveBeenCalled();
      else expect(state.selectConversation).toHaveBeenCalledWith("c");
    });

    it("steps a phone back to the list once, not out of the inbox", async () => {
      // Clearing the selection is announced twice: by the completion handler,
      // then by the effect that mirrors the hook's selectedId. Each used to pop
      // history, and the second pop landed on whatever came before /inbox.
      const originalMatchMedia = Object.getOwnPropertyDescriptor(window, "matchMedia");
      Object.defineProperty(window, "matchMedia", {
        configurable: true,
        value: () => ({ matches: true, addEventListener() {}, removeEventListener() {} }),
      });
      try {
        vi.spyOn(window.history, "pushState").mockImplementation(() => {});
        const historyBack = vi.spyOn(window.history, "back").mockImplementation(() => {});
        const selected = conversation("a");
        const state = baseState({
          conversations: [selected],
          selectedId: selected.id,
          selectedConversation: selected,
          resolveConversation: vi.fn().mockResolvedValue({ ok: true }),
        });
        const view = renderInbox(state);
        state.selectConversation.mockImplementation((id) => {
          setInboxState({ ...state, selectedId: id, selectedConversation: null });
          view.rerender(<MemoryRouter><ToastProvider><InboxView /></ToastProvider></MemoryRouter>);
        });

        fireEvent.click(screen.getByRole("button", { name: "Mark conversation complete" }));

        await waitFor(() => expect(state.selectConversation).toHaveBeenCalledWith(null));
        expect(threadPaneSpy.props.at(-1).selectedId).toBeNull();
        expect(historyBack).toHaveBeenCalledTimes(1);
      } finally {
        if (originalMatchMedia) Object.defineProperty(window, "matchMedia", originalMatchMedia);
        else delete window.matchMedia;
      }
    });
  });

  it("composes the Inbox through the three workspace regions", () => {
    renderInbox();

    expect(screen.getByRole("region", { name: "Conversations" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Message thread" })).toBeInTheDocument();
    expect(
      screen.getByRole("region", { name: "Booking and customer context" }),
    ).toBeInTheDocument();
  });

  it("renders a visible conversation as a list item through the route entry", () => {
    renderInbox(baseState({
      conversations: [{
        id: "conv-1",
        phone_e164: "+447700900111",
        humans: { name: "Sarah", surname: "Jones" },
        unread_count: 1,
      }],
    }));

    const list = screen.getByRole("list", { name: "Conversations" });
    expect(within(list).getByRole("listitem")).toContainElement(
      within(list).getByRole("button", { name: /Sarah Jones/ }),
    );
  });

  it("shows the empty-state copy when there are zero conversations", () => {
    renderInbox(baseState({ conversations: [] }));
    expect(
      screen.getByText("No WhatsApp conversations yet"),
    ).toBeInTheDocument();
  });

  it("renders the error banner when listError is set", () => {
    renderInbox(
      baseState({ listError: new Error("network down") }),
    );
    expect(
      screen.getByText("We can't load your messages right now"),
    ).toBeInTheDocument();
  });

  it("renders the filter chip row", () => {
    renderInbox();
    const filterRow = screen.getByLabelText("Filter conversations");
    expect(filterRow).toBeInTheDocument();
    // Spot-check one chip rather than all of them so the test doesn't
    // churn if copy changes.
    expect(
      screen.getByRole("button", { name: /^Unread\b/ }),
    ).toBeInTheDocument();
  });

  it("no longer offers a Snoozed filter chip", () => {
    renderInbox();
    expect(
      screen.queryByRole("button", { name: /^Snoozed\b/ }),
    ).not.toBeInTheDocument();
  });

  it("shows all active conversations as an explicit chip", () => {
    renderInbox(
      baseState({
        conversations: [
          { id: "conv-1", phone_e164: "+447700900111", unread_count: 0 },
          { id: "conv-2", phone_e164: "+447700900222", unread_count: 0 },
        ],
      }),
    );

    expect(
      screen.getByRole("button", { name: "All: 2. Filter is on." }),
    ).toBeInTheDocument();
  });

  it("zero-count inactive filter chips stay enabled so staff can always change filters", () => {
    renderInbox();
    const drafts = screen.getByRole("button", {
      name: "Drafts: 0. No conversations match.",
    });
    expect(drafts).toBeEnabled();
    fireEvent.click(drafts);
    // Empty-state copy stays put because no conversations match
    // either filter; the chip click should not crash.
    expect(
      screen.getByText("No WhatsApp conversations yet"),
    ).toBeInTheDocument();
  });

  it("counts unread conversations rather than total unread messages", () => {
    renderInbox(
      baseState({
        conversations: [
          { id: "conv-1", phone_e164: "+447700900111", unread_count: 4 },
          { id: "conv-2", phone_e164: "+447700900222", unread_count: 0 },
        ],
      }),
    );

    expect(
      screen.getByRole("button", { name: "Unread: 1. Click to filter." }),
    ).toBeInTheDocument();
  });

  it("filters conversations awaiting a staff reply", () => {
    renderInbox(
      baseState({
        conversations: [
          {
            id: "conv-awaiting",
            phone_e164: "+447700900111",
            humans: { name: "Sarah", surname: "Jones" },
            last_customer_text: "Can I book Bella in?",
            last_inbound_at: "2026-06-12T09:00:00Z",
            last_outbound_at: "2026-06-12T08:00:00Z",
            unread_count: 0,
          },
          {
            id: "conv-replied",
            phone_e164: "+447700900222",
            humans: { name: "Mina", surname: "Patel" },
            last_customer_text: "Thanks",
            last_inbound_at: "2026-06-12T07:00:00Z",
            last_outbound_at: "2026-06-12T08:00:00Z",
            unread_count: 0,
          },
        ],
      }),
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Awaiting reply: 1. Click to filter." }),
    );

    expect(screen.getByText("Sarah Jones")).toBeInTheDocument();
    expect(screen.queryByText("Mina Patel")).not.toBeInTheDocument();
  });

  it("filters conversations with failed sends", () => {
    renderInbox(
      baseState({
        conversations: [
          {
            id: "conv-failed",
            phone_e164: "+447700900111",
            humans: { name: "Failed", surname: "Send" },
            last_customer_text: "Hello?",
            has_failed_message: true,
            latest_failed_message: { error_message: "Meta rejected it" },
            unread_count: 0,
          },
          {
            id: "conv-ok",
            phone_e164: "+447700900222",
            humans: { name: "Okay", surname: "Send" },
            last_customer_text: "All good",
            has_failed_message: false,
            unread_count: 0,
          },
        ],
      }),
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Failed sends: 1. Click to filter." }),
    );

    expect(screen.getByText("Failed Send")).toBeInTheDocument();
    expect(screen.queryByText("Okay Send")).not.toBeInTheDocument();
  });

  it("no longer offers the Closing soon / Bookings / Needs review / Suggested close chips", () => {
    renderInbox();
    for (const label of ["Closing soon", "Bookings", "Needs review", "Suggested close"]) {
      expect(
        screen.queryByRole("button", { name: new RegExp(`^${label}\\b`) }),
      ).not.toBeInTheDocument();
    }
    // The chips that remain are still present.
    expect(screen.getByRole("button", { name: /^All\b/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Awaiting reply\b/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Failed sends\b/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Unread\b/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Drafts\b/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Done\b/ })).toBeInTheDocument();
  });

  it("filters the list by customer name as you type in the search box", () => {
    renderInbox(
      baseState({
        conversations: [
          {
            id: "conv-1",
            phone_e164: "+447700900111",
            humans: { name: "Sarah", surname: "Jones" },
            last_customer_text: "Can I book Bella in?",
            unread_count: 0,
          },
          {
            id: "conv-2",
            phone_e164: "+447700900222",
            humans: { name: "Mina", surname: "Patel" },
            last_customer_text: "Thanks",
            unread_count: 0,
          },
        ],
      }),
    );

    fireEvent.change(screen.getByLabelText("Search all messages"), {
      target: { value: "sarah" },
    });

    expect(screen.getByText("Sarah Jones")).toBeInTheDocument();
    expect(screen.queryByText("Mina Patel")).not.toBeInTheDocument();
  });

  it("surfaces conversations whose message history matches, even when the preview doesn't", () => {
    // The server-side message search returns conv-2's id; its name and
    // last-message preview don't contain the query, so this proves the
    // search reaches the full message history, not just the preview.
    setMessageSearch({ messageMatchIds: new Set(["conv-2"]), searching: false });

    renderInbox(
      baseState({
        conversations: [
          {
            id: "conv-1",
            phone_e164: "+447700900111",
            humans: { name: "Sarah", surname: "Jones" },
            last_customer_text: "Can I book Bella in?",
            unread_count: 0,
          },
          {
            id: "conv-2",
            phone_e164: "+447700900222",
            humans: { name: "Mina", surname: "Patel" },
            last_customer_text: "Thanks",
            unread_count: 0,
          },
        ],
      }),
    );

    fireEvent.change(screen.getByLabelText("Search all messages"), {
      target: { value: "matting" },
    });

    expect(screen.getByText("Mina Patel")).toBeInTheDocument();
    expect(screen.queryByText("Sarah Jones")).not.toBeInTheDocument();
  });

  it("bulk-closes the ticked conversations in a single call and reveals the action bar", async () => {
    const bulkResolveConversations = vi.fn((ids) =>
      Promise.resolve({ ok: true, ids }),
    );
    renderInbox(
      baseState({
        bulkResolveConversations,
        conversations: [
          { id: "conv-1", phone_e164: "+447700900111", humans: { name: "Sarah", surname: "Jones" }, unread_count: 0 },
          { id: "conv-2", phone_e164: "+447700900222", humans: { name: "Mina", surname: "Patel" }, unread_count: 0 },
        ],
      }),
    );

    // No action bar until something is ticked.
    expect(screen.queryByRole("region", { name: "Bulk actions" })).toBeNull();

    fireEvent.click(screen.getByLabelText("Select conversation with Sarah Jones"));
    fireEvent.click(screen.getByLabelText("Select conversation with Mina Patel"));

    const bar = screen.getByRole("region", { name: "Bulk actions" });
    expect(bar).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: "Close 2 conversations" }),
    );

    await waitFor(() =>
      expect(bulkResolveConversations).toHaveBeenCalledWith(["conv-1", "conv-2"]),
    );
  });

  it("clears the selection when the filter changes so hidden rows can't be closed", () => {
    renderInbox(
      baseState({
        conversations: [
          { id: "conv-1", phone_e164: "+447700900111", humans: { name: "Sarah", surname: "Jones" }, unread_count: 0 },
        ],
      }),
    );

    fireEvent.click(screen.getByLabelText("Select conversation with Sarah Jones"));
    expect(screen.getByRole("region", { name: "Bulk actions" })).toBeInTheDocument();

    // Switching filters wipes the selection.
    fireEvent.click(screen.getByRole("button", { name: /^Unread\b/ }));
    expect(screen.queryByRole("region", { name: "Bulk actions" })).toBeNull();
  });

  it("scrolls the thread to the latest item after messages render", async () => {
    // Opening a conversation scrolls the thread container to the bottom
    // (container.scrollTop = scrollHeight). Spy on the prototype so we can
    // assert the assignment regardless of jsdom's zero layout sizes.
    const origScrollHeight = Object.getOwnPropertyDescriptor(
      window.HTMLElement.prototype,
      "scrollHeight",
    );
    const origScrollTop = Object.getOwnPropertyDescriptor(
      window.HTMLElement.prototype,
      "scrollTop",
    );
    const scrollTopSpy = vi.fn();
    Object.defineProperty(window.HTMLElement.prototype, "scrollHeight", {
      configurable: true,
      get() {
        return 500;
      },
    });
    Object.defineProperty(window.HTMLElement.prototype, "scrollTop", {
      configurable: true,
      get() {
        return 0;
      },
      set(value) {
        scrollTopSpy(value);
      },
    });

    try {
      renderInbox(
        baseState({
          selectedId: "conv-1",
          selectedConversation: {
            id: "conv-1",
            phone_e164: "+447700900123",
            last_inbound_at: "2026-06-12T09:00:00Z",
          },
          messages: [
            {
              id: "m-1",
              direction: "inbound",
              content: "Older message",
              sent_at: "2026-06-12T09:00:00Z",
              status: "received",
              channel: "whatsapp",
            },
            {
              id: "m-2",
              direction: "inbound",
              content: "Newest message",
              sent_at: "2026-06-12T09:05:00Z",
              status: "received",
              channel: "whatsapp",
            },
          ],
        }),
      );

      await waitFor(() => expect(scrollTopSpy).toHaveBeenCalledWith(500));
    } finally {
      if (origScrollHeight) {
        Object.defineProperty(window.HTMLElement.prototype, "scrollHeight", origScrollHeight);
      } else {
        delete window.HTMLElement.prototype.scrollHeight;
      }
      if (origScrollTop) {
        Object.defineProperty(window.HTMLElement.prototype, "scrollTop", origScrollTop);
      } else {
        delete window.HTMLElement.prototype.scrollTop;
      }
    }
  });

  it("keeps a separate controlled reply draft for each conversation", async () => {
    const conversation = (id, name) => ({
      id,
      human_id: `human-${id}`,
      phone_e164: "+447700900123",
      last_inbound_at: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
      humans: { name },
    });
    const first = conversation("conv-1", "Sarah");
    const second = conversation("conv-2", "Mina");
    const view = renderInbox(baseState({
      conversations: [first, second],
      selectedId: first.id,
      selectedConversation: first,
    }));

    fireEvent.change(screen.getByLabelText("Write a reply"), {
      target: { value: "Draft for Sarah" },
    });

    setInboxState(baseState({
      conversations: [first, second],
      selectedId: second.id,
      selectedConversation: second,
    }));
    view.rerender(
      <MemoryRouter>
        <ToastProvider>
          <InboxView />
        </ToastProvider>
      </MemoryRouter>,
    );
    await waitFor(() => expect(screen.getByLabelText("Write a reply")).toHaveValue(""));
    fireEvent.change(screen.getByLabelText("Write a reply"), {
      target: { value: "Draft for Mina" },
    });

    setInboxState(baseState({
      conversations: [first, second],
      selectedId: first.id,
      selectedConversation: first,
    }));
    view.rerender(
      <MemoryRouter>
        <ToastProvider>
          <InboxView />
        </ToastProvider>
      </MemoryRouter>,
    );

    await waitFor(() =>
      expect(screen.getByLabelText("Write a reply")).toHaveValue("Draft for Sarah"),
    );
  });

  describe("Booking context and slot insertion", () => {
    function bookingConversation(id, name, dogId, dogName) {
      return {
        id,
        human_id: `human-${id}`,
        phone_e164: "+447700900111",
        channel: "whatsapp",
        closed_at: null,
        unread_count: 0,
        humans: {
          name,
          surname: "Jones",
          dogs: [{ id: dogId, name: dogName, size: "small", breed: "Cockapoo" }],
        },
        last_customer_text: `Can I book ${dogName} in?`,
        last_inbound_at: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
        agent_state: { service: "full-groom", dogName, preferredDay: "Monday" },
      };
    }

    const first = bookingConversation("conv-1", "Sarah", "dog-1", "Bella");
    const second = bookingConversation("conv-2", "Mina", "dog-2", "Milo");

    function contextRegion() {
      return screen.getByRole("region", { name: "Booking and customer context" });
    }

    function openBookingSection() {
      fireEvent.click(within(contextRegion()).getByRole("button", { name: /^Booking/ }));
    }

    // Staff now choose the action and the dog explicitly — the message
    // classifier no longer decides for them. See
    // docs/booking-pane-actions-spec.md.
    function startOfferFlow() {
      fireEvent.click(
        within(contextRegion()).getByRole("button", { name: /Suggest appointment times/ }),
      );
    }

    function chooseDog(name) {
      fireEvent.click(
        within(contextRegion()).getByRole("checkbox", { name: new RegExp(name) }),
      );
    }

    function chooseSlot(slot) {
      fireEvent.click(within(contextRegion()).getByRole("button", { name: new RegExp(slot) }));
    }

    function addToReply() {
      fireEvent.click(
        within(contextRegion()).getByRole("button", { name: /to reply/i }),
      );
    }

    function showConversation(view, conversation) {
      setInboxState(baseState({
        conversations: [first, second],
        selectedId: conversation.id,
        selectedConversation: conversation,
      }));
      view.rerender(
        <MemoryRouter>
          <ToastProvider>
            <InboxView />
          </ToastProvider>
        </MemoryRouter>,
      );
    }

    it("appends the chosen slots to the reply, focuses the composer and closes the overlay", async () => {
      renderInbox(baseState({
        conversations: [first, second],
        selectedId: first.id,
        selectedConversation: first,
      }));

      openBookingSection();
      startOfferFlow();
      // Sarah has one dog — it's pre-selected, no checkbox tap required.
      expect(within(contextRegion()).getByRole("checkbox", { name: /Bella/ })).toBeChecked();
      chooseSlot("08:30");
      chooseSlot("09:00");

      // The overlay is open while staff pick times.
      expect(
        screen.getByRole("button", { name: "Dismiss booking and customer context" }),
      ).toBeInTheDocument();

      addToReply();

      const composer = screen.getByLabelText("Write a reply");
      expect(composer.value).toContain("Bella");
      expect(composer.value).toContain("at 08:30");
      expect(composer.value).toContain("at 09:00");
      await waitFor(() => expect(composer).toHaveFocus());
      expect(
        screen.queryByRole("button", { name: "Dismiss booking and customer context" }),
      ).not.toBeInTheDocument();
    });

    it("never overwrites reply text staff have already written", () => {
      renderInbox(baseState({
        conversations: [first, second],
        selectedId: first.id,
        selectedConversation: first,
      }));

      fireEvent.change(screen.getByLabelText("Write a reply"), {
        target: { value: "Hiya Sarah, lovely to hear from you!" },
      });

      openBookingSection();
      startOfferFlow();
      chooseSlot("08:30");
      addToReply();

      const value = screen.getByLabelText("Write a reply").value;
      expect(value.startsWith("Hiya Sarah, lovely to hear from you!\n\n")).toBe(true);
      expect(value).toContain("at 08:30");
    });

    it("keeps each conversation's slot choices and inserted reply to itself", async () => {
      const view = renderInbox(baseState({
        conversations: [first, second],
        selectedId: first.id,
        selectedConversation: first,
      }));

      openBookingSection();
      startOfferFlow();
      chooseSlot("08:30");
      chooseSlot("09:00");
      addToReply();
      const sarahReply = screen.getByLabelText("Write a reply").value;
      expect(sarahReply).toContain("Bella");

      // Mina starts clean — no draft and a fresh, unchosen booking flow.
      showConversation(view, second);
      await waitFor(() => expect(screen.getByLabelText("Write a reply")).toHaveValue(""));
      openBookingSection();
      expect(
        within(contextRegion()).getByRole("button", { name: /Suggest appointment times/ }),
      ).toBeInTheDocument();

      // Sarah's own reply is intact on return.
      showConversation(view, first);
      await waitFor(() =>
        expect(screen.getByLabelText("Write a reply")).toHaveValue(sarahReply),
      );
    });

    it("surfaces a booking suggestion without opening the Booking section", () => {
      renderInbox(baseState({
        conversations: [first, second],
        selectedId: first.id,
        selectedConversation: first,
      }));

      expect(within(contextRegion()).getByText("Booking suggested")).toBeInTheDocument();
      // Customer stays the open section until staff choose otherwise.
      expect(
        within(contextRegion()).getByRole("button", { name: /^Customer/ }),
      ).toHaveAttribute("aria-expanded", "true");

      fireEvent.click(screen.getByRole("button", { name: "Dismiss suggestion" }));
      expect(screen.queryByText("Booking suggested")).not.toBeInTheDocument();
    });

    // An archived dog (passed away, moved on) must never be offered for a
    // booking, whichever list the picker is reading.
    describe("archived dogs", () => {
      const rolo = { id: "dog-rolo", name: "Rolo", size: "small", breed: "Border Terrier" };
      const household = {
        ...first,
        humans: {
          ...first.humans,
          dogs: [
            { id: "dog-1", name: "Bella", size: "small", breed: "Cockapoo" },
            { ...rolo, archived_at: "2026-08-14T10:00:00Z" },
          ],
        },
      };

      function showHousehold(conversation = household) {
        renderInbox(baseState({
          conversations: [conversation, second],
          selectedId: conversation.id,
          selectedConversation: conversation,
        }));
        openBookingSection();
        startOfferFlow();
      }

      it("leaves them out of the row's list and pre-selects the one active dog", () => {
        showHousehold();

        expect(within(contextRegion()).queryByRole("checkbox", { name: /Rolo/ })).not.toBeInTheDocument();
        expect(within(contextRegion()).getByRole("checkbox", { name: /Bella/ })).toBeChecked();
      });

      it("leaves them out of the customer record's list", () => {
        setCustomerContext({
          human: null,
          dogs: [
            { id: "dog-1", name: "Bella", size: "small", breed: "Cockapoo" },
            { ...rolo, archivedAt: "2026-08-14T10:00:00Z" },
          ],
          loading: false,
          error: null,
        });
        showHousehold();

        expect(within(contextRegion()).queryByRole("checkbox", { name: /Rolo/ })).not.toBeInTheDocument();
        expect(within(contextRegion()).getByRole("checkbox", { name: /Bella/ })).toBeChecked();
      });

      it("offers nothing when every dog is archived, rather than falling back to the row", () => {
        setCustomerContext({
          human: null,
          dogs: [{ ...rolo, archivedAt: "2026-08-14T10:00:00Z" }],
          loading: false,
          error: null,
        });
        // The row's copy lacks the flag, as a stale row would.
        showHousehold({ ...first, humans: { ...first.humans, dogs: [rolo] } });

        expect(within(contextRegion()).queryByRole("checkbox", { name: /Rolo/ })).not.toBeInTheDocument();
      });
    });

    it("still lets staff change the auto-selected dog", () => {
      renderInbox(baseState({
        conversations: [first, second],
        selectedId: first.id,
        selectedConversation: first,
      }));

      openBookingSection();
      startOfferFlow();
      expect(within(contextRegion()).getByRole("checkbox", { name: /Bella/ })).toBeChecked();

      chooseDog("Bella");
      expect(within(contextRegion()).getByRole("checkbox", { name: /Bella/ })).not.toBeChecked();
      // With nothing selected, offering a time has nothing to attach to.
      expect(within(contextRegion()).getByRole("button", { name: /to reply/i })).toBeDisabled();
    });
  });

  describe("after WhatsApp is switched back on", () => {
    const stopped = {
      id: "conv-stopped",
      channel: "whatsapp",
      phone_e164: "+447700900199",
      human_id: null,
      humans: null,
      whatsapp_opted_out_at: "2026-10-03T13:05:00.000000+00:00",
      whatsapp_last_stop_at: "2026-10-03T13:05:00.000000+00:00",
    };

    it("patches the customer records and refreshes the list", () => {
      const refreshList = vi.fn(() => Promise.resolve());
      const onWhatsappReenabled = vi.fn();
      threadPaneSpy.props = [];
      setInboxState(baseState({
        conversations: [stopped],
        selectedId: stopped.id,
        selectedConversation: stopped,
        refreshList,
      }));
      render(
        <MemoryRouter>
          <ToastProvider>
            <InboxView onWhatsappReenabled={onWhatsappReenabled} />
          </ToastProvider>
        </MemoryRouter>,
      );
      // The banner offers the re-enable because the thread pane was handed a handler.
      expect(screen.getByRole("button", { name: "Switch WhatsApp back on…" })).toBeInTheDocument();

      const { onWhatsappReenabled: fromThread } = threadPaneSpy.props.at(-1);
      act(() => fromThread({ humanIds: ["h1", "h2"], conversationIds: [], auditId: "a1" }));
      expect(onWhatsappReenabled).toHaveBeenCalledWith(["h1", "h2"]);
      // A clear that only touched customer records emits no conversation change.
      expect(refreshList).toHaveBeenCalledTimes(1);
    });
  });

  describe("typed reply follows the open thread's channel", () => {
    function thread(overrides) {
      return {
        id: "conv-1",
        channel: "whatsapp",
        human_id: "human-1",
        phone_e164: "+447700900111",
        last_inbound_at: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
        humans: { name: "Ada", surname: "Lovelace" },
        ...overrides,
      };
    }

    function openThread(conversation, overrides = {}) {
      return baseState({
        conversations: [conversation],
        selectedId: conversation.id,
        selectedConversation: conversation,
        messages: [],
        ...overrides,
      });
    }

    it("sends an SMS-thread reply to sms-send with the manual body fields", async () => {
      const sendOutboundSMS = vi.fn().mockResolvedValue({ ok: true });
      const sendManualReply = vi.fn().mockResolvedValue({ ok: true });
      const sendTemplate = vi.fn();
      const conversation = thread({
        id: "conv-sms",
        channel: "sms",
        last_inbound_at: null,
      });
      renderInbox(openThread(conversation, { sendOutboundSMS, sendManualReply, sendTemplate }));

      expect(screen.getByLabelText("Write a reply")).toBeInTheDocument();
      expect(screen.queryByLabelText("Template")).not.toBeInTheDocument();
      expect(screen.queryByText(/24-hour reply window closed/i)).not.toBeInTheDocument();

      fireEvent.change(screen.getByLabelText("Write a reply"), {
        target: { value: "See you at 9" },
      });
      fireEvent.click(screen.getByRole("button", { name: "Send" }));

      await waitFor(() => expect(sendOutboundSMS).toHaveBeenCalledTimes(1));
      expect(sendOutboundSMS).toHaveBeenCalledWith({
        phoneE164: "+447700900111",
        humanId: "human-1",
        text: "See you at 9",
        conversationId: "conv-sms",
      });
      expect(sendManualReply).not.toHaveBeenCalled();
      expect(sendTemplate).not.toHaveBeenCalled();
      await waitFor(() => expect(screen.getByLabelText("Write a reply")).toHaveValue(""));
    });

    it("does not send a second SMS when Enter is pressed twice before the first finishes", async () => {
      let release;
      const sendOutboundSMS = vi.fn(() => new Promise((resolve) => {
        release = () => resolve({ ok: true });
      }));
      const setActionInFlight = vi.fn();
      const conversation = thread({
        id: "conv-sms",
        channel: "sms",
        last_inbound_at: null,
      });
      const view = renderInbox(openThread(conversation, {
        sendOutboundSMS,
        setActionInFlight,
      }));
      setActionInFlight.mockImplementation((inFlight) => {
        const next = openThread(conversation, {
          sendOutboundSMS,
          setActionInFlight,
          actionInFlight: inFlight,
        });
        setInboxState(next);
        view.rerender(
          <MemoryRouter>
            <ToastProvider>
              <InboxView />
            </ToastProvider>
          </MemoryRouter>,
        );
      });

      fireEvent.change(screen.getByLabelText("Write a reply"), {
        target: { value: "See you at 9" },
      });
      const box = screen.getByLabelText("Write a reply");
      fireEvent.keyDown(box, { key: "Enter" });
      fireEvent.keyDown(box, { key: "Enter" });

      expect(sendOutboundSMS).toHaveBeenCalledTimes(1);
      await waitFor(() => expect(screen.getByRole("button", { name: "Send" })).toBeDisabled());
      expect(screen.getByLabelText("Write a reply")).toHaveValue("See you at 9");

      await act(async () => {
        release();
      });
      await waitFor(() => expect(screen.getByLabelText("Write a reply")).toHaveValue(""));
      expect(sendOutboundSMS).toHaveBeenCalledTimes(1);
    });

    it("refuses a WhatsApp template send while an SMS thread is open", async () => {
      const sendTemplate = vi.fn();
      const conversation = thread({
        id: "conv-sms",
        channel: "sms",
        last_inbound_at: null,
      });
      threadPaneSpy.props = [];
      renderInbox(openThread(conversation, { sendTemplate }));

      const onSendTemplate = threadPaneSpy.props.at(-1).onSendTemplate;
      await act(async () => {
        await onSendTemplate({ name: "booking_confirmed_v1", language: "en" }, {});
      });
      expect(sendTemplate).not.toHaveBeenCalled();
    });

    it.each([
      ["WhatsApp", { channel: "whatsapp" }],
      ["email", { channel: "email" }],
      ["unset channel", { channel: null }],
    ])("keeps a typed %s reply on the existing sender", async (_label, overrides) => {
      const sendOutboundSMS = vi.fn().mockResolvedValue({ ok: true });
      const sendManualReply = vi.fn().mockResolvedValue({ ok: true });
      const conversation = thread({ id: `conv-${overrides.channel ?? "none"}`, ...overrides });
      renderInbox(openThread(conversation, { sendOutboundSMS, sendManualReply }));

      fireEvent.change(screen.getByLabelText("Write a reply"), {
        target: { value: "Hello" },
      });
      fireEvent.click(screen.getByRole("button", { name: "Send" }));

      await waitFor(() => expect(sendManualReply).toHaveBeenCalledWith({ text: "Hello" }));
      expect(sendOutboundSMS).not.toHaveBeenCalled();
    });
  });
});
