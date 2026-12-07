import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CustomerContextPanel } from "./CustomerContextPanel.jsx";

function matchedContext(overrides = {}) {
  return {
    human: {
      id: "human-1",
      fullName: "Sarah Jones",
      name: "Sarah",
      surname: "Jones",
      phone: "+447700900123",
    },
    dogs: [],
    pastBookings: [],
    upcomingBookings: [],
    trustedContacts: [],
    summary: "",
    loading: false,
    error: null,
    ...overrides,
  };
}

describe("CustomerContextPanel", () => {
  it("does not show stale customer details while a new context is loading", () => {
    render(
      <CustomerContextPanel
        conversation={{ phone_e164: "+447700900123" }}
        context={{
          human: { id: "old-human", fullName: "Old Customer", phone: "+447700900999" },
          dogs: [],
          pastBookings: [],
          upcomingBookings: [],
          trustedContacts: [],
          summary: "Old Customer has one dog.",
          loading: true,
          error: null,
        }}
      />,
    );

    expect(screen.getByText("Loading customer…")).toBeInTheDocument();
    expect(screen.queryByText("Old Customer")).not.toBeInTheDocument();
    expect(screen.queryByText("Old Customer has one dog.")).not.toBeInTheDocument();
  });

  it("shows the owner's profile notes as a read-only card and drops the conversation-note editor", () => {
    render(
      <CustomerContextPanel
        conversation={{ id: "conv-1", phone_e164: "+447700900123", notes: "thread note (should NOT show)" }}
        context={matchedContext({
          human: {
            id: "human-1",
            fullName: "Sarah Jones",
            name: "Sarah",
            surname: "Jones",
            phone: "+447700900123",
            notes: "Owner prefers morning slots.",
          },
        })}
      />,
    );

    // Owner profile notes (humans.notes) are shown read-only.
    expect(screen.getByText("Owner prefers morning slots.")).toBeInTheDocument();
    // The old per-conversation note editor is gone.
    expect(screen.queryByLabelText("Conversation note")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Save note" })).not.toBeInTheDocument();
  });

  it("offers an Update notes action that calls the handler", async () => {
    const onUpdateNotes = vi.fn().mockResolvedValue({ ok: true, summary: "Saved a new customer note." });

    render(
      <CustomerContextPanel
        conversation={{ id: "conv-1", phone_e164: "+447700900123" }}
        context={matchedContext()}
        onUpdateNotes={onUpdateNotes}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /update notes/i }));

    await waitFor(() => expect(onUpdateNotes).toHaveBeenCalledTimes(1));
  });

  it("orders the panel: notes card → dog → actions → details, with email as a button", () => {
    render(
      <CustomerContextPanel
        conversation={{ id: "conv-1", phone_e164: "+447700900123" }}
        context={matchedContext({
          human: {
            id: "human-1",
            fullName: "Sarah Jones",
            name: "Sarah",
            surname: "Jones",
            phone: "+447700900123",
            email: "sarah@example.com",
            notes: "Owner prefers mornings.",
            address: "1 High St",
          },
          dogs: [{ id: "dog-1", name: "Rex", breed: "Cockapoo" }],
        })}
        onOpenHuman={vi.fn()}
      />,
    );

    const notes = screen.getByText("Owner prefers mornings.");
    const dog = screen.getByText("Rex");
    const emailBtn = screen.getByRole("link", { name: /email/i });
    const address = screen.getByText("Address"); // detail line at the very end (no "Details" header)

    const follows = (a, b) =>
      Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);

    expect(follows(notes, dog)).toBe(true); // NOTES card above the dog card
    expect(follows(dog, emailBtn)).toBe(true); // dog before the actions
    expect(follows(emailBtn, address)).toBe(true); // actions before the address line
    // Email is an action button (mailto), not a plain detail line.
    expect(emailBtn).toHaveAttribute("href", "mailto:sarah@example.com");
    // Section headers are gone — no "Details" label.
    expect(screen.queryByText("Details")).not.toBeInTheDocument();
  });

  // Booking from the Inbox lives in the Booking panel, not here.
  it("keeps booking out of the Customer panel", () => {
    render(
      <CustomerContextPanel
        conversation={{ id: "conv-1", phone_e164: "+447700900123" }}
        context={matchedContext()}
        onBookAppointment={vi.fn()}
      />,
    );

    expect(screen.queryByRole("button", { name: /Book appointment/i })).not.toBeInTheDocument();
    expect(screen.queryByText(/Booking from Inbox is not available yet/i)).not.toBeInTheDocument();
  });

  // Staff check collection here too, so people the customer added in the
  // portal must appear — marked, and never opening a customer profile.
  it("lists customer-added trusted humans beside staff-linked ones, without linking them", () => {
    const onOpenHuman = vi.fn();
    render(
      <CustomerContextPanel
        context={matchedContext({
          trustedContacts: [{ id: "h2", fullName: "David Miller", relationship: "Partner" }],
          customerAddedContacts: [
            { id: "cc-1", fullName: "Gran Smith", relationship: "Mum", addedByCustomer: true },
          ],
        })}
        onOpenHuman={onOpenHuman}
      />,
    );
    const linked = screen.getByRole("button", { name: "David Miller (Partner)" });
    const added = screen.getByRole("button", { name: "Gran Smith (Mum) · added by customer" });
    expect(added).toBeDisabled();
    fireEvent.click(added);
    expect(onOpenHuman).not.toHaveBeenCalled();
    fireEvent.click(linked);
    expect(onOpenHuman).toHaveBeenCalledWith("h2");
  });

  it("shows the section when the only trusted humans are customer-added", () => {
    render(
      <CustomerContextPanel
        context={matchedContext({
          customerAddedContacts: [{ id: "cc-1", fullName: "Gran Smith", relationship: "", addedByCustomer: true }],
        })}
      />,
    );
    expect(screen.getByText("Trusted contacts")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Gran Smith · added by customer" })).toBeInTheDocument();
  });
});

describe("CustomerContextPanel — groom list", () => {
  // Thursday 3 December 2026, midday, so "today" is fixed for the labels.
  const NOW = new Date("2026-12-03T12:00:00");

  afterEach(() => {
    vi.useRealTimers();
  });

  const DOGS = [
    { id: "bentley", name: "Bentley", breed: "Dachshund" },
    { id: "jakey", name: "Jakey", breed: "Pug And Westie" },
  ];

  function groom(overrides) {
    return {
      date: "2026-11-23",
      slot: "09:00",
      service: "full-groom",
      status: "Completed",
      dogId: "bentley",
      dogName: "Bentley",
      ...overrides,
    };
  }

  function renderPanel(contextOverrides = {}, props = {}) {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(NOW);
    return render(
      <CustomerContextPanel
        conversation={{ id: "conv-1", phone_e164: "+447700900123" }}
        context={matchedContext({ dogs: DOGS, ...contextOverrides })}
        {...props}
      />,
    );
  }

  it("sits straight under the dog cards, above the contact buttons", () => {
    renderPanel({
      human: {
        id: "human-1",
        fullName: "Victoria Preedy",
        name: "Victoria",
        surname: "Preedy",
        phone: "+447700900123",
        email: "v@example.com",
      },
      pastBookings: [groom({ id: "b-nov" })],
    });

    const lastDog = screen.getByText("Jakey");
    const grooms = screen.getByRole("region", { name: "Grooms" });
    const emailBtn = screen.getByRole("link", { name: /email/i });
    const follows = (a, b) =>
      Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);

    expect(follows(lastDog, grooms)).toBe(true);
    expect(follows(grooms, emailBtn)).toBe(true);
    // The old one-line chip is gone.
    expect(screen.queryByText(/^Last groom:/)).not.toBeInTheDocument();
  });

  it("lists last groom then upcoming in date order, dogs on one visit sharing a row", () => {
    renderPanel({
      pastBookings: [
        groom({ id: "b-nov" }),
        groom({ id: "j-nov", dogId: "jakey", dogName: "Jakey", service: "bath-and-brush" }),
      ],
      upcomingBookings: [
        groom({ id: "b-jan", date: "2027-01-04", status: "Booked" }),
        groom({ id: "j-jan", date: "2027-01-04", status: "Booked", dogId: "jakey", dogName: "Jakey" }),
      ],
    });

    const grooms = screen.getByRole("region", { name: "Grooms" });
    const visits = within(grooms).getAllByRole("listitem").filter((li) => li.querySelector("ul"));
    expect(visits).toHaveLength(2);

    expect(visits[0]).toHaveTextContent("Mon 23 Nov");
    expect(visits[0]).toHaveTextContent("10 days ago");
    expect(visits[0]).toHaveTextContent("Bentley — full groom");
    expect(visits[0]).toHaveTextContent("Jakey — bath & brush");
    // No time on a past groom.
    expect(visits[0]).not.toHaveTextContent("09:00");

    expect(visits[1]).toHaveTextContent("Mon 4 Jan · 09:00");
    expect(visits[1]).toHaveTextContent("in 5 weeks");

    // Both dogs are booked, so no "nothing booked" line.
    expect(within(grooms).queryByText(/nothing booked/i)).not.toBeInTheDocument();
  });

  it("opens the booking a dog line belongs to", () => {
    const onOpenBooking = vi.fn();
    renderPanel(
      { pastBookings: [groom({ id: "b-nov" })] },
      { onOpenBooking },
    );

    fireEvent.click(screen.getByRole("button", { name: /Open Bentley's booking on Mon 23 Nov/ }));

    expect(onOpenBooking).toHaveBeenCalledWith({ id: "b-nov", date: "2026-11-23" });
  });

  it("shows plain rows, not buttons, when there is no booking handler", () => {
    renderPanel({ pastBookings: [groom({ id: "b-nov" })] });

    expect(screen.queryByRole("button", { name: /Open Bentley's booking/ })).not.toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Grooms" })).toHaveTextContent("Bentley — full groom");
  });

  it("flags a no-show since the last groom and ignores a cancellation", () => {
    renderPanel({
      dogs: [DOGS[0]],
      pastBookings: [
        groom({ id: "cancelled", date: "2026-12-01", status: "Cancelled" }),
        groom({ id: "noshow", date: "2026-11-30", status: "No-show" }),
        groom({ id: "b-nov" }),
      ],
    });

    const grooms = screen.getByRole("region", { name: "Grooms" });
    expect(within(grooms).getByText("No-show")).toBeInTheDocument();
    expect(within(grooms).queryByText(/Tue 1 Dec/)).not.toBeInTheDocument();
    expect(grooms).toHaveTextContent("Mon 30 Nov");
  });

  it("names the dog with nothing booked", () => {
    renderPanel({
      pastBookings: [groom({ id: "b-nov" })],
      upcomingBookings: [groom({ id: "b-jan", date: "2027-01-04", status: "Booked" })],
    });

    expect(screen.getByText("Jakey: nothing booked")).toBeInTheDocument();
  });

  it("does not call a dog unbooked when the upcoming list may be cut short", () => {
    renderPanel({
      pastBookings: [groom({ id: "b-nov" })],
      upcomingBookings: [groom({ id: "b-jan", date: "2027-01-04", status: "Booked" })],
      upcomingComplete: false,
    });

    expect(screen.getByRole("region", { name: "Grooms" })).toHaveTextContent("Mon 4 Jan");
    expect(screen.queryByText(/nothing booked/i)).not.toBeInTheDocument();
  });

  it("says nothing is booked, and that there are no grooms yet, for a new customer", () => {
    renderPanel();

    const grooms = screen.getByRole("region", { name: "Grooms" });
    expect(within(grooms).getByText("No grooms yet")).toBeInTheDocument();
    expect(within(grooms).getByText("Nothing booked")).toBeInTheDocument();
  });

  it("shows three upcoming visits and offers the rest", () => {
    renderPanel({
      dogs: [DOGS[0]],
      upcomingBookings: ["2026-12-07", "2027-01-18", "2027-03-01", "2027-04-12"].map((date, i) =>
        groom({ id: `up-${i}`, date, status: "Booked" }),
      ),
    });

    const grooms = screen.getByRole("region", { name: "Grooms" });
    expect(grooms).not.toHaveTextContent("Mon 12 Apr");

    fireEvent.click(within(grooms).getByRole("button", { name: "Show 1 more" }));

    expect(grooms).toHaveTextContent("Mon 12 Apr");
  });

  it("gives an archived dog no card and leaves it out of the groom list", () => {
    renderPanel({
      dogs: [DOGS[0], { id: "max", name: "Max", breed: "Labrador", archivedAt: "2026-06-01T10:00:00Z" }],
      pastBookings: [
        groom({ id: "b-nov" }),
        groom({ id: "max-last", date: "2026-03-02", dogId: "max", dogName: "Max" }),
      ],
    });

    expect(screen.getByText("Dachshund")).toBeInTheDocument(); // Bentley's card
    expect(screen.queryByText("Max")).not.toBeInTheDocument();
    expect(screen.queryByText("Labrador")).not.toBeInTheDocument();
    const grooms = screen.getByRole("region", { name: "Grooms" });
    expect(grooms).not.toHaveTextContent("Max");
    // Bentley has nothing booked; Max is never nudged.
    expect(within(grooms).getByText("Nothing booked")).toBeInTheDocument();
  });

  it("shows no cards and no groom list when every dog is archived", () => {
    renderPanel({
      dogs: [{ id: "max", name: "Max", breed: "Labrador", archivedAt: "2026-06-01T10:00:00Z" }],
      pastBookings: [groom({ id: "max-last", date: "2026-03-02", dogId: "max", dogName: "Max" })],
    });

    expect(screen.queryByText("Max")).not.toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "Grooms" })).not.toBeInTheDocument();
  });

  it("is left out for a customer with no dogs and no bookings", () => {
    renderPanel({ dogs: [] });

    expect(screen.queryByRole("region", { name: "Grooms" })).not.toBeInTheDocument();
  });
});
