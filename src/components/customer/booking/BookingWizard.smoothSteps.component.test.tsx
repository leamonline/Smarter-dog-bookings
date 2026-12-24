import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { BookingDraft } from "../../../engine/wizardDraft";

const mocks = vi.hoisted(() => ({
  rpc: vi.fn(),
  listForHuman: vi.fn(),
  save: vi.fn(),
  restored: null as unknown,
}));

vi.mock("../../../supabase/customerClient", () => ({
  customerReadyFor: () => true,
  customerSupabase: { rpc: mocks.rpc },
}));
vi.mock("../../../hooks/useDraftPersistence", () => ({
  useDraftPersistence: () => ({ restored: mocks.restored, save: mocks.save, clear: vi.fn() }),
}));
vi.mock("../../../supabase/repositories/dogsRepo", () => ({ listForHuman: mocks.listForHuman }));
vi.mock("../../../supabase/repositories/humansRepo", () => ({
  getBookingRules: vi.fn().mockResolvedValue(null),
}));

import { BookingWizard } from "./BookingWizard";

const dog = (id: string, name: string, over = {}) => ({
  id, name, breed: "Poodle", size: "small", reportedSize: "small", isPregnant: false, ...over,
});
const TUESDAY = "2027-01-05";

/** Review, with every choice made. */
const atReview: BookingDraft = {
  step: 5,
  selectedDogs: [{ dogId: "d1", name: "Alfie", size: "small" }],
  services: { d1: "full-groom" },
  selectedDate: TUESDAY,
  slotAllocation: {
    dropOffTime: "09:30", groupId: "g1", assignments: [{ dogId: "d1", slot: "09:30" }],
  } as unknown as BookingDraft["slotAllocation"],
};

function open(dogs: ReturnType<typeof dog>[], search = "") {
  mocks.listForHuman.mockResolvedValue({ dogs, error: null });
  render(
    <MemoryRouter initialEntries={[`/new${search}`]}>
      <BookingWizard humanRecord={{ id: "h1", name: "Alex", surname: "Taylor" }} onComplete={() => {}} onCancel={() => {}} />
    </MemoryRouter>,
  );
  return userEvent.setup();
}
const heading = (name: RegExp) => screen.findByRole("heading", { level: 1, name });
const press = (name: RegExp) => screen.findByRole("button", { name });

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-24T09:00:00Z") });
  mocks.restored = null;
  mocks.rpc.mockImplementation((name: string) => Promise.resolve({
    data: name === "current_customer_booking_rules" ? { bookingHorizonDays: 60 } : [], error: null,
  }));
});
afterEach(() => { cleanup(); vi.useRealTimers(); vi.clearAllMocks(); });

describe("one dog", () => {
  it("is ticked for them, and the customer still presses on", async () => {
    open([dog("d1", "Alfie")]);
    await waitFor(() => expect(screen.getByRole("button", { name: /Alfie/ })).toHaveAttribute("aria-pressed", "true"));
    expect(await press(/choose services/i)).toBeEnabled();
    expect(await heading(/select dogs/i)).toBeInTheDocument();
  });

  it("stays unticked once the customer unticks it", async () => {
    const user = open([dog("d1", "Alfie")]);
    await waitFor(() => expect(screen.getByRole("button", { name: /Alfie/ })).toHaveAttribute("aria-pressed", "true"));
    await user.click(await press(/Alfie/));
    expect(await press(/Alfie/)).toHaveAttribute("aria-pressed", "false");
  });

  it("does not count as an unfinished booking until they press on", async () => {
    const user = open([dog("d1", "Alfie")]);
    await waitFor(() => expect(screen.getByRole("button", { name: /Alfie/ })).toHaveAttribute("aria-pressed", "true"));
    expect(mocks.save.mock.lastCall![0].selectedDogs).toEqual([]);
    await user.click(await press(/choose services/i));
    expect(mocks.save.mock.lastCall![0].selectedDogs).toHaveLength(1);
  });

  // Losing the dog here would let "Book the same groom again" replace their
  // unfinished booking without asking.
  it("stays in the unfinished booking when they come back to this step", async () => {
    const user = open([dog("d1", "Alfie")]);
    await user.click(await press(/choose services/i));
    await user.click(await press(/^full groom/i));
    await user.click(await press(/^back$/i));
    await heading(/select dogs/i);
    expect(mocks.save.mock.lastCall![0]).toMatchObject({
      step: 1, selectedDogs: [{ dogId: "d1" }], services: { d1: "full-groom" },
    });
  });

  it("counts once they have ticked it themselves", async () => {
    const user = open([dog("d1", "Alfie")]);
    await waitFor(() => expect(screen.getByRole("button", { name: /Alfie/ })).toHaveAttribute("aria-pressed", "true"));
    await user.click(await press(/Alfie/));
    await user.click(await press(/Alfie/));
    expect(mocks.save.mock.lastCall![0].selectedDogs).toHaveLength(1);
  });

  it.each([
    ["two dogs", [dog("d1", "Alfie"), dog("d2", "Biscuit")]],
    ["a pregnant dog", [dog("d1", "Alfie", { isPregnant: true })]],
    ["a dog with no confirmed size", [dog("d1", "Alfie", { size: null })]],
  ])("ticks nothing for %s", async (_name, dogs) => {
    open(dogs);
    expect(await press(/Alfie/)).toHaveAttribute("aria-pressed", "false");
  });
});

describe("editing from Review", () => {
  it("changes a service, keeps the time and comes straight back", async () => {
    mocks.restored = atReview;
    const user = open([dog("d1", "Alfie")]);
    await user.click(await press(/edit service/i));
    await user.click(await press(/bath & brush/i));
    await user.click(await press(/save and review/i));
    await heading(/confirm booking/i);
    expect(screen.getByText(/Bath & Brush/)).toBeInTheDocument();
    expect(screen.getByText("9:30am")).toBeInTheDocument();
  });

  it("edits the time in one step", async () => {
    mocks.restored = atReview;
    const user = open([dog("d1", "Alfie")]);
    await user.click(await press(/edit time/i));
    await user.click(await press(/^10:00am$/i));
    await user.click(await press(/review booking/i));
    await heading(/confirm booking/i);
    expect(screen.getByText("10:00am")).toBeInTheDocument();
  });

  it("walks through date and time again when the dogs change", async () => {
    mocks.restored = atReview;
    const user = open([dog("d1", "Alfie"), dog("d2", "Biscuit")]);
    await user.click(await press(/add or change dogs/i));
    await user.click(await press(/Biscuit/));
    await user.click(await press(/choose services/i));
    await heading(/choose services/i);
    await user.click(await press(/^full groom/i));
    await user.click(await press(/find a date/i));
    await heading(/pick a date/i);
  });

  it("goes straight back when the dogs were left alone", async () => {
    mocks.restored = atReview;
    const user = open([dog("d1", "Alfie")]);
    await user.click(await press(/add or change dogs/i));
    await user.click(await press(/back to review/i));
    await heading(/confirm booking/i);
    expect(screen.getByText("9:30am")).toBeInTheDocument();
  });

  it("goes to the next dog's list when a service is still missing", async () => {
    mocks.restored = { ...atReview, step: 2, slotAllocation: null,
      selectedDogs: [...atReview.selectedDogs, { dogId: "d2", name: "Biscuit", size: "small" }] };
    const user = open([dog("d1", "Alfie"), dog("d2", "Biscuit")]);
    await user.click(await press(/^Alfie/));
    await user.click(await press(/choose for biscuit/i));
    expect(screen.getByRole("heading", { name: "Biscuit" })).toHaveFocus();
  });
});

describe("the calendar near the end of a month", () => {
  const atDate = { ...atReview, step: 3, selectedDate: null, slotAllocation: null };
  const closeDecember = () => mocks.rpc.mockImplementation((name: string) => Promise.resolve({
    data: name === "current_customer_booking_rules" ? { bookingHorizonDays: 60 }
      : name === "get_open_days"
        ? ["28", "29", "30"].map((d) => ({ setting_date: `2026-12-${d}`, is_open: false })) : [],
    error: null,
  }));

  it("opens on the next month when this one has only closed days, and says so", async () => {
    closeDecember();
    mocks.restored = atDate;
    const user = open([dog("d1", "Alfie")]);
    expect(await screen.findByRole("heading", { name: "January 2027" })).toBeInTheDocument();
    expect(screen.getByText(/no more open days in December/i)).toBeInTheDocument();
    const blocked = mocks.rpc.mock.calls.filter(([, args]) => JSON.stringify(args ?? {}).includes("no_open_days"));
    expect(blocked).toEqual([]);
    // Going back to look is allowed; it must not bounce them forward again.
    await user.click(await press(/previous dates/i));
    await waitFor(() => expect(screen.getByRole("heading", { name: "December 2026" })).toBeInTheDocument());
  });

  it("stays put when this month still has an open day", async () => {
    mocks.restored = atDate;
    open([dog("d1", "Alfie")]);
    expect(await press(/next available/i)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "December 2026" })).toBeInTheDocument();
  });
});

it("lets a failed time check be tried again", async () => {
  let fail = true;
  mocks.rpc.mockImplementation((name: string) => Promise.resolve(
    name === "get_slot_occupancy" && fail ? { data: null, error: { message: "offline" } }
      : { data: name === "current_customer_booking_rules" ? { bookingHorizonDays: 60 } : [], error: null }));
  mocks.restored = { ...atReview, step: 4, slotAllocation: null };
  const user = open([dog("d1", "Alfie")]);
  const retry = await press(/try again/i);
  expect(screen.queryByText(/fully booked/i)).toBeNull();
  fail = false;
  await user.click(retry);
  expect(await press(/^9:30am$/i)).toBeInTheDocument();
});
