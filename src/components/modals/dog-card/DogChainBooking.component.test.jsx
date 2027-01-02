// Recurring Bookings, end to end below the network: the real dialog, the real
// dog-card wrapper and the real useBookings hook, with only the Supabase
// client faked. Assertions are on the ROWS sent to `bookings` (CONTRIBUTING,
// standing rule 1) — a test that stopped at handleAdd's arguments stayed green
// while every appointment was saved against another customer's dog.
import { describe, it, expect, afterEach, vi } from "vitest";
import { render, screen, fireEvent, waitFor, within } from "@testing-library/react";
import { SalonProvider } from "../../../contexts/SalonContext";
import { ToastProvider } from "../../../contexts/ToastContext.jsx";
import { useBookings } from "../../../supabase/hooks/useBookings";
import { DogChainBooking, findLastBooking } from "./DogChainBooking.jsx";
// DogChainBooking loads this with lazy(). Importing it here means it is ready
// before any test starts, so a slow first import can't use up a query's
// one-second limit.
import "../ChainBookingModal.jsx";

vi.mock("../../../supabase/client", () => ({
  get supabase() {
    return globalThis.__chainSupabase;
  },
}));

const bellaJones = { id: "dog-jones", name: "Bella", breed: "Cockapoo", size: "small" };
const bellaSmith = { id: "dog-smith", name: "Bella", breed: "Cockapoo", size: "small" };
// Jones's Bella is listed first, so a lookup by name finds the wrong dog.
const dogsById = { "dog-jones": bellaJones, "dog-smith": bellaSmith };
const smith = { id: "human-smith", name: "Alex", surname: "Smith" };
const NO_HUMANS = {};
const WEEK = new Date("2027-02-08T00:00:00");

/** Fake client. `respond(row, attempt)` decides each insert's outcome. */
function fakeSupabase(respond) {
  const inserts = [];
  const query = {};
  for (const method of ["select", "gte", "lte", "order", "abortSignal", "limit", "eq"]) {
    query[method] = () => query;
  }
  query.then = (resolve) => resolve({ data: [], error: null });
  const channel = { on: () => channel, subscribe: () => channel };
  globalThis.__chainSupabase = {
    channel: () => channel,
    removeChannel: () => {},
    from: () => ({
      ...query,
      insert: (row) => {
        inserts.push(row);
        const outcome = respond(row, inserts.length);
        return { select: () => ({ single: async () => outcome }) };
      },
    }),
  };
  return inserts;
}

const saved = (row) => ({ data: row, error: null });
const slotFull = { data: null, error: { code: "P0001", message: "Slot is full" } };

const salon = { bookingsByDate: {}, daySettings: {} };

function Screen({ dog, onClose }) {
  const { addBooking } = useBookings(WEEK, dogsById, NO_HUMANS);
  return (
    <DogChainBooking
      dog={dog}
      lastBooking={{ slot: "10:00", service: "full-groom", size: "small" }}
      owner={smith}
      onClose={onClose}
      handleAdd={(booking, dateStr) => addBooking(dateStr, booking)}
    />
  );
}

/** Opens the dialog for a dog and lines up 8 Feb, 22 Mar and 3 May 2027. */
async function planThreeAppointments(dog) {
  const onClose = vi.fn();
  render(
    <ToastProvider>
      <SalonProvider {...salon}>
        <Screen dog={dog} onClose={onClose} />
      </SalonProvider>
    </ToastProvider>,
  );
  fireEvent.change(await screen.findByLabelText("Date"), { target: { value: "2027-02-08" } });
  fireEvent.click(screen.getByRole("button", { name: "10:00" }));
  fireEvent.click(screen.getByRole("button", { name: "Book First Appointment" }));
  fireEvent.click(screen.getByRole("button", { name: "Add Appointment" }));
  fireEvent.click(screen.getByRole("button", { name: "Add Appointment" }));
  return { onClose };
}

describe("DogChainBooking", () => {
  afterEach(() => {
    delete globalThis.__chainSupabase;
  });

  it("saves every appointment for the dog whose card is open, not a namesake", async () => {
    const inserts = fakeSupabase(saved);
    const { onClose } = await planThreeAppointments(bellaSmith);

    fireEvent.click(screen.getByRole("button", { name: "Confirm all (3)" }));
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));

    expect(inserts.map((row) => [row.dog_id, row.booking_date, row.slot])).toEqual([
      ["dog-smith", "2027-02-08", "10:00"],
      ["dog-smith", "2027-03-22", "10:00"],
      ["dog-smith", "2027-05-03", "10:00"],
    ]);
    expect(screen.getByText(/Created 3 bookings/)).toBeInTheDocument();
  });

  it("keeps the dialog open and names the date that was refused", async () => {
    fakeSupabase((row) => (row.booking_date === "2027-03-22" ? slotFull : saved(row)));
    const { onClose } = await planThreeAppointments(bellaSmith);

    fireEvent.click(screen.getByRole("button", { name: "Confirm all (3)" }));

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("2 of 3");
    expect(within(alert).getByText(/22 Mar 2027.*10:00/)).toBeInTheDocument();
    expect(within(alert).queryByText(/8 Feb 2027/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Created \d/)).not.toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });

  it("retries only the refused date, in the same series", async () => {
    const inserts = fakeSupabase((row, attempt) => (attempt === 2 ? slotFull : saved(row)));
    const { onClose } = await planThreeAppointments(bellaSmith);

    fireEvent.click(screen.getByRole("button", { name: "Confirm all (3)" }));
    fireEvent.click(await screen.findByRole("button", { name: "Confirm all (1)" }));
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));

    expect(inserts.map((row) => row.booking_date)).toEqual([
      "2027-02-08",
      "2027-03-22",
      "2027-05-03",
      "2027-03-22",
    ]);
    expect(new Set(inserts.map((row) => row.group_id)).size).toBe(1);
  });

  it("treats a save that throws as not saved and lets staff try again", async () => {
    fakeSupabase((row) => {
      if (row.booking_date === "2027-05-03") throw new Error("network down");
      return saved(row);
    });
    const { onClose } = await planThreeAppointments(bellaSmith);

    fireEvent.click(screen.getByRole("button", { name: "Confirm all (3)" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(/3 May 2027/);
    expect(screen.getByRole("button", { name: "Confirm all (1)" })).toBeEnabled();
    expect(onClose).not.toHaveBeenCalled();
  });
});

describe("findLastBooking", () => {
  // The shape dbBookingsToArray really produces: `_dogId`, grouped by date.
  const bookingsByDate = {
    "2027-01-11": [{ _dogId: "dog-smith", dogName: "Bella", slot: "09:00" }],
    "2027-01-25": [{ _dogId: "dog-smith", dogName: "Bella", slot: "12:00" }],
    "2027-02-01": [{ _dogId: "dog-jones", dogName: "Bella", slot: "13:00" }],
  };

  it("returns this dog's latest booking, ignoring a namesake's later one", () => {
    expect(findLastBooking(bellaSmith, bookingsByDate)?.slot).toBe("12:00");
  });

  it("returns null when only a namesake has been booked", () => {
    expect(
      findLastBooking(bellaSmith, { "2027-02-01": bookingsByDate["2027-02-01"] }),
    ).toBeNull();
  });
});
