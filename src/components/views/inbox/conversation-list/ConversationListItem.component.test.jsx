import { render, screen } from "@testing-library/react";
import { describe, expect, it, afterEach, vi } from "vitest";
import { ConversationListItem } from "./ConversationListItem.jsx";

function baseConversation(overrides = {}) {
  return {
    id: "conv-1",
    phone_e164: "+447700900111",
    humans: { name: "Sarah", surname: "Jones" },
    last_customer_text: "Can I book Bella in?",
    last_inbound_at: "2026-06-12T09:00:00Z",
    last_outbound_at: "2026-06-12T08:00:00Z",
    unread_count: 0,
    channel: "whatsapp",
    ...overrides,
  };
}

describe("ConversationListItem", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("shows an amber window chip when an awaiting-reply WhatsApp thread is closing soon", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-06-12T10:00:00Z"));

    render(
      <ConversationListItem
        conv={baseConversation({
          last_inbound_at: "2026-06-11T13:00:00Z",
          last_outbound_at: "2026-06-11T12:00:00Z",
        })}
        isSelected={false}
        onSelect={vi.fn()}
      />,
    );

    expect(screen.getByText("3h 0m left")).toBeInTheDocument();
    expect(screen.getByText("3h 0m left")).toHaveAttribute(
      "title",
      "Free-form replies available for 3h 0m",
    );
  });

  it("shows a template-needed chip once an awaiting-reply WhatsApp window is closed", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-06-12T14:00:00Z"));

    render(
      <ConversationListItem
        conv={baseConversation({
          last_inbound_at: "2026-06-11T13:00:00Z",
          last_outbound_at: "2026-06-11T12:00:00Z",
        })}
        isSelected={false}
        onSelect={vi.fn()}
      />,
    );

    expect(screen.getByText("Template needed")).toBeInTheDocument();
  });

  it("shows a failed-send chip and fallback preview without raw provider text", () => {
    render(
      <ConversationListItem
        conv={baseConversation({
          has_failed_message: true,
          latest_failed_message: { error_message: "Meta rejected it" },
        })}
        isSelected={false}
        onSelect={vi.fn()}
      />,
    );

    const row = screen.getByRole("button", { name: /Sarah Jones/ });
    expect(row).toHaveTextContent("Not sent");
    expect(row).toHaveTextContent("Last message not sent");
    expect(row).not.toHaveTextContent("Meta rejected it");
  });

  it("renders one winning status plus an independent closing-window constraint", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-06-12T12:00:00Z"));

    render(
      <ConversationListItem
        conv={baseConversation({
          has_pending_draft: true,
          unread_count: 3,
          last_inbound_at: "2026-06-11T12:30:00Z",
          last_outbound_at: null,
        })}
        isSelected={false}
        onSelect={vi.fn()}
      />,
    );

    expect(screen.getByText("Draft pending")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /3 unread messages/ })).toBeInTheDocument();
    expect(screen.queryByText("Unread", { exact: true })).toBeNull();
    expect(screen.getByText(/left/)).toBeInTheDocument();
  });

  it("drops New and suggested-close row chips deliberately", () => {
    render(
      <ConversationListItem
        conv={baseConversation({
          lead_status: "records_created",
          closure_suggested_at: "2026-06-12T09:00:00Z",
          closure_suggested_reason: "stale_30d",
        })}
        isSelected={false}
        onSelect={vi.fn()}
      />,
    );

    expect(screen.queryByText(/New$/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Suggest closing/)).not.toBeInTheDocument();
  });

  it("preserves the exact decoded review reason on the Action needed badge", () => {
    const reviewTitle =
      "Needs review: AI flagged a handoff AND the draft is high-risk. Open to see the reason.";

    render(
      <ConversationListItem
        conv={baseConversation({
          needs_human_review: true,
          whatsapp_drafts: [
            {
              state: "pending",
              handoff_required: true,
              risk_level: "high",
            },
          ],
        })}
        isSelected={false}
        onSelect={vi.fn()}
      />,
    );

    expect(screen.getByText("Action needed")).toHaveAttribute("title", reviewTitle);
    expect(screen.getByText("Action needed")).toHaveAttribute("aria-label", reviewTitle);
  });

  it.each([
    ["Snoozed", { state: "snoozed" }],
    ["Taken over", { state: "human_takeover" }],
  ])("renders the %s lifecycle status", (label, overrides) => {
    render(
      <ConversationListItem
        conv={baseConversation(overrides)}
        isSelected={false}
        onSelect={vi.fn()}
      />,
    );

    expect(screen.getByText(label)).toBeInTheDocument();
  });

  // The visible date gains its year once that year has passed, so pin the clock.
  it.each([
    ["the same year", "2026-06-20T09:00:00Z", "12 Jun"],
    ["the next year", "2027-01-01T09:00:00Z", "12 Jun 2026"],
  ])("exposes the absolute London date and time on the row time in %s", (_when, now, label) => {
    const lastAt = "2026-06-12T09:00:00Z";
    const absolute = "12 Jun 2026, 10:00";

    vi.useFakeTimers({ toFake: ["Date"], now: new Date(now) });
    try {
      render(
        <ConversationListItem
          conv={baseConversation({ last_message_at: lastAt })}
          isSelected={false}
          onSelect={vi.fn()}
        />,
      );

      const timestamp = screen.getByText(label);
      expect(timestamp).toHaveAttribute("title", absolute);
      expect(timestamp).toHaveAttribute("aria-label", absolute);
    } finally {
      vi.useRealTimers();
    }
  });

  it("shows the time its day heading asks for", () => {
    render(
      <ConversationListItem
        conv={baseConversation({ last_message_at: "2026-06-12T09:00:00Z" })}
        timeLabel="10:00"
        onSelect={vi.fn()}
      />,
    );
    expect(screen.getByText("10:00")).toHaveAttribute("data-inbox-timestamp");
  });

  it("shows the last message time on a closed chat, never when it was closed", () => {
    render(
      <ConversationListItem
        conv={baseConversation({
          last_message_at: "2026-12-08T15:48:00Z",
          closed_at: "2026-12-09T05:32:00Z",
        })}
        timeLabel="15:48"
        onSelect={vi.fn()}
      />,
    );
    expect(screen.getByText("15:48")).toBeInTheDocument();
    expect(screen.queryByText("05:32")).toBeNull();
    expect(screen.queryByText("Closed")).toBeNull();
    expect(screen.getByText("Sarah Jones").className).not.toContain("line-through");
  });

  it("keeps the row touch-safe and has no checkbox column", () => {
    render(
      <ConversationListItem
        conv={baseConversation()}
        isSelected={false}
        onSelect={vi.fn()}
      />,
    );

    expect(screen.getByRole("button").closest("div")).toHaveClass("min-h-16");
    expect(screen.queryByRole("checkbox")).toBeNull();
  });

  it("marks the open chat with a blue ring over the sky tint and aria-current, never yellow", () => {
    render(<ConversationListItem conv={baseConversation()} isSelected onSelect={vi.fn()} />);
    const row = screen.getByRole("button");
    expect(row).toHaveAttribute("aria-current", "true");
    expect(row.className).toContain("bg-sd-sky-tint");
    expect(row.className).not.toMatch(/yellow|border-l/);
  });

  it("emphasises an unread name and exposes its unread count without a visible chip", () => {
    const { rerender } = render(
      <ConversationListItem conv={baseConversation({ unread_count: 3 })} onSelect={vi.fn()} />,
    );
    expect(screen.getByRole("button", { name: /Sarah Jones.*3 unread messages/ })).toBeInTheDocument();
    expect(screen.getByText("Sarah Jones")).toHaveClass("font-bold");
    expect(screen.queryByText("Unread", { exact: true })).toBeNull();

    rerender(<ConversationListItem conv={baseConversation()} onSelect={vi.fn()} />);
    expect(screen.getByText("Sarah Jones")).not.toHaveClass("font-bold");
    expect(screen.queryByText(/unread messages/)).toBeNull();
  });

  it("starts the preview with You: when the last message went out", () => {
    const { rerender } = render(
      <ConversationListItem
        conv={baseConversation({ last_message_text: "See you at 10", last_message_direction: "outbound" })}
        onSelect={vi.fn()}
      />,
    );
    expect(screen.getByText("You:", { exact: false }).textContent).toBe("You: ");
    expect(screen.getByText("See you at 10", { exact: false }).textContent).toBe("You: See you at 10");

    rerender(
      <ConversationListItem
        conv={baseConversation({ last_message_text: "Thanks!", last_message_direction: "inbound" })}
        onSelect={vi.fn()}
      />,
    );
    expect(screen.queryByText("You:", { exact: false })).toBeNull();
  });

  it("never shows a 'Handled by staff' badge for human-takeover threads", () => {
    render(
      <ConversationListItem
        conv={baseConversation({ state: "human_takeover" })}
        isSelected={false}
        onSelect={vi.fn()}
      />,
    );

    expect(screen.queryByText(/handled by staff/i)).not.toBeInTheDocument();
  });

  it("previews the last message in either direction, first line only", () => {
    render(
      <ConversationListItem
        conv={baseConversation({
          last_message_text: "Sure, see you Tuesday\nat 9am",
          last_message_direction: "outbound",
        })}
        isSelected={false}
        onSelect={vi.fn()}
      />,
    );
    expect(screen.getByText("Sure, see you Tuesday")).toBeInTheDocument();
    expect(screen.queryByText(/at 9am/)).not.toBeInTheDocument();
  });

  it("aligns both message previews to the left", () => {
    const { rerender } = render(
      <ConversationListItem
        conv={baseConversation({ last_message_text: "Our reply", last_message_direction: "outbound" })}
        isSelected={false}
        onSelect={vi.fn()}
      />,
    );
    expect(screen.getByText("Our reply").className).toContain("text-left");

    rerender(
      <ConversationListItem
        conv={baseConversation({ last_message_text: "Their message", last_message_direction: "inbound" })}
        isSelected={false}
        onSelect={vi.fn()}
      />,
    );
    expect(screen.getByText("Their message").className).toContain("text-left");
  });

  it("treats the fallback preview as the customer's even when we replied last (pre-migration)", () => {
    render(
      <ConversationListItem
        conv={baseConversation({
          last_outbound_at: "2026-06-12T10:00:00Z", // we replied after the 09:00 inbound
          // no last_message_text / last_message_direction yet (pre-migration)
        })}
        isSelected={false}
        onSelect={vi.fn()}
      />,
    );
    expect(screen.getByText("Can I book Bella in?").className).toContain("text-left");
  });

  it("never leaks template/flow codes in the preview", () => {
    render(
      <ConversationListItem
        conv={baseConversation({
          last_message_text: "[flow:123] Here's your booking link",
          last_message_direction: "outbound",
        })}
        isSelected={false}
        onSelect={vi.fn()}
      />,
    );
    expect(screen.getByText("Here's your booking link")).toBeInTheDocument();
    expect(screen.queryByText(/\[flow:/)).not.toBeInTheDocument();
  });

  it("never renders a '(no text)' placeholder when there is no preview text", () => {
    render(
      <ConversationListItem
        conv={baseConversation({ last_customer_text: null })}
        isSelected={false}
        onSelect={vi.fn()}
      />,
    );

    expect(screen.queryByText("(no text)")).not.toBeInTheDocument();
    // The name still renders so the row stays usable.
    expect(screen.getByText("Sarah Jones")).toBeInTheDocument();
  });
});

 it("shows waiting time as accessible text without clipping the extra line", () => {
  render(<ConversationListItem conv={baseConversation()} waitingLabel="Waiting 2h 30m working time" onSelect={vi.fn()} />);
  const waiting = screen.getByText(/^Waiting 2h 30m/);
  expect(waiting).toHaveTextContent("Waiting 2h 30m working time");
  // Phones hide .inbox-row-extra; how long someone has waited must stay.
  expect(waiting.closest(".inbox-row-extra")).toBeNull();
  expect(screen.getByRole("button").closest("div")).not.toHaveClass("overflow-hidden");
});
it("shows unavailable instead of guessed waiting time", () => {
  render(<ConversationListItem conv={baseConversation()} waitingLabel="Waiting time unavailable" onSelect={vi.fn()} />);
  expect(screen.getByText("Waiting time unavailable")).toBeInTheDocument();
});

it("marks a thread that includes the app, and does not ask for a WhatsApp template when the reply goes in-app", () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-06-12T10:00:00Z"));
  try {
    render(
      <ConversationListItem
        conv={baseConversation({
          channels: ["whatsapp", "app"],
          reply_channel: "app",
          last_inbound_at: "2026-06-10T10:00:00Z",
          last_outbound_at: "2026-06-10T09:00:00Z",
        })}
        isSelected={false}
        onSelect={vi.fn()}
      />,
    );
    expect(screen.getByText("WhatsApp · App")).toBeInTheDocument();
    expect(screen.queryByText("Template needed")).not.toBeInTheDocument();
  } finally {
    vi.useRealTimers();
  }
});

it("leaves Stopped to the thread banner and offers no window action when a number said STOP", () => {
  // Owner, 9 Dec 2026: rows keep "Not sent" but not "Stopped".
  render(<ConversationListItem
    conv={baseConversation({ whatsapp_opted_out_at: "2026-06-12T09:00:00Z" })}
    onSelect={vi.fn()}
  />);
  expect(screen.queryByText("Stopped")).toBeNull();
  expect(screen.queryByText("Template needed")).toBeNull();
});
