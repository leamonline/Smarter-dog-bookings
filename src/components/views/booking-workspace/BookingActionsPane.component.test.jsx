import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { BookingActionsPane } from "./BookingActionsPane.jsx";

const DOGS = [
  { id: "d1", name: "Alfie", breed: "Cockapoo", size: "small" },
  { id: "d2", name: "Bella", breed: "Cocker", size: "medium" },
];

const DATES = [
  { dateStr: "2026-08-17", dateObj: new Date(2026, 7, 17) },
  { dateStr: "2026-08-18", dateObj: new Date(2026, 7, 18) },
  { dateStr: "2026-08-19", dateObj: new Date(2026, 7, 19) },
  { dateStr: "2026-08-20", dateObj: new Date(2026, 7, 20) },
  { dateStr: "2026-08-21", dateObj: new Date(2026, 7, 21) },
];

const DAY_SETTINGS = {
  "2026-08-17": { open: true, extraSlots: [], overrides: {} },
};

function renderPane(props = {}) {
  const onInsertIntoReply = vi.fn();
  render(
    <BookingActionsPane
      conversationId="c1"
      customerName="Steve Lillis"
      dogs={DOGS}
      lastServiceByDogId={{}}
      dates={DATES}
      currentDateStr="2026-08-17"
      daySettings={DAY_SETTINGS}
      bookingsByDate={{}}
      dailyDogCap={14}
      onPickDate={vi.fn()}
      onInsertIntoReply={onInsertIntoReply}
      {...props}
    />,
  );
  return { onInsertIntoReply };
}

async function startOfferFlow(user) {
  await user.click(screen.getByRole("button", { name: /Available appointments/ }));
}

describe("BookingActionsPane", () => {
  it("hides Book appointments when the caller cannot hand off a booking", () => {
    renderPane();
    expect(
      screen.getByRole("button", { name: /Available appointments/ }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Book appointments/i })).not.toBeInTheDocument();
    expect(screen.queryByText(/not available/i)).not.toBeInTheDocument();
  });

  it("offers Book appointments when a hand-off is available", () => {
    renderPane({ onBookFromInbox: vi.fn() });
    const booking = screen.getByRole("button", { name: /Book appointments/i });
    expect(booking).toBeEnabled();
    expect(booking).toHaveTextContent(/Pick dogs, book a time and send a confirmation/);
  });

  it("hands one time and the chosen dogs with services to New booking", async () => {
    const user = userEvent.setup();
    const onBookFromInbox = vi.fn();
    renderPane({ onBookFromInbox });
    await user.click(screen.getByRole("button", { name: /Book appointments/i }));

    const continueBtn = screen.getByRole("button", { name: /Continue to booking/i });
    expect(continueBtn).toBeDisabled();
    expect(screen.getByText(/Choose at least one dog before choosing a time/i)).toBeInTheDocument();

    await user.click(screen.getByRole("checkbox", { name: /Alfie/ }));
    expect(continueBtn).toBeDisabled();
    expect(screen.getByText(/Choose the drop-off time to book/i)).toBeInTheDocument();

    const slots = screen.getAllByRole("button", { pressed: false }).filter(
      (button) => /^\d{2}:\d{2}/.test(button.textContent) && !button.disabled,
    );
    expect(slots.length).toBeGreaterThan(1);
    await user.click(slots[0]);
    // A second pick replaces the first: book mode holds exactly one time.
    await user.click(slots[1]);
    expect(screen.getAllByRole("button", { pressed: true })).toHaveLength(1);

    expect(continueBtn).toBeEnabled();
    await user.click(continueBtn);

    expect(onBookFromInbox).toHaveBeenCalledTimes(1);
    const handoff = onBookFromInbox.mock.calls[0][0];
    expect(handoff.dateStr).toBe("2026-08-17");
    expect(handoff.slot).toBe(slots[1].textContent.slice(0, 5));
    expect(handoff.dogs).toEqual([
      { dog: expect.objectContaining({ id: "d1" }), service: "full-groom" },
    ]);
  });

  it("only offers drop-offs where every chosen dog fits in that one slot", async () => {
    const user = userEvent.setup();
    // One seat already taken at 08:30: Alfie and Bella could only start there
    // by splitting across 08:30 and 09:00, which New booking cannot write.
    const occupied = { id: "x1", slot: "08:30", size: "small", status: "Not Arrived", dogName: "Other" };
    renderPane({ onBookFromInbox: vi.fn(), bookingsByDate: { "2026-08-17": [occupied] } });
    await user.click(screen.getByRole("button", { name: /Book appointments/i }));
    await user.click(screen.getByRole("checkbox", { name: /Alfie/ }));
    await user.click(screen.getByRole("checkbox", { name: /Bella/ }));

    const slotButton = (time) => screen.getAllByRole("button").find(
      (button) => button.textContent.startsWith(time),
    );
    expect(slotButton("08:30")).toBeDisabled();
    expect(slotButton("08:30")).toHaveTextContent(/Dogs would need different times/);
    expect(slotButton("09:00")).toBeEnabled();
  });

  it("clears the booking selection once the booking is saved", async () => {
    const user = userEvent.setup();
    const onBookFromInbox = vi.fn();
    const props = {
      conversationId: "c1",
      customerName: "Steve Lillis",
      dogs: DOGS,
      lastServiceByDogId: {},
      dates: DATES,
      currentDateStr: "2026-08-17",
      daySettings: DAY_SETTINGS,
      bookingsByDate: {},
      dailyDogCap: 14,
      onPickDate: vi.fn(),
      onInsertIntoReply: vi.fn(),
      onBookFromInbox,
    };
    const { rerender } = render(<BookingActionsPane {...props} bookedSignal={0} />);
    await user.click(screen.getByRole("button", { name: /Book appointments/i }));
    expect(screen.getByRole("button", { name: /Continue to booking/i })).toBeInTheDocument();

    rerender(<BookingActionsPane {...props} bookedSignal={1} />);
    expect(screen.queryByRole("button", { name: /Continue to booking/i })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Book appointments/i })).toBeInTheDocument();
  });

  it("does not gate the actions behind a detected booking request", () => {
    renderPane({ bookingSuggested: false });
    expect(screen.queryByText(/Choose a request first/i)).not.toBeInTheDocument();
  });

  it("moves into the offer flow and shows the dog picker", async () => {
    const user = userEvent.setup();
    renderPane();
    await startOfferFlow(user);
    expect(screen.getByRole("group", { name: /Choose dogs/i })).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: /Alfie/ })).toBeInTheDocument();
  });

  it("keeps the diary empty until a dog is chosen", async () => {
    const user = userEvent.setup();
    renderPane();
    await startOfferFlow(user);
    expect(screen.getByText(/Choose a dog to see availability/i)).toBeInTheDocument();
  });

  it("disables the reply action until a dog and a slot are chosen", async () => {
    const user = userEvent.setup();
    renderPane();
    await startOfferFlow(user);
    expect(screen.getByRole("button", { name: /Add times to reply/i })).toBeDisabled();
    expect(screen.getByText(/Choose at least one dog before adding times/i)).toBeInTheDocument();
  });

  it("inserts the composed offer into the reply", async () => {
    const user = userEvent.setup();
    const { onInsertIntoReply } = renderPane();
    await startOfferFlow(user);
    await user.click(screen.getByRole("checkbox", { name: /Alfie/ }));

    const slotButtons = screen.getAllByRole("button", { name: /Offer this time|09:00|10:00/ });
    const bookable = slotButtons.find((button) => !button.disabled);
    expect(bookable).toBeDefined();
    await user.click(bookable);

    const addToReply = screen.getByRole("button", { name: /Add 1 time to reply/i });
    expect(addToReply).toBeEnabled();
    await user.click(addToReply);

    expect(onInsertIntoReply).toHaveBeenCalledTimes(1);
    const text = onInsertIntoReply.mock.calls[0][0];
    expect(text).toContain("Hi Steve");
    expect(text).toContain("Alfie");
    expect(text).toContain("Let us know which works best.");
  });

  it("lets staff back out of a flow without losing the customer", async () => {
    const user = userEvent.setup();
    renderPane();
    await startOfferFlow(user);
    await user.click(screen.getByRole("button", { name: /Cancel/i }));
    expect(
      screen.getByRole("button", { name: /Available appointments/ }),
    ).toBeInTheDocument();
  });

  it("announces the selection count in a live region", async () => {
    const user = userEvent.setup();
    renderPane();
    await startOfferFlow(user);
    await user.click(screen.getByRole("checkbox", { name: /Alfie/ }));
    expect(screen.getByRole("status")).toBeInTheDocument();
  });

  it("shows the booking suggestion as advisory only", () => {
    renderPane({ bookingSuggested: true, onBookFromInbox: vi.fn() });
    // Still both actions, still no gate.
    expect(
      screen.getByRole("button", { name: /Available appointments/ }),
    ).toBeEnabled();
    expect(screen.getByRole("button", { name: /Book appointments/i })).toBeEnabled();
  });

  it("shows the next appointment, then Another appointment with both rows", async () => {
    const user = userEvent.setup();
    const onViewBooking = vi.fn();
    renderPane({
      onBookFromInbox: vi.fn(),
      onViewBooking,
      todayStr: "2026-08-17",
      dogSizeById: { d1: "small" },
      upcomingBookings: [
        { id: "b1", date: "2026-08-17", slot: "10:00", service: "full-groom", status: "Booked", dogId: "d1", dogName: "Alfie" },
      ],
    });
    expect(screen.getByText("Today · 10:00")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Another appointment" })).toBeInTheDocument();
    const offer = screen.getByRole("button", { name: /Available appointments/ });
    expect(offer).toHaveTextContent(/Find suitable times to suggest to customer/);
    expect(offer.className).toContain("min-h-16");
    await user.click(screen.getByRole("button", { name: "View appointment" }));
    expect(onViewBooking).toHaveBeenCalledWith(expect.objectContaining({ id: "b1" }));
  });

  it("makes Available appointments the primary button when nothing is booked", () => {
    renderPane({ onBookFromInbox: vi.fn() });
    expect(screen.getByText("No upcoming appointment")).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Another appointment" })).not.toBeInTheDocument();
    const offer = screen.getByRole("button", { name: "Available appointments" });
    expect(offer.className).toContain("w-full");
    expect(screen.getByRole("button", { name: /Book appointments/ })).toBeInTheDocument();
  });
});
