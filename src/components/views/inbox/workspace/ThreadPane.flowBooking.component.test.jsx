import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";

const BOOKING_ID = "1a2b3c4d-0000-4000-8000-000000000001";

vi.mock("../../../../supabase/hooks/useWhatsAppFlowSessions", () => ({
  useWhatsAppFlowSessions: () => [
    {
      flow_token: "tok-booked",
      flow_type: "appointment_booking",
      status: "completed",
      state: {
        dog_ids: ["dog-a"],
        dog_meta: { "dog-a": { name: "Bella" } },
        services: { "dog-a": "full-groom" },
        date: "2026-12-08",
        drop_off: "09:00",
      },
      booking_id: BOOKING_ID,
      created_at: "2026-12-02T16:07:00Z",
      updated_at: "2026-12-02T16:09:30Z",
    },
  ],
}));

import { ThreadPane } from "./ThreadPane.jsx";

function message(id, direction, content, sentAt) {
  return { id, direction, content, sent_at: sentAt, status: "received", channel: "whatsapp" };
}

const noop = () => {};

describe("ThreadPane booking-form cards", () => {
  it("shows what the customer booked beside the form reply, in time order", () => {
    render(
      <MemoryRouter>
        <ThreadPane
          selectedId="conv-1"
          hasConversations
          conversation={{ id: "conv-1", phone_e164: "+447700900123", humans: { name: "Victoria" } }}
          messages={[
            message("m1", "outbound", "[flow] Choose which dogs are coming.", "2026-12-02T16:07:00Z"),
            message("m2", "inbound", "[interactive message — no text content]", "2026-12-02T16:10:00Z"),
          ]}
          draft={null}
          bookingActions={[]}
          attachedActions={[]}
          dogNamesById={{}}
          dogNames={[]}
          loadingDetail={false}
          detailError={null}
          actionInFlight={false}
          draftValue=""
          onDraftChange={noop}
          onSend={noop}
          onRetryMessage={noop}
          onSendTemplate={noop}
          onGenerateReply={noop}
          onRetryLoad={noop}
          onBack={noop}
          onResolve={noop}
          onReopen={noop}
          onOpenBooking={noop}
          onOpenCustomer={noop}
          onApproveDraft={noop}
          onRejectDraft={noop}
          onApplyBookingAction={noop}
          onRejectBookingAction={noop}
        />
      </MemoryRouter>,
    );

    const card = screen.getByTestId("flow-booking-card");
    expect(card).toHaveAttribute("data-outcome", "booked");
    expect(within(card).getByText("Booked through WhatsApp")).toBeInTheDocument();
    expect(within(card).getByText("Bella · Full Groom")).toBeInTheDocument();
    expect(within(card).getByText("Tue 8 Dec · 9:00am drop-off")).toBeInTheDocument();
    expect(within(card).getByText("Ref SD-1A2B3C")).toBeInTheDocument();
    expect(within(card).getByRole("link", { name: "Open booking" })).toHaveAttribute(
      "href",
      `/today?booking=${BOOKING_ID}&date=2026-12-08`,
    );

    // The old bare "Attachment" chip is now named, and the outbound form is labelled as sent.
    expect(screen.queryByText("Attachment")).not.toBeInTheDocument();
    expect(screen.getByText("Booking form completed")).toBeInTheDocument();
    expect(screen.getByText("Sent: booking form")).toBeInTheDocument();

    // The card sits between the form being sent and the customer's reply.
    const sent = screen.getByText("Sent: booking form");
    const reply = screen.getByText("Booking form completed");
    expect(sent.compareDocumentPosition(card) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(card.compareDocumentPosition(reply) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});
