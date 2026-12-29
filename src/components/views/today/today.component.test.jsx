// Integration tests for the /today page: the header, the stack of cards the
// page composes, the actions each card opens, and every write the page can
// make — including the ones that must NOT happen when a save fails.
//
// Time ordering is unit-tested in src/engine/dayStack.test.ts and action
// legality in src/engine/salonBoard.test.ts; the stack's own rendering and
// disclosure contract in stack/dayStack.component.test.jsx. This file is about
// the page: that the right handler runs with the right payload, and that the
// safeguards hold.
import { useState } from "react";
import { act, render, screen, fireEvent, within, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, it, expect, vi } from "vitest";
import { MemoryRouter, useLocation } from "react-router-dom";
import { ToastProvider } from "../../../contexts/ToastContext.jsx";
import { TodayHeader } from "./TodayHeader.jsx";
import { AvailabilityModal } from "./AvailabilityModal.jsx";
import { TodayView } from "../TodayView.jsx";
import { BOOKING_STATUS } from "../../../constants/index";

// The delivery-failure store, controllable per test. Empty by default, which is
// what the real store holds under test (it never fetches offline).
const liveFailures = new Map();
vi.mock("../../../supabase/hooks/useDeliveryFailures", async (importOriginal) => ({
  ...(await importOriginal()),
  useLiveFailuresByBooking: () => liveFailures,
  useBookingDeliveryFailure: (id) => liveFailures.get(id) ?? null,
}));

const refreshTerminal = vi.fn(async () => {});
vi.mock("../../../supabase/hooks/useSquareTerminal", async (importOriginal) => {
  const real = await importOriginal();
  return { ...real, useSquareTerminal: (options) => ({ ...real.useSquareTerminal(options), refresh: refreshTerminal }) };
});

const todoStore = { todos: [], loading: false, error: null };
vi.mock("../../../supabase/hooks/useTodos", () => ({ useTodos: () => todoStore }));

const noop = () => {};

// The page tests run at the desktop breakpoint. The stack renders one way at
// every width; the breakpoint only matters to the header.
beforeEach(() => {
  vi.stubGlobal("matchMedia", (query) => ({
    matches: /min-width: (768|1024)px/.test(query),
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
  liveFailures.clear();
  Object.assign(todoStore, { todos: [], loading: false, error: null });
  // Lifting a card pushes a jsdom history entry naming it; do not carry it on.
  window.history.replaceState(null, "", window.location.href);
});

const selectedBooking = {
  id: "b-selected",
  dogName: "Jack",
  breed: "Cockapoo",
  service: "full-groom",
  size: "small",
  slot: "09:00",
  status: "Booked",
  payment: "Due at Pick-up",
  addons: [],
  priceOverride: null,
  _dogId: "d1",
  _ownerId: "h1",
  owner: "David Law",
  _bookingDate: "2026-07-16",
};

const selectedViewProps = {
  selectedDateObj: new Date(2026, 6, 16),
  selectedDateStr: "2026-07-16",
  onOpenDatePicker: noop,
  onOpenDog: noop,
  onOpenHuman: noop,
  bookingsByDate: { "2026-07-16": [selectedBooking] },
  bookingsLoading: false,
  bookingsError: null,
  dogs: { d1: { id: "d1", name: "Jack", size: "small", _humanId: "h1" } },
  humans: { h1: { id: "h1", name: "David Law" } },
  daySettings: { "2026-07-16": { extraSlots: [], immediateSlots: [] } },
  dayOpenState: { "2026-07-16": false },
  isOnline: true,
  onUpdateBooking: noop,
  onOpenBooking: noop,
  onNewBooking: noop,
  onSendCollection: noop,
  toggleImmediateSlot: noop,
  onRefresh: noop,
};

function LocationProbe() {
  const location = useLocation();
  return <output aria-label="Current route">{`${location.pathname}${location.search}`}</output>;
}

function renderToday(props = {}) {
  return render(
    <MemoryRouter initialEntries={["/today?date=2026-07-16"]}>
      <ToastProvider>
        <TodayView {...selectedViewProps} {...props} />
        <LocationProbe />
      </ToastProvider>
    </MemoryRouter>,
  );
}

/** The dog's card, and the strip button that lifts it out of the stack. */
function card(id = "b-selected") {
  return document.querySelector(`[data-booking-id="${id}"]`);
}
function head(id = "b-selected") {
  return card(id).querySelector("[data-stack-head]");
}

/** The one gesture the whole page rests on: find the dog, lift the dog out. */
function openDog(id = "b-selected") {
  const button = head(id);
  if (button.getAttribute("aria-expanded") !== "true") fireEvent.click(button);
  return card(id);
}

/** An action or chain button inside the open card, named "<label> — <dog>". */
function action(label, dogName = "Jack") {
  return screen.getByLabelText(`${label} — ${dogName}`);
}

describe("day overview and closing checks", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-07-16T10:00:00+01:00"));
  });

  function day(rows, props = {}) {
    return renderToday({
      bookingsByDate: { "2026-07-16": rows },
      dayOpenState: { "2026-07-16": true },
      ...props,
    });
  }

  const collected = {
    ...selectedBooking, status: BOOKING_STATUS.COMPLETED, priceOverride: 40.75,
    payment: "Deposit Paid", depositAmount: 10,
  };

  it("separates appointment, deposit and final payment in collected details", () => {
    day([{ ...collected, payment: "Paid in Full", priceOverride: 60, depositAmount: 15, paidAmount: 45, paymentMethod: "cash" }]);
    const row = document.querySelector("[data-collected-row]");
    expect(row).toHaveTextContent("Price £60 · Deposit £15");
    expect(row).toHaveTextContent("£45 cash");
    expect(document.querySelector("[data-collected-summary] summary")).toHaveTextContent("Balances recorded £45");
  });

  it("distinguishes a recorded balance from a missing legacy receipt after handover", () => {
    day([{ ...collected, payment: "Paid in Full", depositAmount: null, paidAmount: null }]);
    const row = document.querySelector("[data-collected-row]");
    expect(row).toHaveTextContent("Payment not known");
    expect(row).not.toHaveTextContent("£0");
    expect(document.querySelector("[data-collected-summary] summary")).toHaveTextContent("Check payment");
  });

  it("does not flag a fully covered booking as owing money", () => {
    day([{ ...collected, priceOverride: 60, depositAmount: 60 }]);
    expect(document.querySelector("[data-collected-row]")).toHaveTextContent("£0 balance · deposit covers price");
    expect(document.querySelector("[data-collected-owed]")).toBeNull();
  });

  it("matches each total to its dogs, retaining the collected balance and excluding no-shows", () => {
    day([
      collected,
      { ...selectedBooking, id: "arrived", slot: "08:30", status: BOOKING_STATUS.ARRIVED, priceOverride: 20 },
      { ...selectedBooking, id: "ready", slot: "08:00", status: BOOKING_STATUS.READY_FOR_COLLECTION, payment: "Paid in Full" },
      { ...selectedBooking, id: "late", slot: "09:30" },
      { ...selectedBooking, id: "next", slot: "10:30" },
      { ...selectedBooking, id: "absent", slot: "07:30", status: BOOKING_STATUS.NO_SHOW },
    ]);

    expect(head()).toHaveTextContent("£30.75 due");
    expect(document.querySelector("[data-collected-owed]")).toHaveTextContent("£30.75 owed");
    for (const [label, ids] of [
      ["5 booked", ["ready", "arrived", "b-selected", "late", "next"]],
      ["2 here", ["ready", "arrived"]],
      ["1 ready", ["ready"]],
      // The tile counts every balance still owed, as the cards do, not only
      // the dogs that have arrived: "£0 due" above a "£42 due" card confused.
      ["£134.75 due", ["arrived", "b-selected", "late", "next"]],
      ["1 late", ["late"]],
      ["4 outstanding payments", ["arrived", "b-selected", "late", "next"]],
    ]) {
      fireEvent.click(screen.getByRole("button", { name: "Highlight " + label }));
      const visible = [...document.querySelectorAll("[data-stack-card].opacity-100")];
      expect(visible.map((row) => row.dataset.bookingId)).toEqual(ids);
      expect(card("absent")).toHaveClass("opacity-50");
    }
  });

  it("includes bookings awaiting a status correction in the booked total and highlight", () => {
    day([collected, { ...selectedBooking, id: "unknown", status: "Unrecognised" }]);
    fireEvent.click(screen.getByRole("button", { name: "Highlight 2 booked" }));
    expect(screen.getByRole("alert")).toHaveAttribute("data-highlighted", "true");
    expect(screen.queryByText("All caught up")).not.toBeInTheDocument();
  });

  it("keeps an unknown payment open for review without guessing an amount", () => {
    day([{ ...collected, payment: "Legacy" }]);
    expect(head()).toHaveTextContent("Payment not known");
    expect(screen.getByRole("button", { name: "Highlight Check payment" })).toBeEnabled();
    expect(document.querySelector("[data-collected-summary]")).toHaveTextContent("Check payment");
    expect(screen.getByRole("button", { name: "Highlight 1 outstanding payment" })).toBeEnabled();
    expect(screen.queryByText("All caught up")).not.toBeInTheDocument();
  });

  it("starts a fresh booking for a collected dog without carrying over its invoice or time", () => {
    const onNewBooking = vi.fn();
    day([{ ...collected, payment: "Paid in Full" }], { onNewBooking });
    expect(screen.getByText("All caught up")).toBeVisible();
    openDog();
    fireEvent.click(screen.getByRole("button", { name: "Rebook Jack" }));
    expect(onNewBooking).toHaveBeenCalledWith({
      dateStr: "", slot: "", initialHumanId: "h1", initialDogId: "d1", initialService: "full-groom", initialAddons: [],
    });
  });

  it.each([true, false])("opens the shared to-do list for unresolved tasks, empty day %s", async (empty) => {
    todoStore.todos = [{ id: "a", done: false, text: "Check towels" }, { id: "b", done: true, text: "Check shampoo" }];
    day(empty ? [] : [collected]);
    fireEvent.click(screen.getByRole("button", { name: "1 unresolved task" }));
    expect(await screen.findByRole("dialog", { name: "To-Do List" })).toHaveTextContent("Check towels");
    expect(screen.queryByText("All caught up")).not.toBeInTheDocument();
  });

  it.each([
    [{ loading: true }, "Checking tasks…"],
    [{ error: "Unavailable" }, "Couldn’t check the to-do list."],
  ])("withholds the all-clear while task state is unknown", (state, message) => {
    Object.assign(todoStore, state);
    day([{ ...collected, payment: "Paid in Full" }]);
    expect(screen.getByText(message)).toBeVisible();
    expect(screen.queryByText("All caught up")).not.toBeInTheDocument();
  });
});

describe("household arrivals", () => {
  const first = { ...selectedBooking, priceOverride: 42.35, payment: "Deposit Paid", depositAmount: 10 };
  const second = { ...selectedBooking, id: "b-second", _dogId: "d2", dogName: "Fern", priceOverride: 37.2 };
  const paid = {
    ...selectedBooking, id: "b-paid", dogName: "Moss", _dogId: "d3",
    status: BOOKING_STATUS.COMPLETED, payment: "Paid in Full", paymentMethod: "cash", paidAmount: 35,
  };
  const later = { ...second, id: "b-later", slot: "10:00" };
  const other = { ...second, id: "b-other", _ownerId: "h2", dogName: "River", _dogId: "d4" };

  function renderHousehold({ bookings = [first, second, paid, other, later], rejectId } = {}) {
    const rows = new Map(bookings.map((booking) => [booking.id, booking]));
    function StoredDay() {
      const [day, setDay] = useState(bookings);
      return <TodayView {...selectedViewProps}
        bookingsByDate={{ "2026-07-16": day }}
        dayOpenState={{ "2026-07-16": true }}
        dogs={{
          d1: { ...selectedViewProps.dogs.d1, breed: "Cockapoo", alerts: ["Bites / Nips"] },
          d2: { id: "d2", name: "Fern", breed: "Whippet", _humanId: "h1", alerts: ["Sensitive paws"] },
        }}
        humans={{ h1: { id: "h1", fullName: "David Law", phone: "07700 900123" } }}
        onUpdateBooking={async (booking) => {
          if (booking.id === rejectId) return false;
          // Apply only the fields sent to the row writer, just as the app does.
          const updated = { ...rows.get(booking.id) };
          for (const field of booking._changedFields) updated[field] = booking[field];
          rows.set(booking.id, updated);
          setDay([...rows.values()]);
          return updated;
        }}
      />;
    }
    render(<MemoryRouter><ToastProvider><StoredDay /></ToastProvider></MemoryRouter>);
    return rows;
  }

  it("groups only the same owner and slot, with per-dog safety and individual check-in", async () => {
    const rows = renderHousehold({ bookings: [first, second, other, later] });
    expect(head()).toHaveTextContent("09:00 Jack & Fern");
    expect(head()).toHaveTextContent("Jack · Cockapoo · Full Groom");
    expect(head()).toHaveTextContent("Fern · Whippet · Full Groom");
    expect(head()).toHaveTextContent("£32.35 due");
    expect(head()).toHaveTextContent("£37.20 due");
    expect(head()).toHaveTextContent("Sensitive paws");
    expect(head()).toHaveTextContent("Bites / Nips");
    expect(document.querySelectorAll("[data-stack-card]")).toHaveLength(3);
    expect(card("b-other")).toBeInTheDocument();
    expect(card("b-later")).toBeInTheDocument();
    openDog();
    expect(head()).not.toHaveTextContent("Bites / Nips");
    expect(screen.getByRole("heading", { name: "Safety for Jack" })).toBeVisible();
    expect(screen.getByRole("heading", { name: "Safety for Fern" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Fern's file" })).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Check in Fern" }));
    await waitFor(() => expect(rows.get("b-second").status).toBe(BOOKING_STATUS.ARRIVED));
    expect(rows.get(first.id).status).toBe(BOOKING_STATUS.BOOKED);
    expect(rows.get(later.id).status).toBe(BOOKING_STATUS.BOOKED);
  });

  it("checks in both eligible dogs and can undo both without moving their card", async () => {
    const rows = renderHousehold();
    const order = () => Array.from(document.querySelectorAll("[data-stack-card]"), (el) => el.dataset.bookingId);
    const before = order();
    openDog();
    fireEvent.click(screen.getByRole("button", { name: "Check in both" }));
    await screen.findByText("2 dogs checked in");
    expect(rows.get(first.id).status).toBe(BOOKING_STATUS.ARRIVED);
    expect(rows.get(second.id).status).toBe(BOOKING_STATUS.ARRIVED);
    expect(rows.get(paid.id).status).toBe(BOOKING_STATUS.COMPLETED);
    expect(order()).toEqual(before);
    fireEvent.click(screen.getByRole("button", { name: "Undo" }));
    await screen.findByText("Household check-in undone");
    expect(rows.get(first.id).status).toBe(BOOKING_STATUS.BOOKED);
    expect(rows.get(second.id).status).toBe(BOOKING_STATUS.BOOKED);
    expect(order()).toEqual(before);
  });

  it.each([undefined, second.id])("records the exact outstanding balances and handles a failed line (%s)", async (rejectId) => {
    const rows = renderHousehold({ rejectId });
    openDog();
    fireEvent.click(screen.getByRole("button", { name: "Take £69.55 payment" }));
    const dialog = within(screen.getByRole("dialog"));
    expect(dialog.getByText("£32.35")).toBeVisible();
    expect(dialog.getByText("£37.20")).toBeVisible();
    expect(dialog.queryByText("Moss")).not.toBeInTheDocument();
    fireEvent.click(dialog.getByRole("radio", { name: "Card" }));
    fireEvent.click(dialog.getByRole("button", { name: "Record £69.55 payment" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(rows.get(first.id)).toMatchObject({
      payment: "Paid in Full", paymentMethod: "card", paidAmount: 32.35, depositAmount: 10,
      status: BOOKING_STATUS.BOOKED,
    });
    expect(rows.get(paid.id)).toEqual(paid);
    if (rejectId) {
      expect(rows.get(second.id)).toEqual(second);
      expect(screen.getByText(/Payment could not be recorded for Fern\./, { selector: "p" })).toBeVisible();
      expect(screen.queryByRole("button", { name: "Take £37.20 payment" })).not.toBeInTheDocument();
    } else {
      expect(rows.get(second.id)).toMatchObject({ payment: "Paid in Full", paymentMethod: "card", paidAmount: 37.2 });
    }
  });
});

describe("the day stack page — a closed day with bookings", () => {
  it("keeps a live booking on the stack, red and flagged, with a banner counting it", () => {
    renderToday();

    expect(screen.getByTestId("today-rearrange-banner")).toHaveTextContent(
      "Salon closed — 1 booking needs to be rearranged",
    );
    expect(card()).toHaveAttribute("data-status-key", "rearrange");
    expect(within(card()).getByText("Needs to be rearranged")).toBeInTheDocument();
    // The flag replaces the status pill, so the two never fight for the strip.
    expect(within(card()).queryByText("Expected")).not.toBeInTheDocument();
  });

  it("does not flag a visit that already finished", () => {
    renderToday({
      bookingsByDate: { "2026-07-16": [{ ...selectedBooking, status: "Completed" }] },
    });

    expect(screen.queryByTestId("today-rearrange-banner")).not.toBeInTheDocument();
    // A finished visit has left the stack for the collected summary, so there
    // is no card for the flag to land on.
    expect(document.querySelector('[data-status-key="rearrange"]')).toBeNull();
  });

  it("flags nothing on an open day", () => {
    renderToday({ dayOpenState: { "2026-07-16": true } });

    expect(screen.queryByTestId("today-rearrange-banner")).not.toBeInTheDocument();
    expect(card()).toHaveAttribute("data-status-key", "expected");
  });
});

describe("the day stack page — selected-date operations", () => {
  it("uses the selected closed date for the heading, and points the empty state at the next open day", async () => {
    const onSelectDate = vi.fn();
    renderToday({ bookingsByDate: { "2026-07-16": [] }, onSelectDate });

    expect(screen.getByRole("button", { name: "Thursday 16 July — choose a different date" })).toBeInTheDocument();
    expect(screen.getByText("Salon closed")).toBeInTheDocument();
    // Closed implies online booking is closed; it is not said twice.
    expect(screen.queryByText("Online booking closed")).not.toBeInTheDocument();
    // Nothing on the day to be "on track" about.
    expect(screen.queryByText("Everything's on track")).not.toBeInTheDocument();
    expect(screen.queryByText("No bookings on this date")).not.toBeInTheDocument();

    // Thursday → the next default-open day is Monday 20 July.
    const next = await screen.findByRole("region", { name: "Next open day" });
    expect(next).toHaveTextContent("Monday 20 July");
    fireEvent.click(within(next).getByRole("button", { name: "Go to Monday 20 July" }));
    expect(onSelectDate).toHaveBeenCalledTimes(1);
    const picked = onSelectDate.mock.calls[0][0];
    expect([picked.getFullYear(), picked.getMonth(), picked.getDate(), picked.getHours()]).toEqual([2026, 6, 20, 12]);
  });

  it("steps one day either side of the selected date, and only offers Back to today away from today", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-07-14T09:00:00+01:00"));
    const onSelectDate = vi.fn();
    renderToday({ onSelectDate });

    const ymd = (date) => [date.getFullYear(), date.getMonth() + 1, date.getDate()];
    fireEvent.click(screen.getByRole("button", { name: "Previous day" }));
    fireEvent.click(screen.getByRole("button", { name: "Next day" }));
    fireEvent.click(screen.getByRole("button", { name: "Back to today" }));
    expect(onSelectDate.mock.calls.map(([date]) => ymd(date))).toEqual([
      [2026, 7, 15],
      [2026, 7, 17],
      [2026, 7, 14],
    ]);
  });

  it("offers Manage availability, by that name, on an open today with free slots and no bookings", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-07-14T08:00:00+01:00"));
    renderToday({
      selectedDateObj: new Date(2026, 6, 14),
      selectedDateStr: "2026-07-14",
      bookingsByDate: { "2026-07-14": [] },
      daySettings: { "2026-07-14": { extraSlots: [], immediateSlots: [] } },
      dayOpenState: { "2026-07-14": true },
    });

    expect(screen.queryByRole("button", { name: "Back to today" })).not.toBeInTheDocument();
    const empty = screen.getByRole("region", { name: "No bookings" });
    expect(empty).toHaveTextContent("No bookings today");
    fireEvent.click(within(empty).getByRole("button", { name: "Manage availability" }));
    expect(screen.getByRole("heading", { name: "Manage availability" })).toBeInTheDocument();
  });

  it("shows every dog's strip, timing included, and an attention segment lifts nothing", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-07-16T10:00:00+01:00"));
    const arrived = {
      ...selectedBooking,
      id: "b-arrived",
      dogName: "Bella",
      slot: "08:30",
      status: "Arrived",
      checkedInAt: "2026-07-16T07:35:00Z",
    };
    const late = { ...selectedBooking, id: "b-late", dogName: "Max", slot: "09:00" };
    renderToday({
      bookingsByDate: { "2026-07-16": [arrived, late] },
      dayOpenState: { "2026-07-16": true },
    });

    // The lateness is in the strip, the part of a card the stack never covers.
    expect(head("b-late").querySelector("[data-stack-timing]")).toHaveTextContent("late");

    fireEvent.click(screen.getByRole("button", { name: /^Highlight 1 late/ }));
    expect(head("b-late")).toHaveAttribute("aria-expanded", "false");
    expect(card("b-late")).toHaveAttribute("data-lifted", "false");
    expect(document.querySelectorAll("[data-in-pile='true']")).toHaveLength(0);
  });

  it("makes Manage availability say a closed day can't be booked, and offer nothing that would fail", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-07-16T07:00:00+01:00"));
    renderToday({ bookingsByDate: { "2026-07-16": [] } });

    fireEvent.click(screen.getByRole("button", { name: /^Manage availability/ }));
    const dialog = screen.getByRole("dialog");
    const note = within(dialog).getByRole("note");
    expect(note).toHaveTextContent("The salon is closed today, so it can't be booked.");
    expect(note).toHaveTextContent("reopen the day from the Bookings calendar first");
    // Put online would change nothing for customers (calendar_closed), and
    // Book in would end at NewBookingModal's "We're closed that day".
    expect(within(dialog).queryByRole("button", { name: /online|offline/i })).not.toBeInTheDocument();
    expect(within(dialog).queryByRole("button", { name: "Book in" })).not.toBeInTheDocument();
    expect(within(dialog).queryByText("Online slots let customers book themselves", { exact: false })).not.toBeInTheDocument();
  });

  it("does not offer Manage availability on an open past date", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-07-20T08:00:00+01:00"));
    renderToday({
      bookingsByDate: { "2026-07-16": [] },
      dayOpenState: { "2026-07-16": true },
    });

    const empty = screen.getByRole("region", { name: "No bookings" });
    expect(empty).toHaveTextContent("No bookings on this date");
    expect(within(empty).queryByRole("button")).not.toBeInTheDocument();
  });

  it("shows a no-show as its own card, with no status-fix alert and no empty-day message", () => {
    // A day whose only booking is a no-show is not an empty day, and a
    // no-show is not a broken status. Before audit N-34 the alert fired on
    // every no-show; the stack must still show the card so a mistaken mark
    // can be corrected.
    renderToday({
      bookingsByDate: {
        "2026-07-16": [{ ...selectedBooking, status: "No-show", cancelReason: "No-show" }],
      },
    });

    expect(card()).not.toBeNull();
    expect(screen.queryByText(/needs? (its|their) status fixed/)).toBeNull();
    expect(screen.queryByText("No bookings on this date")).toBeNull();
  });

  it("offers only the next care outcome, and keeps payment independent of it", () => {
    const confirm = vi.spyOn(window, "confirm");
    renderToday({
      bookingsByDate: { "2026-07-16": [{ ...selectedBooking, status: "Ready for collection" }] },
    });

    openDog();
    expect(screen.queryByLabelText(/^Mark ready/)).not.toBeInTheDocument();
    // Collection and the balance belong to the check-out chain, not the list.
    expect(action("Card £42")).toBeInTheDocument();

    fireEvent.click(action("Open full invoice"));
    expect(confirm).not.toHaveBeenCalled();
    expect(screen.getByRole("heading", { name: "Invoice · Jack" })).toBeInTheDocument();
  });

  it("opens collection messaging only after Ready actually saves", async () => {
    let resolveSave;
    const onUpdateBooking = vi.fn(() => new Promise((resolve) => { resolveSave = resolve; }));
    const onSendCollection = vi.fn();
    const confirm = vi.spyOn(window, "confirm");
    renderToday({
      bookingsByDate: { "2026-07-16": [{ ...selectedBooking, status: "Arrived" }] },
      onUpdateBooking,
      onSendCollection,
    });

    openDog();
    fireEvent.click(action("Mark ready"));

    await waitFor(() => expect(onUpdateBooking).toHaveBeenCalledTimes(1));
    expect(onSendCollection).not.toHaveBeenCalled();
    expect(onUpdateBooking).toHaveBeenCalledWith(
      expect.objectContaining({
        id: "b-selected",
        status: "Ready for collection",
        _skipCollectionPrompt: true,
      }),
      "2026-07-16",
      "2026-07-16",
    );

    await act(async () => resolveSave({ id: "b-selected", status: "Ready for collection" }));
    expect(onSendCollection).toHaveBeenCalledWith(
      expect.objectContaining({ id: "b-selected", status: "Ready for collection" }),
    );
    expect(confirm).not.toHaveBeenCalled();
  });

  it("does not open collection messaging when Ready fails to save", async () => {
    const onUpdateBooking = vi.fn().mockResolvedValue(null);
    const onSendCollection = vi.fn();
    renderToday({
      bookingsByDate: { "2026-07-16": [{ ...selectedBooking, status: "Arrived" }] },
      onUpdateBooking,
      onSendCollection,
    });

    openDog();
    fireEvent.click(action("Mark ready"));

    await waitFor(() => expect(onUpdateBooking).toHaveBeenCalledTimes(1));
    expect(onSendCollection).not.toHaveBeenCalled();
  });

  it("leaves the dog where it was and offers an action-specific retry when a write fails", async () => {
    const onUpdateBooking = vi.fn()
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce(selectedBooking);
    // An open day: on the (default) closed fixture the card carries the red
    // "Needs to be rearranged" flag in place of the status word.
    renderToday({ onUpdateBooking, dayOpenState: { "2026-07-16": true } });

    openDog();
    fireEvent.click(action("Check in"));

    expect(await screen.findByRole("alert")).toHaveTextContent("Check-in could not be saved.");
    // Still Expected: a dog never appears to move when the save did not land.
    expect(within(card()).getByText("Expected")).toBeInTheDocument();
    expect(card()).toHaveAttribute("data-status-key", "expected");

    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    await waitFor(() => expect(onUpdateBooking).toHaveBeenCalledTimes(2));
  });

  it("marks the dog busy while its write is in flight", async () => {
    let resolveSave;
    const onUpdateBooking = vi.fn(() => new Promise((resolve) => { resolveSave = resolve; }));
    renderToday({
      bookingsByDate: { "2026-07-16": [{ ...selectedBooking, status: "Arrived" }] },
      onUpdateBooking,
    });

    openDog();
    fireEvent.click(action("Mark ready"));
    expect(action("Mark ready")).toHaveAttribute("aria-busy", "true");

    await act(async () => resolveSave({ id: "b-selected", status: "Ready for collection" }));
    expect(action("Mark ready")).not.toHaveAttribute("aria-busy");
  });

  it("offers Undo on an ordinary workflow move and sends the dog back", async () => {
    const onUpdateBooking = vi.fn()
      .mockResolvedValueOnce({ ...selectedBooking, status: "Arrived" })
      .mockResolvedValueOnce({ ...selectedBooking, status: "Booked" });
    renderToday({ onUpdateBooking });

    openDog();
    fireEvent.click(action("Check in"));
    await waitFor(() => expect(onUpdateBooking).toHaveBeenCalledTimes(1));

    fireEvent.click(await screen.findByRole("button", { name: "Undo" }));
    await waitFor(() => expect(onUpdateBooking).toHaveBeenCalledTimes(2));
    expect(onUpdateBooking).toHaveBeenLastCalledWith(
      expect.objectContaining({
        id: "b-selected",
        status: "Booked",
        _skipCollectionPrompt: true,
      }),
      "2026-07-16",
      "2026-07-16",
    );
    expect(await screen.findByText("Jack moved back to arriving")).toBeInTheDocument();
  });

  it("takes the balance through the check-out chain in one press, as one write", async () => {
    const onUpdateBooking = vi.fn().mockResolvedValue(true);
    renderToday({
      bookingsByDate: { "2026-07-16": [{ ...selectedBooking, status: "Ready for collection" }] },
      onUpdateBooking,
    });

    openDog();
    fireEvent.click(action("Card £42"));
    await waitFor(() => expect(onUpdateBooking).toHaveBeenCalledTimes(1));
    expect(onUpdateBooking).toHaveBeenCalledWith(
      expect.objectContaining({
        id: "b-selected",
        status: "Completed",
        payment: "Paid in Full",
        paymentMethod: "card",
        paidAmount: 42,
        _skipCollectionPrompt: true,
      }),
      "2026-07-16",
      "2026-07-16",
    );
  });

  it("looks for a payment on the Terminal when the save is refused, so staff see why", async () => {
    refreshTerminal.mockClear();
    const onUpdateBooking = vi.fn().mockResolvedValue(null);
    renderToday({
      bookingsByDate: { "2026-07-16": [{ ...selectedBooking, status: "Ready for collection" }] },
      onUpdateBooking,
    });

    openDog();
    fireEvent.click(action("Cash £42"));
    await waitFor(() => expect(refreshTerminal).toHaveBeenCalledTimes(1));
  });

  it("records a changed amount, such as a tip, as the amount taken", async () => {
    const onUpdateBooking = vi.fn().mockResolvedValue(true);
    renderToday({
      bookingsByDate: { "2026-07-16": [{ ...selectedBooking, status: "Ready for collection" }] },
      onUpdateBooking,
    });

    openDog();
    fireEvent.click(action("Change amount"));
    fireEvent.click(action("+£5"));
    fireEvent.click(action("Cash £47"));
    await waitFor(() => expect(onUpdateBooking).toHaveBeenCalledTimes(1));
    expect(onUpdateBooking).toHaveBeenCalledWith(
      expect.objectContaining({ payment: "Paid in Full", paymentMethod: "cash", paidAmount: 47, status: "Completed" }),
      "2026-07-16",
      "2026-07-16",
    );
  });

  // Confirmation happens automatically from reminder replies, so the card
  // offers no Confirm, Unconfirm or Reconfirmed. The hook still handles those
  // actions (pinned in useBookingActions.component.test.tsx); the card does
  // not present them.
  it("offers no Confirm, Unconfirm or Reconfirmed button on any dog", () => {
    const unconfirmed = { ...selectedBooking, reminderState: "sent", confirmationChannel: "whatsapp" };
    const staffConfirmed = {
      ...selectedBooking,
      id: "b-staff",
      dogName: "Rolo",
      slot: "10:00",
      reminderState: "confirmed",
      reminderConfirmedAt: "2026-07-16T07:40:00Z",
      reminderConfirmedBy: "staff",
    };
    renderToday({ bookingsByDate: { "2026-07-16": [unconfirmed, staffConfirmed] } });
    for (const id of ["b-selected", "b-staff"]) {
      openDog(id);
      expect(screen.queryByLabelText(/^Confirm booking/)).not.toBeInTheDocument();
      expect(screen.queryByLabelText(/^Unconfirm booking/)).not.toBeInTheDocument();
      expect(screen.queryByLabelText(/^Reconfirmed/)).not.toBeInTheDocument();
      fireEvent.click(head(id));
    }
  });

  it("colours a dog by confirmation without adding a confirmation count to the header", () => {
    const awaitingReply = {
      ...selectedBooking, id: "b-asked", dogName: "Asked", slot: "09:00",
      reminderState: "sent", confirmationChannel: "whatsapp",
    };
    const reminderFailed = {
      ...selectedBooking, id: "b-failed", dogName: "Failed", slot: "09:30",
      reminderState: "none", confirmationChannel: "whatsapp",
    };
    const replied = {
      ...selectedBooking, id: "b-replied", dogName: "Replied", slot: "10:00",
      reminderState: "confirmed", reminderConfirmedAt: "2026-07-15T19:00:00Z",
    };
    const notYetAsked = {
      ...selectedBooking, id: "b-quiet", dogName: "Quiet", slot: "10:30", reminderState: "none",
    };
    liveFailures.set("b-failed", [{ trigger_type: "reminder", human_id: "h1", channel: "whatsapp" }]);
    renderToday({
      bookingsByDate: { "2026-07-16": [awaitingReply, reminderFailed, replied, notYetAsked] },
      dayOpenState: { "2026-07-16": true },
    });

    expect(card("b-asked")).toHaveAttribute("data-status-key", "unconfirmed");
    // A reminder that never reached the owner needs chasing just the same, and
    // since 24 November 2026 the card says why (owner decision).
    expect(card("b-failed")).toHaveAttribute("data-status-key", "reminderFailed");
    expect(within(card("b-failed")).getByText("Reminder failed")).toBeInTheDocument();
    expect(head("b-failed").querySelector("[data-undelivered]")).toHaveTextContent("Reminder not delivered");
    expect(card("b-replied")).toHaveAttribute("data-status-key", "confirmed");
    expect(card("b-quiet")).toHaveAttribute("data-status-key", "expected");
    expect(within(card("b-asked")).getByText("Unconfirmed")).toBeInTheDocument();

    expect(screen.getByRole("region", { name: "Day status" })).not.toHaveTextContent(/to confirm/i);
  });

  it("uses one configured guide price for the header money, the card and the invoice", () => {
    renderToday({
      bookingsByDate: { "2026-07-16": [{ ...selectedBooking, status: "Ready for collection" }] },
      configPricing: { "full-groom": { small: 5000 } },
    });

    // One financial voice per surface: the strip says what is due right now,
    // the end-of-day facts carry the day total, the card wears its own balance.
    expect(screen.getByRole("button", { name: /Highlight £50 due/ })).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "End of day" })).toHaveTextContent("Expected appointment value £50");
    expect(within(card()).getByText("£50 due")).toBeInTheDocument();

    openDog();
    expect(action("Card £50")).toBeInTheDocument();
    fireEvent.click(action("Open full invoice"));
    expect(screen.getByRole("spinbutton", { name: "Base price" })).toHaveValue(50);
  });

  it("saves the invoice through the selected-date booking mutation", async () => {
    const onUpdateBooking = vi.fn().mockResolvedValue(true);
    renderToday({
      bookingsByDate: { "2026-07-16": [{ ...selectedBooking, status: "Ready for collection" }] },
      onUpdateBooking,
    });

    openDog();
    fireEvent.click(action("Open full invoice"));
    fireEvent.click(screen.getByRole("radio", { name: "Card" }));
    fireEvent.click(screen.getByRole("button", { name: "Save payment" }));

    await waitFor(() => expect(onUpdateBooking).toHaveBeenCalledTimes(1));
    expect(onUpdateBooking).toHaveBeenCalledWith(
      expect.objectContaining({
        id: "b-selected",
        payment: "Paid in Full",
        paymentMethod: "card",
        paidAmount: 42,
      }),
      "2026-07-16",
      "2026-07-16",
    );
  });

  it("uses the selected past date as the mutation fallback for legacy bookings", async () => {
    const onUpdateBooking = vi.fn().mockResolvedValue(true);
    renderToday({
      selectedDateObj: new Date(2026, 6, 13),
      selectedDateStr: "2026-07-13",
      bookingsByDate: { "2026-07-13": [{ ...selectedBooking, id: "b-past", _bookingDate: undefined }] },
      daySettings: { "2026-07-13": { extraSlots: [], immediateSlots: [] } },
      dayOpenState: { "2026-07-13": true },
      onUpdateBooking,
    });

    openDog("b-past");
    fireEvent.click(action("Check in"));
    await waitFor(() => expect(onUpdateBooking).toHaveBeenCalledTimes(1));
    expect(onUpdateBooking).toHaveBeenCalledWith(
      expect.objectContaining({ id: "b-past", status: "Arrived" }),
      "2026-07-13",
      "2026-07-13",
    );
  });

  it("routes booking details, the dog file, the human file and owner messaging", () => {
    const onOpenDog = vi.fn();
    const onOpenHuman = vi.fn();
    const onOpenBooking = vi.fn();
    renderToday({
      bookingsByDate: { "2026-07-16": [{ ...selectedBooking, status: "Ready for collection" }] },
      onOpenDog,
      onOpenHuman,
      onOpenBooking,
    });

    // The card stays lifted between presses — a pressed action never puts it back.
    openDog();
    fireEvent.click(action("Booking details"));
    expect(onOpenBooking).toHaveBeenCalledWith("b-selected");

    fireEvent.click(action("Jack's file"));
    expect(onOpenDog).toHaveBeenCalledWith("d1");

    fireEvent.click(action("David Law's file"));
    expect(onOpenHuman).toHaveBeenCalledWith("h1");

    fireEvent.click(action("WhatsApp David"));
    expect(screen.getByRole("status", { name: "Current route" })).toHaveTextContent("/inbox?human=h1");
  });

  it("shows a load failure without also claiming the date is empty", () => {
    const onRefresh = vi.fn();
    renderToday({
      bookingsByDate: { "2026-07-16": [] },
      bookingsError: new Error("load failed"),
      onRefresh,
    });

    expect(screen.getByText("Couldn't load bookings for this date.")).toBeInTheDocument();
    expect(screen.queryByText("No bookings on this date")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(onRefresh).toHaveBeenCalledTimes(1);
  });

  it("keeps the dogs on the stack when a refetch fails", () => {
    renderToday({ bookingsError: new Error("refetch failed") });

    expect(screen.getByText("Couldn't load bookings for this date.")).toBeInTheDocument();
    expect(head()).toBeInTheDocument();
    expect(screen.queryByText("No bookings on this date")).not.toBeInTheDocument();
  });

  it("highlights one reason's dogs in place, dimming the rest rather than hiding them", () => {
    const waiting = {
      ...selectedBooking,
      id: "b-action",
      dogName: "Ruby",
      _dogId: "d-action",
      status: "Ready for collection",
    };
    const calm = {
      ...selectedBooking,
      id: "b-calm",
      dogName: "Milo",
      _dogId: "d-calm",
      slot: "10:00",
      payment: "Paid in Full",
    };
    renderToday({
      bookingsByDate: { "2026-07-16": [waiting, calm] },
      dogs: {
        ...selectedViewProps.dogs,
        "d-action": { id: "d-action", name: "Ruby", size: "small", _humanId: "h1" },
        "d-calm": { id: "d-calm", name: "Milo", size: "small", _humanId: "h1" },
      },
    });

    // The strip names the reason with its count — no opaque total.
    const segment = screen.getByRole("button", { name: /Highlight 1 waiting/ });
    expect(segment).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(segment);

    const active = screen.getByRole("button", { name: "Stop highlighting 1 waiting for collection" });
    expect(active).toHaveAttribute("aria-pressed", "true");
    // Both dogs are still on the stack, in time order.
    expect(card("b-action")).toBeInTheDocument();
    expect(card("b-calm")).toBeInTheDocument();
    expect(card("b-calm").className).toMatch(/opacity-50/);
    expect(card("b-action").className).toMatch(/opacity-100/);
    expect(
      screen.getByText(/Highlighting 1 dog waiting to be collected/),
    ).toHaveAttribute("role", "status");

    fireEvent.click(active);
    expect(card("b-calm").className).toMatch(/opacity-100/);
  });


  it.each([
    ["past", "2026-07-13", new Date(2026, 6, 13)],
    ["future", "2026-07-16", new Date(2026, 6, 16)],
  ])("keeps %s dates free of live-day surfaces while the journey actions remain", (_label, dateStr, dateObj) => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-07-14T09:15:00Z"));
    const paid = {
      ...selectedBooking,
      id: `paid-${dateStr}`,
      slot: "10:30",
      payment: "Paid in Full",
      paymentMethod: "card",
      paidAmount: 42,
      _bookingDate: dateStr,
    };
    const awaiting = {
      ...selectedBooking,
      id: `awaiting-${dateStr}`,
      slot: "11:00",
      dogName: "Lucy",
      _dogId: "d-lucy",
      depositRequired: true,
      depositReference: "SDG-7K3M",
      depositDueBy: "2026-07-14T08:00:00Z",
      depositReceivedAt: null,
      _bookingDate: dateStr,
    };

    renderToday({
      selectedDateObj: dateObj,
      selectedDateStr: dateStr,
      bookingsByDate: { [dateStr]: [paid, awaiting] },
      dogs: {
        ...selectedViewProps.dogs,
        "d-lucy": { id: "d-lucy", name: "Lucy", size: "small", _humanId: "h1" },
      },
      daySettings: { [dateStr]: { extraSlots: [], immediateSlots: [] } },
      dayOpenState: { [dateStr]: true },
    });

    expect(screen.queryByText("Awaiting deposit")).not.toBeInTheDocument();
    expect(screen.queryByText("Everything's on track")).not.toBeInTheDocument();
    // A slot time on a browsed date is not a countdown: the card states the
    // time, and no live timing appears anywhere.
    expect(within(card(`paid-${dateStr}`)).getByText("10:30")).toBeInTheDocument();
    expect(head(`paid-${dateStr}`).getAttribute("aria-label")).not.toMatch(/late|away|waiting/);
    expect(card(`paid-${dateStr}`)).toHaveAttribute("data-urgent", "false");

    const endOfDay = screen.getByRole("group", { name: "End of day" });
    expect(endOfDay).toHaveTextContent("Capacity 2/14");
    expect(endOfDay).toHaveTextContent("Expected appointment value");
    expect(endOfDay).not.toHaveTextContent("Taken £42");
    expect(screen.getByText(/no receipt feed/)).toBeInTheDocument();

    openDog(`awaiting-${dateStr}`);
    expect(action("Check in", "Lucy")).toBeInTheDocument();
    expect(screen.queryByLabelText(/^Mark ready/)).not.toBeInTheDocument();
  });

  it("opens an awaiting-deposit booking by id", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-07-14T09:15:00Z"));
    const onOpenBooking = vi.fn();
    renderToday({
      selectedDateObj: new Date(2026, 6, 14),
      selectedDateStr: "2026-07-14",
      bookingsByDate: {
        "2026-07-14": [{
          ...selectedBooking,
          id: "awaiting-today",
          slot: "10:30",
          depositRequired: true,
          depositReference: "SDG-7K3M",
          depositDueBy: "2026-07-14T11:15:00Z",
          depositReceivedAt: null,
          _bookingDate: "2026-07-14",
        }],
      },
      daySettings: { "2026-07-14": { extraSlots: [], immediateSlots: [] } },
      dayOpenState: { "2026-07-14": true },
      onOpenBooking,
    });

    fireEvent.click(screen.getByRole("button", { name: /SDG-7K3M/ }));
    expect(onOpenBooking).toHaveBeenCalledWith("awaiting-today");
  });

  it("never moves the viewport on load", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-07-15T08:25:00+01:00"));
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;

    renderToday({
      selectedDateObj: new Date(2026, 6, 15),
      selectedDateStr: "2026-07-15",
      bookingsByDate: { "2026-07-15": [{ ...selectedBooking, id: "b-today", slot: "08:30", _bookingDate: "2026-07-15" }] },
      daySettings: { "2026-07-15": { extraSlots: [], immediateSlots: [] } },
      dayOpenState: { "2026-07-15": true },
    });

    expect(scrollIntoView).not.toHaveBeenCalled();
  });

  it("keeps the minute tick from moving the viewport and updates the card's timing live", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-07-15T09:25:00+01:00"));
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;

    renderToday({
      selectedDateObj: new Date(2026, 6, 15),
      selectedDateStr: "2026-07-15",
      bookingsByDate: { "2026-07-15": [{ ...selectedBooking, id: "b-today", slot: "08:30", _bookingDate: "2026-07-15" }] },
      daySettings: { "2026-07-15": { extraSlots: [], immediateSlots: [] } },
      dayOpenState: { "2026-07-15": true },
    });

    // The timing line is part of the card's one spoken sentence.
    const timing = () => head("b-today").getAttribute("aria-label");
    expect(timing()).toContain("55 min late");
    await act(() => vi.advanceTimersByTimeAsync(60_000));
    expect(timing()).toContain("56 min late");
    expect(scrollIntoView).not.toHaveBeenCalled();
  });
});

describe("TodayHeader", () => {
  it("keeps the date picker and availability together above the salon status", () => {
    const onOpenDatePicker = vi.fn();
    render(
      <TodayHeader
        dateLabel="Tuesday 14 July"
        dogsBooked={11}
        isDayOpen
        isToday
        onOpenDatePicker={onOpenDatePicker}
        onManageAvailability={vi.fn()}
      />,
    );

    expect(screen.getByRole("heading", { name: "Today" })).toHaveClass("sr-only");
    fireEvent.click(screen.getByRole("button", { name: "Tuesday 14 July — choose a different date" }));
    expect(onOpenDatePicker).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "Manage availability — No online slots today" })).toBeInTheDocument();
    const status = screen.getByRole("region", { name: "Day status" });
    expect(status).toHaveTextContent("Salon open");
    expect(status).toHaveTextContent("No online slots today");
    expect(within(status).queryByRole("group", { name: "Needs attention" })).not.toBeInTheDocument();
  });

  it("announces an over-cap day in coral — the only state where capacity is actionable", () => {
    render(
      <TodayHeader
        dateLabel="Tuesday 14 July"
        dogsBooked={15}
        capacityTotal={14}
        isDayOpen
        isToday
        onOpenDatePicker={noop}
        onManageAvailability={noop}
      />,
    );

    const overCap = screen.getByText(/over the daily cap/);
    expect(overCap).toHaveTextContent("15/14 over the daily cap");
    expect(overCap).toHaveClass("text-brand-coral-text");
  });

  it("keeps the date and Availability on one line on phones, with a date that fits", () => {
    // Audit N-06: the full date ("Wednesday 18 November") wrapped Availability
    // onto its own line on phones. Phones now show a short weekday, and the
    // narrowest phones a short month too; the button keeps the full date.
    render(
      <TodayHeader
        dateLabel="Wednesday 18 November"
        dateLabelShort="Wed 18 November"
        dateLabelNarrow="Wed 18 Nov"
        dogsBooked={0}
        isDayOpen
        onOpenDatePicker={noop}
        onManageAvailability={noop}
      />,
    );
    const dateButton = screen.getByRole("button", { name: "Wednesday 18 November — choose a different date" });
    expect(screen.getByText("Wed 18 Nov")).toHaveClass("min-[360px]:hidden");
    expect(screen.getByText("Wed 18 November")).toHaveClass("hidden", "min-[360px]:inline", "sm:hidden");
    expect(screen.getByText("Wednesday 18 November")).toHaveClass("hidden", "sm:inline");
    // One line on phones; the row may wrap again from the sm breakpoint up.
    expect(dateButton.parentElement.parentElement).toHaveClass("flex-nowrap", "sm:flex-wrap");
  });

  it("puts day arrows beside the date, switching phones to the short date so the line still fits", () => {
    const onPreviousDay = vi.fn();
    const onNextDay = vi.fn();
    render(
      <TodayHeader
        dateLabel="Wednesday 18 November"
        dateLabelShort="Wed 18 November"
        dateLabelNarrow="Wed 18 Nov"
        dogsBooked={0}
        isDayOpen
        isToday
        onOpenDatePicker={noop}
        onPreviousDay={onPreviousDay}
        onNextDay={onNextDay}
        onToday={noop}
        onManageAvailability={noop}
      />,
    );
    expect(screen.getByText("Wed 18 Nov")).toHaveClass("sm:hidden");
    expect(screen.getByText("Wed 18 November")).toHaveClass("hidden", "sm:inline", "md:hidden");
    expect(screen.getByText("Wednesday 18 November")).toHaveClass("hidden", "md:inline");
    fireEvent.click(screen.getByRole("button", { name: "Previous day" }));
    fireEvent.click(screen.getByRole("button", { name: "Next day" }));
    expect(onPreviousDay).toHaveBeenCalledTimes(1);
    expect(onNextDay).toHaveBeenCalledTimes(1);
    // Already on today: no shortcut back to it.
    expect(screen.queryByRole("button", { name: "Back to today" })).not.toBeInTheDocument();
  });

  it("offers Back to today while another date is showing", () => {
    const onToday = vi.fn();
    render(
      <TodayHeader
        dateLabel="Thursday 2 July"
        dogsBooked={0}
        isDayOpen
        isToday={false}
        onOpenDatePicker={noop}
        onPreviousDay={noop}
        onNextDay={noop}
        onToday={onToday}
        onManageAvailability={noop}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Back to today" }));
    expect(onToday).toHaveBeenCalledTimes(1);
  });

  it("keeps availability management visible when the salon is closed", () => {
    render(
      <TodayHeader
        dateLabel="Thursday 2 July"
        dogsBooked={0}
        isDayOpen={false}
        onOpenDatePicker={noop}
        onManageAvailability={noop}
      />,
    );
    expect(screen.getByText(/salon closed/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Manage availability — Online booking closed/ })).toBeInTheDocument();
  });

  it("states closed in neutral ink, once — online booking always follows a closed salon", () => {
    render(
      <TodayHeader
        dateLabel="Saturday 14 November"
        dogsBooked={0}
        isDayOpen={false}
        isToday
        // A slot flagged before the day was closed: the database refuses it
        // anyway (calendar_closed), so the header must not advertise it.
        nextOnlineSlot="10:00"
        onOpenDatePicker={noop}
        onManageAvailability={noop}
      />,
    );
    const closed = screen.getByText("Salon closed");
    expect(closed).toHaveClass("text-ink-muted");
    expect(closed).not.toHaveClass("text-brand-coral-text");
    const totals = screen.getByRole("region", { name: "Day status" });
    expect(totals).not.toHaveTextContent("Online booking closed");
    expect(totals).not.toHaveTextContent("Next online");
    expect(screen.getByRole("button", { name: "Manage availability — Online booking closed" })).toBeInTheDocument();
  });
});

describe("AvailabilityModal", () => {
  const view = {
    rows: [
      { slot: "09:00", slotMinutes: 540, seatsFree: 2, isOnline: true, customerReachable: true, sizes: { small: true, medium: true, large: false } },
      { slot: "09:30", slotMinutes: 570, seatsFree: 1, isOnline: false, customerReachable: false, sizes: { small: true, medium: true, large: false } },
      { slot: "12:30", slotMinutes: 750, seatsFree: 2, isOnline: true, customerReachable: true, sizes: { small: true, medium: true, large: true } },
    ],
    unbookedSlots: 3,
    onlineCount: 2,
    nextOnlineSlot: "09:00",
  };

  it("renders an accessible dialog with a title and derived counts", () => {
    render(<AvailabilityModal onClose={noop} view={view} dogsBooked={11} onToggleImmediate={noop} />);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Manage availability" })).toBeInTheDocument();
    const summary = screen.getByText(
      (_, node) => node?.tagName === "P" && /11\s*dogs booked/.test(node.textContent) && /3\s*unbooked slots/.test(node.textContent) && /2\s*online/.test(node.textContent),
    );
    expect(summary).toBeInTheDocument();
  });

  it("labels each toggle by its slot and time and fires onToggleImmediate", () => {
    const onToggle = vi.fn();
    render(<AvailabilityModal onClose={noop} view={view} dogsBooked={11} onToggleImmediate={onToggle} />);
    expect(screen.getByRole("button", { name: "Take 09:00 offline" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Put 09:30 online" }));
    expect(onToggle).toHaveBeenCalledWith("09:30");
  });

  it("shows Online/Hidden state and the sizes that fit (large only where eligible)", () => {
    render(<AvailabilityModal onClose={noop} view={view} dogsBooked={11} onToggleImmediate={noop} />);
    expect(screen.getAllByText("Online")).toHaveLength(2);
    expect(screen.getByText("Hidden")).toBeInTheDocument();
    const largeRow = screen.getByRole("button", { name: "Take 12:30 offline" }).closest("li");
    expect(within(largeRow).getByText("Large")).toBeInTheDocument();
    const nineRow = screen.getByRole("button", { name: "Take 09:00 offline" }).closest("li");
    expect(within(nineRow).queryByText("Large")).not.toBeInTheDocument();
  });

  it("closes from the header", () => {
    const onClose = vi.fn();
    render(<AvailabilityModal onClose={onClose} view={view} dogsBooked={11} onToggleImmediate={noop} />);
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(onClose).toHaveBeenCalled();
  });

  it("names a closed browsed date without calling it today, and lists no slots to act on", () => {
    render(
      <AvailabilityModal
        onClose={noop}
        view={view}
        dogsBooked={0}
        onToggleImmediate={noop}
        onNewBooking={noop}
        isDayOpen={false}
        isToday={false}
      />,
    );
    expect(screen.getByRole("note")).toHaveTextContent("The salon is closed on this day, so it can't be booked.");
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
    expect(screen.queryByText("Online")).not.toBeInTheDocument();
    expect(screen.queryByText(/Next online slot/)).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Book in" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /online|offline/i })).not.toBeInTheDocument();
  });

  it("handles an empty day", () => {
    render(
      <AvailabilityModal
        onClose={noop}
        view={{ rows: [], unbookedSlots: 0, onlineCount: 0, nextOnlineSlot: null }}
        dogsBooked={0}
        onToggleImmediate={noop}
      />,
    );
    expect(screen.getByText(/No free slots left today/)).toBeInTheDocument();
    expect(screen.getByText(/none open/)).toBeInTheDocument();
  });
});
