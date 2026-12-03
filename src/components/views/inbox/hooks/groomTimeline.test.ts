import { describe, expect, it } from "vitest";
import { BOOKING_STATUS } from "../../../../constants/salon";
import {
  buildGroomTimeline,
  daysBetween,
  hasPastGroom,
  relativeDayLabel,
  type ContextBooking,
} from "./groomTimeline";

const TODAY = "2026-12-03"; // a Thursday

const DOGS = [
  { id: "bentley", name: "Bentley" },
  { id: "jakey", name: "Jakey" },
];

function booking(overrides: Partial<ContextBooking> & { id: string }): ContextBooking {
  return {
    date: "2026-11-23",
    slot: "09:00",
    service: "full-groom",
    status: BOOKING_STATUS.COMPLETED,
    dogId: "bentley",
    dogName: "Bentley",
    ...overrides,
  };
}

const ids = (visits: { lines: { bookingId: string }[] }[]) =>
  visits.map((visit) => visit.lines.map((line) => line.bookingId));

describe("buildGroomTimeline — last groom", () => {
  it("puts dogs groomed on the same day in one visit", () => {
    const { past } = buildGroomTimeline({
      dogs: DOGS,
      pastBookings: [
        booking({ id: "b-nov", slot: "09:00" }),
        booking({ id: "j-nov", slot: "09:00", dogId: "jakey", dogName: "Jakey", service: "bath-and-brush" }),
        booking({ id: "b-oct", date: "2026-10-12" }),
      ],
      upcomingBookings: [],
      today: TODAY,
    });

    expect(past).toHaveLength(1);
    expect(past[0].date).toBe("2026-11-23");
    expect(past[0].daysFromToday).toBe(-10);
    expect(ids(past)).toEqual([["b-nov", "j-nov"]]);
  });

  it("shows each dog's own last groom, oldest visit first", () => {
    const { past } = buildGroomTimeline({
      dogs: DOGS,
      pastBookings: [
        booking({ id: "b-nov" }),
        booking({ id: "j-sep", date: "2026-09-14", dogId: "jakey", dogName: "Jakey" }),
        booking({ id: "j-jul", date: "2026-07-20", dogId: "jakey", dogName: "Jakey" }),
      ],
      upcomingBookings: [],
      today: TODAY,
    });

    expect(ids(past)).toEqual([["j-sep"], ["b-nov"]]);
  });

  it("never counts a cancelled booking as the last groom", () => {
    const { past } = buildGroomTimeline({
      dogs: [DOGS[0]],
      pastBookings: [
        booking({ id: "cancelled", date: "2026-11-30", status: BOOKING_STATUS.CANCELLED }),
        booking({ id: "real" }),
      ],
      upcomingBookings: [],
      today: TODAY,
    });

    expect(ids(past)).toEqual([["real"]]);
  });

  it("flags a no-show newer than the last groom, and drops older ones", () => {
    const { past } = buildGroomTimeline({
      dogs: [DOGS[0]],
      pastBookings: [
        booking({ id: "recent-noshow", date: "2026-12-01", status: BOOKING_STATUS.NO_SHOW }),
        booking({ id: "real" }),
        booking({ id: "old-noshow", date: "2026-10-05", status: BOOKING_STATUS.NO_SHOW }),
      ],
      upcomingBookings: [],
      today: TODAY,
    });

    expect(ids(past)).toEqual([["real"], ["recent-noshow"]]);
    expect(past[1].lines[0].noShow).toBe(true);
    expect(past[0].lines[0].noShow).toBe(false);
  });

  it("counts a past booking never moved off Booked as a groom", () => {
    const { past } = buildGroomTimeline({
      dogs: [DOGS[0]],
      pastBookings: [booking({ id: "left-open", status: null })],
      upcomingBookings: [],
      today: TODAY,
    });

    expect(ids(past)).toEqual([["left-open"]]);
  });

  it("treats a groom completed today as the last groom, not as upcoming", () => {
    const done = booking({ id: "done-today", date: TODAY });
    const { past, upcoming } = buildGroomTimeline({
      dogs: [DOGS[0]],
      pastBookings: [done, booking({ id: "older" })],
      upcomingBookings: [],
      today: TODAY,
    });

    expect(ids(past)).toEqual([["done-today"]]);
    expect(past[0].daysFromToday).toBe(0);
    expect(upcoming).toEqual([]);
  });

  it("leaves a still-live booking today out of the past list", () => {
    const live = booking({ id: "arrived", date: TODAY, status: BOOKING_STATUS.ARRIVED });
    const { past, upcoming } = buildGroomTimeline({
      dogs: [DOGS[0]],
      pastBookings: [live, booking({ id: "older" })],
      upcomingBookings: [live],
      today: TODAY,
    });

    expect(ids(past)).toEqual([["older"]]);
    expect(ids(upcoming)).toEqual([["arrived"]]);
  });

  it("leaves archived dogs out of the past list", () => {
    const { past } = buildGroomTimeline({
      dogs: [DOGS[0], { id: "max", name: "Max", archivedAt: "2026-06-01T10:00:00Z" }],
      pastBookings: [
        booking({ id: "b" }),
        booking({ id: "max-last", date: "2026-03-02", dogId: "max", dogName: "Max" }),
      ],
      upcomingBookings: [],
      today: TODAY,
    });

    expect(ids(past)).toEqual([["b"]]);
  });

  it("uses the dog's current name over the name on the booking", () => {
    const { past } = buildGroomTimeline({
      dogs: [{ id: "bentley", name: "Bentley" }],
      pastBookings: [booking({ id: "b", dogName: "Benny" })],
      upcomingBookings: [],
      today: TODAY,
    });

    expect(past[0].lines[0].dogName).toBe("Bentley");
  });
});

describe("buildGroomTimeline — upcoming", () => {
  it("groups by date, soonest first, earliest slot leading the visit", () => {
    const { upcoming } = buildGroomTimeline({
      dogs: DOGS,
      pastBookings: [],
      upcomingBookings: [
        booking({ id: "b-feb", date: "2027-02-16", status: BOOKING_STATUS.BOOKED }),
        booking({ id: "j-jan", date: "2027-01-04", slot: "09:30", dogId: "jakey", dogName: "Jakey", status: BOOKING_STATUS.BOOKED }),
        booking({ id: "b-jan", date: "2027-01-04", slot: "09:00", status: BOOKING_STATUS.RECONFIRMED }),
      ],
      today: TODAY,
    });

    expect(ids(upcoming)).toEqual([["b-jan", "j-jan"], ["b-feb"]]);
    expect(upcoming[0].slot).toBe("09:00");
    expect(upcoming[0].daysFromToday).toBe(32);
  });

  it("drops cancelled, no-show, completed and past-dated rows", () => {
    const { upcoming } = buildGroomTimeline({
      dogs: DOGS,
      pastBookings: [],
      upcomingBookings: [
        booking({ id: "live", date: "2026-12-07", status: BOOKING_STATUS.BOOKED }),
        booking({ id: "cancelled", date: "2026-12-08", status: BOOKING_STATUS.CANCELLED }),
        booking({ id: "noshow", date: "2026-12-08", status: BOOKING_STATUS.NO_SHOW }),
        booking({ id: "completed", date: "2026-12-08", status: BOOKING_STATUS.COMPLETED }),
        booking({ id: "stale", date: "2026-12-01", status: BOOKING_STATUS.BOOKED }),
      ],
      today: TODAY,
    });

    expect(ids(upcoming)).toEqual([["live"]]);
  });

  it("names the active dogs with nothing booked", () => {
    const { unbookedDogNames } = buildGroomTimeline({
      dogs: [...DOGS, { id: "max", name: "Max", archivedAt: "2026-06-01T10:00:00Z" }],
      pastBookings: [],
      upcomingBookings: [booking({ id: "b", date: "2027-01-04", status: BOOKING_STATUS.BOOKED })],
      today: TODAY,
    });

    expect(unbookedDogNames).toEqual(["Jakey"]);
  });

  it("names no dog when the upcoming read may be cut short", () => {
    // Bentley fills a capped page; Jakey may be booked beyond it.
    const { upcoming, unbookedDogNames } = buildGroomTimeline({
      dogs: DOGS,
      pastBookings: [],
      upcomingBookings: [booking({ id: "b", date: "2027-01-04", status: BOOKING_STATUS.BOOKED })],
      upcomingComplete: false,
      today: TODAY,
    });

    expect(ids(upcoming)).toEqual([["b"]]);
    expect(unbookedDogNames).toEqual([]);
  });

  it("names every active dog when nothing is booked at all", () => {
    const { upcoming, unbookedDogNames } = buildGroomTimeline({
      dogs: DOGS,
      pastBookings: [],
      upcomingBookings: [],
      today: TODAY,
    });

    expect(upcoming).toEqual([]);
    expect(unbookedDogNames).toEqual(["Bentley", "Jakey"]);
  });

  it("still shows a real booking for an archived dog", () => {
    const { upcoming } = buildGroomTimeline({
      dogs: [{ id: "max", name: "Max", archivedAt: "2026-06-01T10:00:00Z" }],
      pastBookings: [],
      upcomingBookings: [booking({ id: "max-next", date: "2026-12-07", dogId: "max", dogName: "Max", status: BOOKING_STATUS.BOOKED })],
      today: TODAY,
    });

    expect(ids(upcoming)).toEqual([["max-next"]]);
  });
});

describe("hasPastGroom", () => {
  it("is false when the only history is cancelled or a no-show", () => {
    expect(hasPastGroom([
      booking({ id: "c", status: BOOKING_STATUS.CANCELLED }),
      booking({ id: "n", status: BOOKING_STATUS.NO_SHOW }),
    ], TODAY)).toBe(false);
  });

  it("is true once a groom has happened", () => {
    expect(hasPastGroom([booking({ id: "b" })], TODAY)).toBe(true);
  });

  it("ignores a booking still to come today", () => {
    expect(hasPastGroom([
      booking({ id: "later-today", date: TODAY, status: BOOKING_STATUS.BOOKED }),
    ], TODAY)).toBe(false);
  });
});

describe("daysBetween", () => {
  it("counts whole days across the clocks going back", () => {
    expect(daysBetween("2026-10-24", "2026-10-26")).toBe(2);
    expect(daysBetween("2026-12-03", "2026-11-23")).toBe(-10);
  });
});

describe("relativeDayLabel", () => {
  it.each([
    [0, "Today"],
    [1, "Tomorrow"],
    [-1, "Yesterday"],
    [5, "in 5 days"],
    [-13, "13 days ago"],
    [-20, "3 weeks ago"],
    [32, "in 5 weeks"],
    [-59, "8 weeks ago"],
    [-60, "2 months ago"],
    [-200, "7 months ago"],
    [-400, "over a year ago"],
    [400, "in over a year"],
  ])("%i days → %s", (days, label) => {
    expect(relativeDayLabel(days)).toBe(label);
  });
});
