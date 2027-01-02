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

vi.mock("../../../supabase/hooks/useStaffReplyHolds", () => ({
  useStaffReplyHolds: () => globalThis.__staffReplyHoldsMock
    ?? { holds: [], loadFailed: false, busy: false, act: vi.fn(), refresh: vi.fn() },
}));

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

// Mark as done lives in the thread header's More actions menu.
function clickMarkAsDone() {
  const trigger = screen.getByRole("button", { name: "More actions" });
  fireEvent.click(trigger);
  // Safari blurs the trigger without focusing the pressed menu button.
  const item = screen.getByRole("menuitem", { name: "Mark as done" });
  if (fireEvent.mouseDown(item)) fireEvent.blur(trigger, { relatedTarget: null });
  fireEvent.mouseUp(item);
  fireEvent.click(screen.getByRole("menuitem", { name: "Mark as done" }));
}

function renderInbox(state = baseState(), entry = "/inbox?filter=all") {
  setInboxState(state);
  return render(
    <MemoryRouter initialEntries={[entry]}>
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

const hoursAgo = (hours) => new Date(Date.now() - hours * 3600000).toISOString();

describe("InboxView", () => {
  beforeEach(() => {
    setInboxState(baseState());
    setMessageSearch({ messageMatchIds: new Set(), searching: false });
    setCustomerContext(undefined);
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("keeps a typed draft and the per-chat SMS override through resizing and bulk selection", () => {
    const wa = { id: "wa", channel: "whatsapp", phone_e164: "+447700900111", human_id: "h",
      last_inbound_at: new Date().toISOString(), humans: { name: "Alex" } };
    const sms = { ...wa, id: "sms", channel: "sms" };
    setCustomerContext({ human: { id: "h", sms: true }, dogs: [], trustedContacts: [] });
    const state = baseState({ conversations: [wa, sms], selectedId: wa.id, selectedConversation: wa });
    renderInbox(state);
    const channel = () => screen.getByRole("combobox", { name: /Reply via/ });
    const draft = "  Check Monday\nthen Tuesday ";
    fireEvent.change(screen.getByLabelText("Write a reply"), { target: { value: draft } });
    const original = screen.getByLabelText("Write a reply");
    fireEvent.change(channel(), { target: { value: "sms" } });
    fireEvent(window, new Event("resize"));
    fireEvent.click(screen.getByRole("button", { name: "Select chats" }));
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(channel()).toHaveValue("sms");
    expect(screen.getByLabelText("Write a reply")).toBe(original);
    expect(screen.getByLabelText("Write a reply")).toHaveValue(draft);
    expect(state.sendOutboundSMS).not.toHaveBeenCalled();
  });

  it("keeps the failed count outside Done and search, and clears both without a write", () => {
    const state = baseState({ conversations: [
      { id: "a", humans: { name: "Alex" }, has_failed_message: true },
      { id: "b", humans: { name: "Blair" }, has_failed_message: true, closed_at: "2026-12-12" },
    ] });
    renderInbox(state, "/inbox?filter=done");
    const shortcut = () => screen.getByRole("button", { name: "Not sent · 1 open chat" });
    expect(shortcut()).toBeVisible();
    expect(screen.getByText("Blair")).toBeVisible();
    expect(screen.getByText("Not sent")).toBeVisible();
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "Blair" } });
    fireEvent.click(shortcut());
    expect(screen.getByRole("searchbox")).toHaveValue("");
    expect(screen.getByText("Alex")).toBeVisible();
    expect(screen.queryByText("Blair")).toBeNull();
    expect(state.selectConversation).not.toHaveBeenCalled();
    expect(state.reopenConversation).not.toHaveBeenCalled();
    expect(state.sendManualReply).not.toHaveBeenCalled();
  });

  it.each([{ listError: new Error("offline") }, { loadingList: true }, {}])(
    "shows no zero or shortcut without known open failures (%o)", (overrides) => {
      renderInbox(baseState(overrides));
      expect(screen.queryByRole("button", { name: /^Not sent/ })).toBeNull();
    },
  );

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

      clickMarkAsDone();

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
      clickMarkAsDone();
      await screen.findByText("Could not close: Please try again");
      expect(state.selectConversation).not.toHaveBeenCalled();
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
      clickMarkAsDone();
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
      clickMarkAsDone();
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
      clickMarkAsDone();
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

        clickMarkAsDone();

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

    // Rows sit in a list under their day heading, inside the Conversations list.
    const list = screen.getByRole("list", { name: "Conversations" });
    const row = within(list).getByRole("button", { name: /Sarah Jones/ });
    expect(row.closest("li")).not.toBeNull();
    expect(row.closest("ul")).toHaveAccessibleName("Earlier");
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

  it("defaults to Open and offers Awaiting reply, Done and Filters", () => {
    renderInbox(baseState(), "/inbox");
    const views = screen.getByRole("group", { name: "Inbox views" });
    expect(within(views).getAllByRole("button").map((b) => b.textContent)).toEqual(["Open 0", "Awaiting reply 0", "Done"]);
    expect(within(views).getByRole("button", { name: /^Open/ })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Filters" })).toBeInTheDocument();
    expect(screen.queryByRole("combobox", { name: "Filter conversations" })).toBeNull();
    expect(screen.queryByRole("button", { name: /Select conversations/ })).toBeNull();
    expect(screen.getByRole("button", { name: "New message" })).toBeInTheDocument();
  });

  it("sends an old Needs you filter link to Inbox", () => {
    renderInbox(baseState(), "/inbox?filter=needs_attention");
    expect(screen.getByRole("button", { name: /^Open/ })).toHaveAttribute("aria-pressed", "true");
  });

  it("shows open chats awaiting a reply, read or not, and restores the filter after searching all messages", () => {
    renderInbox(baseState({
      conversations: [
        { id: "a", humans: { name: "Sarah" }, unread_count: 0, last_inbound_at: hoursAgo(2) },
        { id: "b", humans: { name: "Mina" }, unread_count: 1, last_inbound_at: hoursAgo(15 * 24) },
        { id: "c", humans: { name: "Gemma" }, unread_count: 1, last_inbound_at: hoursAgo(2), closed_at: "2026-06-12T09:00:00Z" },
      ],
    }));
    fireEvent.click(screen.getByRole("button", { name: "Awaiting reply 1" }));
    expect(screen.getByText("1 conversation awaiting reply")).toBeInTheDocument();
    expect(screen.getByText("Sarah")).toBeInTheDocument();
    expect(screen.queryByText("Mina")).toBeNull();
    expect(screen.queryByText("Gemma")).toBeNull();

    fireEvent.change(screen.getByLabelText("Search all messages"), { target: { value: "Gemma" } });
    expect(screen.getByText("Gemma")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Clear search" }));
    expect(screen.queryByText("Gemma")).toBeNull();
    expect(screen.getByRole("button", { name: "Awaiting reply 1" })).toHaveAttribute("aria-pressed", "true");
  });

  it("opens an empty awaiting-reply link and lets staff return to all open chats", () => {
    renderInbox(baseState({
      conversations: [{ id: "a", humans: { name: "Sarah" }, unread_count: 0 }],
    }), "/inbox?filter=awaiting");
    expect(screen.getByRole("button", { name: "Awaiting reply 0" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("conversations awaiting reply")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Show all open conversations" }));
    expect(screen.getByText("Sarah")).toBeInTheDocument();
  });

  it("no longer offers a Snoozed filter chip", () => {
    renderInbox();
    expect(
      screen.queryByRole("button", { name: /^Snoozed\b/ }),
    ).not.toBeInTheDocument();
  });

  it("counts open conversations on the Inbox option", () => {
    renderInbox(
      baseState({
        conversations: [
          { id: "conv-1", phone_e164: "+447700900111", unread_count: 0 },
          { id: "conv-2", phone_e164: "+447700900222", unread_count: 0 },
          { id: "conv-3", phone_e164: "+447700900333", unread_count: 0, closed_at: "2026-06-12T09:00:00Z" },
        ],
      }),
    );

    expect(screen.getByRole("button", { name: "Open 2" })).toBeInTheDocument();
  });

  it("keeps a failed send in Inbox with its Not sent chip", () => {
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

    expect(screen.getByText("Failed Send")).toBeInTheDocument();
    expect(screen.getByText("Okay Send")).toBeInTheDocument();
    expect(screen.getByText("Not sent")).toBeInTheDocument();
  });

  it("no longer offers the Closing soon / Bookings / Needs review / Suggested close chips", () => {
    renderInbox();
    for (const label of ["Closing soon", "Bookings", "Needs review", "Suggested close"]) {
      expect(
        screen.queryByRole("button", { name: new RegExp(`^${label}\\b`) }),
      ).not.toBeInTheDocument();
    }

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
      fireEvent.click(within(contextRegion()).getByRole("button", { name: "Appointment" }));
    }

    // Staff now choose the action and the dog explicitly — the message
    // classifier no longer decides for them. See
    // docs/booking-pane-actions-spec.md.
    function startOfferFlow() {
      fireEvent.click(
        within(contextRegion()).getByRole("button", { name: /Available appointments/ }),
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
        within(contextRegion()).getByRole("button", { name: /Available appointments/ }),
      ).toBeInTheDocument();

      // Sarah's own reply is intact on return.
      showConversation(view, first);
      await waitFor(() =>
        expect(screen.getByLabelText("Write a reply")).toHaveValue(sarahReply),
      );
    });

    it("surfaces an appointment suggestion without switching to the Appointment tab", () => {
      renderInbox(baseState({
        conversations: [first, second],
        selectedId: first.id,
        selectedConversation: first,
      }));

      expect(within(contextRegion()).getByText("The customer may want an appointment.")).toBeInTheDocument();
      // Customer stays the open tab until staff choose otherwise.
      expect(
        within(contextRegion()).getByRole("button", { name: "Customer" }),
      ).toHaveAttribute("aria-pressed", "true");

      fireEvent.click(screen.getByRole("button", { name: "Dismiss appointment suggestion" }));
      expect(screen.queryByText("The customer may want an appointment.")).not.toBeInTheDocument();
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

describe("InboxView select several chats", () => {
  const chats = [
    { id: "conv-1", phone_e164: "+447700900111", unread_count: 0, humans: { name: "Gemma", surname: "Hirst" }, last_message_at: "2026-12-08T18:20:00Z" },
    { id: "conv-2", phone_e164: "+447700900222", unread_count: 0, humans: { name: "Ian", surname: "Bradley" }, last_message_at: "2026-12-08T16:05:00Z" },
    { id: "conv-3", phone_e164: "+447700900333", unread_count: 0, humans: { name: "Hannah", surname: "Cole" }, last_message_at: "2026-12-08T15:00:00Z" },
  ];
  const row = (name) => screen.getByRole("button", { name: new RegExp(name) });

  afterEach(() => {
    vi.useRealTimers();
  });

  function longPress(element) {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    fireEvent.pointerDown(element, { pointerType: "touch" });
    act(() => {
      vi.advanceTimersByTime(500);
    });
    fireEvent.pointerUp(element, { pointerType: "touch" });
    // The click that ends a hold must not toggle the chat straight back off.
    fireEvent.click(element);
    vi.useRealTimers();
  }

  it("enters on a 500ms hold with that chat picked, and hides search and New message", () => {
    const state = baseState({ conversations: chats });
    renderInbox(state);

    longPress(row("Gemma Hirst"));

    expect(screen.getByRole("heading", { level: 1, name: "1 selected" })).toBeInTheDocument();
    expect(screen.getByText("Tap chats to add or remove them.")).toBeInTheDocument();
    expect(row("Gemma Hirst")).toHaveAttribute("aria-pressed", "true");
    expect(row("Ian Bradley")).toHaveAttribute("aria-pressed", "false");
    expect(screen.queryByRole("searchbox", { name: "Search all messages" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "New message" })).not.toBeInTheDocument();
    // Holding does not open the chat.
    expect(state.selectConversation).not.toHaveBeenCalled();
  });

  it("drops a picked chat that is answered while selecting in Awaiting reply", () => {
    const conversations = chats.map((chat) => ({ ...chat, last_inbound_at: hoursAgo(2) }));
    const state = baseState({ conversations });
    const { rerender } = renderInbox(state, "/inbox?filter=awaiting");
    longPress(row("Gemma Hirst"));
    fireEvent.click(row("Ian Bradley"));
    expect(row("Mark 2 as done")).toBeEnabled();

    setInboxState({ ...state, conversations: [chats[0], ...conversations.slice(1)] });
    rerender(
      <MemoryRouter initialEntries={["/inbox?filter=awaiting"]}>
        <ToastProvider>
          <InboxView />
        </ToastProvider>
      </MemoryRouter>,
    );
    expect(screen.queryByText("Gemma Hirst")).toBeNull();
    expect(row("Ian Bradley")).toHaveAttribute("aria-pressed", "true");
    expect(row("Mark 1 as done")).toBeEnabled();
  });

  it("targets only the menu row while another conversation is open", async () => {
    const state = baseState({ conversations: chats, selectedId: chats[1].id, selectedConversation: chats[1] });
    renderInbox(state);
    fireEvent.click(screen.getAllByRole("button", { name: "Chat actions" })[0]);
    fireEvent.click(screen.getByRole("menuitem", { name: "Mark as done" }));
    await waitFor(() => expect(state.bulkResolveConversations).toHaveBeenCalledWith(["conv-1"]));
    expect(state.resolveConversation).not.toHaveBeenCalled();
    expect(state.selectConversation).not.toHaveBeenCalled();
  });

  it("locks mixed search to the picked scope and excludes app-only chats", async () => {
    const state = baseState({ conversations: [chats[0], { ...chats[1], closed_at: "2026-12-12" },
      { ...chats[2], id: "app:3" }] });
    renderInbox(state);
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "7700" } });
    longPress(row("Ian Bradley"));
    expect(row("Gemma Hirst")).toBeDisabled();
    expect(row("Hannah Cole")).toBeDisabled();
    fireEvent.click(row("Reopen 1"));
    await waitFor(() => expect(state.bulkReopenConversations).toHaveBeenCalledWith(["conv-2"]));
    expect(state.bulkResolveConversations).not.toHaveBeenCalled();
  });

  it("does not enter on a short press", () => {
    renderInbox(baseState({ conversations: chats }));
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    fireEvent.pointerDown(row("Gemma Hirst"), { pointerType: "touch" });
    act(() => {
      vi.advanceTimersByTime(300);
    });
    fireEvent.pointerUp(row("Gemma Hirst"), { pointerType: "touch" });
    act(() => {
      vi.advanceTimersByTime(500);
    });
    vi.useRealTimers();
    expect(screen.queryByRole("heading", { level: 1, name: /selected/ })).not.toBeInTheDocument();
  });

  it("toggles chats with a tap and shows them in the thread pane", () => {
    renderInbox(baseState({ conversations: chats }));
    longPress(row("Gemma Hirst"));

    fireEvent.click(row("Ian Bradley"));
    expect(screen.getByRole("heading", { level: 1, name: "2 selected" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "2 chats selected" })).toBeInTheDocument();
    expect(screen.getByText("Gemma Hirst and Ian Bradley")).toBeInTheDocument();
    expect(screen.getByText(/Marking them as done moves them to Done/)).toBeInTheDocument();

    fireEvent.click(row("Gemma Hirst"));
    expect(row("Gemma Hirst")).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByRole("heading", { level: 1, name: "1 selected" })).toBeInTheDocument();
  });

  it("goes back to the list on Cancel or Escape", () => {
    renderInbox(baseState({ conversations: chats }));
    longPress(row("Gemma Hirst"));
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.getByRole("heading", { level: 1, name: "Inbox" })).toBeInTheDocument();
    expect(row("Gemma Hirst")).not.toHaveAttribute("aria-pressed");

    longPress(row("Ian Bradley"));
    fireEvent.keyDown(row("Ian Bradley"), { key: "Escape" });
    expect(screen.getByRole("heading", { level: 1, name: "Inbox" })).toBeInTheDocument();
  });

  it("marks the picked chats as done in one call with the existing bulk close", async () => {
    const state = baseState({ conversations: chats });
    renderInbox(state);
    longPress(row("Gemma Hirst"));
    fireEvent.click(row("Ian Bradley"));

    fireEvent.click(screen.getByRole("button", { name: "Mark 2 as done" }));

    await waitFor(() =>
      expect(state.bulkResolveConversations).toHaveBeenCalledWith(["conv-1", "conv-2"]),
    );
    await waitFor(() =>
      expect(screen.getByRole("heading", { level: 1, name: "Inbox" })).toBeInTheDocument(),
    );
  });

  it("offers Reopen N in Done, using the existing bulk reopen", async () => {
    const closed = chats.map((chat) => ({ ...chat, closed_at: "2026-12-09T05:32:00Z" }));
    const state = baseState({ conversations: closed });
    renderInbox(state, "/inbox?filter=done");
    longPress(row("Hannah Cole"));

    fireEvent.click(screen.getByRole("button", { name: "Reopen 1" }));

    await waitFor(() => expect(state.bulkReopenConversations).toHaveBeenCalledWith(["conv-3"]));
    expect(state.bulkResolveConversations).not.toHaveBeenCalled();
  });

  it("can be started without a long press, from Select chats", () => {
    renderInbox(baseState({ conversations: chats }));
    fireEvent.click(screen.getByRole("button", { name: "Select chats" }));
    expect(screen.getByRole("heading", { level: 1, name: "0 selected" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Mark 0 as done" })).toBeDisabled();
    fireEvent.click(row("Hannah Cole"));
    expect(screen.getByRole("button", { name: "Mark 1 as done" })).toBeEnabled();
  });
});

describe("InboxView with a held reply", () => {
  const conversation = {
    id: "conv-held", channel: "whatsapp", human_id: "h1", phone_e164: "+447700900111",
    last_inbound_at: hoursAgo(1), state: "human_takeover", humans: { name: "Jo", surname: "Bennett" },
  };
  const hold = {
    attemptId: "a1", requestId: "r1", channel: "whatsapp", kind: "typed", humanId: "h1", conversationId: "conv-held",
    body: "See you at 10", staffName: "Sam", createdAt: hoursAgo(1), sender: "claimed", provider: "not_called",
    delivery: "unknown", canStop: true, canConfirm: false, ownerExitFrom: null, history: [],
  };
  afterEach(() => { globalThis.__staffReplyHoldsMock = undefined; });

  it("sends the token for the messages on screen, and keeps the words when the reply is refused", async () => {
    const sendManualReply = vi.fn(async () => ({ ok: false, code: "reply_held", reason: "An earlier reply is unclear." }));
    renderInbox(baseState({
      conversations: [conversation], selectedId: conversation.id, selectedConversation: conversation,
      replyToken: "seen-1", sendManualReply,
    }));
    const box = screen.getByRole("textbox", { name: "Write a reply" });
    fireEvent.change(box, { target: { value: "Are you coming?" } });
    fireEvent.click(screen.getByRole("button", { name: "Send" }));
    await waitFor(() => expect(screen.getByText("An earlier reply is unclear.")).toBeInTheDocument());
    expect(sendManualReply).toHaveBeenCalledWith({ text: "Are you coming?", freshnessToken: "seen-1" });
    expect(box).toHaveValue("Are you coming?");
  });

  it("says the outcome aloud and returns focus to the reply box when a hold ends", async () => {
    const act = vi.fn(async () => ({ ok: true, closed: true, message: "Reply stopped. Nothing was sent." }));
    globalThis.__staffReplyHoldsMock = { holds: [hold], loadFailed: false, busy: false, act, refresh: vi.fn() };
    renderInbox(baseState({
      conversations: [conversation], selectedId: conversation.id, selectedConversation: conversation,
    }));
    fireEvent.click(screen.getByRole("button", { name: "Stop this reply" }));
    expect(await screen.findByText("Reply stopped. Nothing was sent.")).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole("textbox", { name: "Write a reply" })).toHaveFocus());
  });
});
