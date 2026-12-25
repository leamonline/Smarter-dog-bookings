import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { ThreadPane } from "./ThreadPane.jsx";

function message(id, content, sentAt) {
  return {
    id,
    direction: "inbound",
    content,
    sent_at: sentAt,
    status: "received",
    channel: "whatsapp",
  };
}

function defaultProps(overrides = {}) {
  return {
    selectedId: "conv-1",
    hasConversations: true,
    conversation: {
      id: "conv-1",
      human_id: "human-1",
      phone_e164: "+447700900123",
      last_inbound_at: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
      humans: { name: "Sarah", surname: "Jones" },
    },
    customerEmail: "sarah@example.com",
    messages: [],
    draft: null,
    bookingActions: [],
    attachedActions: [],
    dogNamesById: {},
    dogNames: [],
    loadingDetail: false,
    detailError: null,
    actionInFlight: false,
    draftValue: "",
    onDraftChange: vi.fn(),
    onSend: vi.fn(),
    onRetryMessage: vi.fn(),
    onSendTemplate: vi.fn(),
    onGenerateReply: vi.fn(),
    onRetryLoad: vi.fn(),
    onBack: vi.fn(),
    onResolve: vi.fn(),
    onReopen: vi.fn(),
    onOpenBooking: vi.fn(),
    onOpenCustomer: vi.fn(),
    onApproveDraft: vi.fn(),
    onRejectDraft: vi.fn(),
    onApplyBookingAction: vi.fn(),
    onRejectBookingAction: vi.fn(),
    ...overrides,
  };
}

describe("ThreadPane", () => {
  it("offers private review for linked inbound requests only, independent of the reply", () => {
    const inbound = message("m-welfare", "Luna is allergic to shampoo.", "2026-12-17T10:00:00Z");
    const props = defaultProps({
      messages: [inbound, { ...inbound, id: "other", conversation_id: "different" },
        { ...inbound, id: "sent", direction: "outbound" }],
      draftValue: "This reply is mine",
    });
    const { rerender } = render(<ThreadPane {...props} />);
    expect(screen.queryByText("Review welfare alert")).toBeNull();
    rerender(<ThreadPane {...props} careDogs={[{ id: "luna", name: "Luna" }]} />);
    fireEvent.click(screen.getByRole("button", { name: "Review welfare alert" }));
    fireEvent.change(screen.getByLabelText("Edit private note"), { target: { value: "Staff wording" } });
    fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(screen.getByLabelText("Write a reply")).toHaveValue("This reply is mine");
    expect(props.onDraftChange).not.toHaveBeenCalled();
    expect(props.onSend).not.toHaveBeenCalled();
  });

  it("keeps the risk and handoff visible when opening review without sending", () => {
    const props = defaultProps({
      draft: { id: "draft", risk_level: "high", handoff_required: true, proposed_text: "Please call us." },
      draftValue: "Separate manual reply",
    });
    render(<ThreadPane {...props} />);
    const trigger = screen.getAllByRole("button", { name: /High risk.*Human review.*Review AI draft/ })
      .find(button => !button.closest("header"));
    // The closed strip gives the start of the suggestion; the panel has it all.
    const preview = trigger.querySelector("[data-draft-preview]");
    expect(preview).toHaveTextContent("Please call us.");
    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(trigger.querySelector("[data-draft-preview]")).toBeNull();
    expect(screen.getByText("Please call us.")).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Write a reply" })).toHaveValue("Separate manual reply");
    expect(props.onApproveDraft).not.toHaveBeenCalled();
    expect(props.onSend).not.toHaveBeenCalled();
  });

  it("flags a booking suggestion on More actions without opening anything", () => {
    const props = defaultProps({ bookingSuggested: true });
    render(<ThreadPane {...props} />);

    const more = screen.getByRole("button", { name: "More actions (appointment suggested)" });
    expect(props.onOpenBooking).not.toHaveBeenCalled();

    fireEvent.click(more);
    fireEvent.click(screen.getByRole("menuitem", { name: "Appointments (suggested)" }));
    expect(props.onOpenBooking).toHaveBeenCalledTimes(1);
  });

  it("leaves More actions unlabelled when nothing is suggested", () => {
    render(<ThreadPane {...defaultProps({ bookingSuggested: false })} />);
    expect(screen.getByRole("button", { name: "More actions" })).toHaveAttribute("aria-expanded", "false");
  });

  it("shows the customer, WhatsApp and the conversation state, with Customer details", () => {
    const props = defaultProps({ conversation: { id: "conv-1", phone_e164: "+447700900111", humans: { name: "Jo", surname: "Bennett" }, closed_at: "2026-12-09T05:32:00Z" } });
    render(<ThreadPane {...props} />);
    expect(screen.getByRole("heading", { name: "Jo Bennett" })).toBeInTheDocument();
    expect(screen.getByText("Closed")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Customer details" }));
    expect(props.onOpenCustomer).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "More actions" }));
    expect(screen.getByRole("menuitem", { name: "Reopen conversation" })).toBeInTheDocument();
  });

  it("renders the complete loaded message history in chronological order", () => {
    render(
      <ThreadPane
        {...defaultProps({
          messages: [
            message("m-2", "Newest message", "2026-08-02T09:05:00Z"),
            message("m-1", "Oldest message", "2026-08-02T09:00:00Z"),
          ],
        })}
      />,
    );

    const log = screen.getByRole("log", { name: "Conversation messages" });
    expect(log.textContent.indexOf("Oldest message")).toBeLessThan(
      log.textContent.indexOf("Newest message"),
    );
  });

  it("shows a staff-only note where a booking was saved from this chat", () => {
    render(
      <MemoryRouter>
        <ThreadPane
          {...defaultProps({
            messages: [
              message("m-1", "Can Luna come Monday?", "2026-12-04T10:00:00Z"),
              message("m-2", "Thanks!", "2026-12-04T10:30:00Z"),
            ],
            dogNamesById: { "dog-luna": "Luna" },
            linkedBookings: [
              {
                id: "b-1",
                booking_date: "2026-12-07",
                slot: "09:00",
                dog_id: "dog-luna",
                status: "Booked",
                source: null,
                created_at: "2026-12-04T10:15:00Z",
                created_by_name: "Sam",
                created_by_role: "staff",
              },
            ],
          })}
        />
      </MemoryRouter>,
    );

    const note = screen.getByRole("link", { name: /Booked Luna for Mon 7 Dec 09:00, by Sam/ });
    expect(note).toHaveTextContent("Only staff see this");
    expect(note).toHaveAttribute("href", "/today?booking=b-1&date=2026-12-07");
    const log = screen.getByRole("log", { name: "Conversation messages" });
    const text = log.textContent;
    expect(text.indexOf("Can Luna come Monday?")).toBeLessThan(text.indexOf("Booked Luna"));
    expect(text.indexOf("Booked Luna")).toBeLessThan(text.indexOf("Thanks!"));
  });

  it("only follows new messages when the reader was within 80px of the bottom", async () => {
    const props = defaultProps({
      messages: [message("m-1", "First message", "2026-08-02T09:00:00Z")],
    });
    const { rerender } = render(<ThreadPane {...props} />);
    const log = screen.getByRole("log", { name: "Conversation messages" });
    let scrollTop = 420;
    let scrollHeight = 500;

    Object.defineProperties(log, {
      clientHeight: { configurable: true, get: () => 100 },
      scrollHeight: { configurable: true, get: () => scrollHeight },
      scrollTop: {
        configurable: true,
        get: () => scrollTop,
        set: (value) => {
          scrollTop = value;
        },
      },
    });

    fireEvent.scroll(log);
    scrollHeight = 600;
    rerender(
      <ThreadPane
        {...props}
        messages={[
          ...props.messages,
          message("m-2", "Second message", "2026-08-02T09:01:00Z"),
        ]}
      />,
    );
    await waitFor(() => expect(scrollTop).toBe(600));

    scrollTop = 200;
    fireEvent.scroll(log);
    scrollHeight = 700;
    rerender(
      <ThreadPane
        {...props}
        messages={[
          ...props.messages,
          message("m-2", "Second message", "2026-08-02T09:01:00Z"),
          message("m-3", "Third message", "2026-08-02T09:02:00Z"),
        ]}
      />,
    );
    await waitFor(() => expect(scrollTop).toBe(200));
  });
  it("corrects a late keyboard pan but stops as soon as the reader scrolls back", () => {
    vi.useFakeTimers();
    vi.stubGlobal("visualViewport", new EventTarget());
    try {
      render(<ThreadPane {...defaultProps()} />);
      const log = screen.getByRole("log");
      Object.defineProperties(log, {
        clientHeight: { configurable: true, value: 150 },
        scrollHeight: { configurable: true, value: 600 },
      });
      log.scrollTop = 450;
      fireEvent.scroll(log);
      screen.getByRole("textbox", { name: "Write a reply" }).focus();
      document.documentElement.setAttribute("data-keyboard-open", "");
      window.visualViewport.dispatchEvent(new Event("resize"));
      log.scrollTop = 143;
      fireEvent.scroll(log);
      act(() => vi.advanceTimersByTime(250));
      expect(log.scrollTop).toBe(600);

      fireEvent.touchStart(log);
      log.scrollTop = 120;
      fireEvent.scroll(log);
      act(() => vi.advanceTimersByTime(1000));
      expect(log.scrollTop).toBe(120);
    } finally {
      document.documentElement.removeAttribute("data-keyboard-open");
      vi.unstubAllGlobals();
      vi.useRealTimers();
    }
  });

  it("re-pins to the newest message when the log shrinks under a reader at the bottom", async () => {
    // A phone keyboard takes half the log's height. Left alone the log kept
    // its old scroll offset and showed empty space where the newest message
    // had been, with the message itself scrolled out of reach above.
    const callbacks = [];
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(callback) {
          callbacks.push(callback);
        }
        observe() {}
        disconnect() {}
      },
    );
    try {
      const props = defaultProps({
        messages: [message("m-1", "First message", "2026-08-02T09:00:00Z")],
      });
      render(<ThreadPane {...props} />);
      const log = screen.getByRole("log", { name: "Conversation messages" });
      let scrollTop = 420;
      Object.defineProperties(log, {
        clientHeight: { configurable: true, get: () => 100 },
        scrollHeight: { configurable: true, get: () => 500 },
        scrollTop: {
          configurable: true,
          get: () => scrollTop,
          set: (value) => {
            scrollTop = value;
          },
        },
      });
      expect(callbacks.length).toBeGreaterThan(0);

      // Within 80px of the bottom: the shrink re-pins.
      fireEvent.scroll(log);
      for (const callback of callbacks) callback([], null);
      await waitFor(() => expect(scrollTop).toBe(500));

      // WebKit delivers the previous automatic scroll after the available
      // height changes. The offset is unchanged but the bottom has moved.
      Object.defineProperty(log, "scrollHeight", { configurable: true, value: 900 });
      fireEvent.scroll(log);
      for (const callback of callbacks) callback([], null);
      await waitFor(() => expect(scrollTop).toBe(900));

      // Reading history: the shrink leaves the reader where they were.
      scrollTop = 200;
      fireEvent.scroll(log);
      for (const callback of callbacks) callback([], null);
      await waitFor(() => expect(scrollTop).toBe(200));
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

describe("ThreadPane — a number that said STOP", () => {
  const TWO_DAYS_AGO = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString();
  const stopped = {
    id: "conv-stopped",
    channel: "whatsapp",
    human_id: null,
    humans: null,
    phone_e164: "+447700900199",
    // The 24-hour window is closed too: the STOP banner replaces it.
    last_inbound_at: TWO_DAYS_AGO,
    whatsapp_opted_out_at: "2026-10-03T13:05:00+00:00",
    whatsapp_last_stop_at: "2026-10-03T13:05:00+00:00",
  };

  it("shows the STOP banner with its button instead of the 24-hour banner", () => {
    render(
      <ThreadPane
        {...defaultProps({ selectedId: stopped.id, conversation: stopped, onWhatsappReenabled: vi.fn() })}
      />,
    );
    expect(screen.getByText(/This number said STOP on 3 Oct 2026, 14:05\./)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Switch WhatsApp back on…" })).toBeInTheDocument();
    expect(screen.queryByText("24-hour reply window closed.")).toBeNull();
  });

  it("shows the banner with no button where nothing can be changed (Booking Desk)", () => {
    render(<ThreadPane {...defaultProps({ selectedId: stopped.id, conversation: stopped })} />);
    expect(screen.getByText(/This number said STOP on 3 Oct 2026, 14:05\./)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Switch WhatsApp back on…" })).toBeNull();
  });

  it("offers no template picker while WhatsApp is switched off, and says why", () => {
    render(<ThreadPane {...defaultProps({ selectedId: stopped.id, conversation: stopped })} />);
    expect(screen.queryByRole("combobox", { name: "Template" })).toBeNull();
    expect(screen.getByText("You can’t send templates here while WhatsApp is switched off.")).toBeInTheDocument();
  });

  it("still lets staff change to a text message", () => {
    const onChooseReplyChannel = vi.fn();
    render(
      <ThreadPane
        {...defaultProps({
          selectedId: stopped.id, conversation: stopped, onChooseReplyChannel, smsChoiceAvailable: true,
          channelLabel: "WhatsApp",
        })}
      />,
    );
    fireEvent.change(screen.getByLabelText("Reply via"), { target: { value: "sms" } });
    expect(onChooseReplyChannel).toHaveBeenCalledWith("sms");
  });

  it("still shows the 24-hour banner on a thread that did not say STOP", () => {
    render(
      <ThreadPane
        {...defaultProps({
          conversation: { ...defaultProps().conversation, last_inbound_at: TWO_DAYS_AGO },
          onWhatsappReenabled: vi.fn(),
        })}
      />,
    );
    expect(screen.getByText("24-hour reply window closed.")).toBeInTheDocument();
    expect(screen.queryByText(/said STOP/)).toBeNull();
  });

  it("lets staff type on an SMS thread and does not offer a WhatsApp template", () => {
    const onSendTemplate = vi.fn();
    render(
      <ThreadPane
        {...defaultProps({
          selectedId: "conv-sms",
          conversation: {
            id: "conv-sms",
            channel: "sms",
            human_id: "human-1",
            phone_e164: "+447700900111",
            last_inbound_at: null,
            humans: { name: "Ada", surname: "Lovelace" },
          },
          onSendTemplate,
        })}
      />,
    );

    expect(screen.getByLabelText("Write a reply")).toBeInTheDocument();
    expect(screen.getByText("This reply goes by text message.")).toBeInTheDocument();
    expect(screen.queryByLabelText("Template")).not.toBeInTheDocument();
    expect(screen.queryByText(/24-hour reply window closed/)).not.toBeInTheDocument();
    expect(onSendTemplate).not.toHaveBeenCalled();
  });

  it("shows the SMS note on a mixed app and SMS thread unless the reply is going in the app", () => {
    const smsConversation = {
      id: "conv-sms",
      channel: "sms",
      channels: ["sms", "app"],
      human_id: "human-1",
      phone_e164: "+447700900111",
      last_inbound_at: null,
      humans: { name: "Ada", surname: "Lovelace" },
    };
    const { rerender } = render(
      <ThreadPane
        {...defaultProps({
          selectedId: "conv-sms",
          conversation: smsConversation,
          replyInApp: false,
          replyNote: "This reply goes on WhatsApp.",
        })}
      />,
    );

    expect(screen.getByText("This reply goes by text message.")).toBeInTheDocument();
    expect(screen.queryByText("This reply goes on WhatsApp.")).not.toBeInTheDocument();

    rerender(
      <ThreadPane
        {...defaultProps({
          selectedId: "conv-sms",
          conversation: smsConversation,
          replyInApp: true,
          replyNote: "This reply goes to their app, not WhatsApp.",
        })}
      />,
    );

    expect(screen.getByText("This reply goes to their app, not WhatsApp.")).toBeInTheDocument();
    expect(screen.queryByText("This reply goes by text message.")).not.toBeInTheDocument();
  });
});

it("opens the recorded appointment from the compact summary without rescheduling", () => {
  const visit = { id: "b1", date: "2026-12-17", slot: "10:00", dogName: "Ruby", status: "Booked" };
  const props = defaultProps({ todayStr: visit.date, upcomingBookings: [visit],
    onOpenUpcomingBooking: vi.fn(), onRescheduleBooking: vi.fn() });
  const { rerender } = render(<ThreadPane {...props} />);
  fireEvent.click(screen.getByRole("button", { name: /View appointment.*Ruby/ }));
  expect(props.onOpenUpcomingBooking).toHaveBeenCalledWith(visit);
  expect(props.onRescheduleBooking).not.toHaveBeenCalled();
  rerender(<ThreadPane {...props} upcomingBookings={[]} />);
  expect(screen.queryByRole("button", { name: /View appointment/ })).toBeNull();
});
