import { describe, expect, it } from "vitest";
import { nextAppointment } from "./nextAppointment";
import { BOOKING_STATUS, DOG_SIZE } from "../../../constants/index";

const dog = { id: "luna", name: "Luna", size: DOG_SIZE.SMALL, service: "bath-and-brush" };
const booking = { _dogId: dog.id, slot: "09:00", status: BOOKING_STATUS.BOOKED, size: dog.size };
const today = "2026-07-02";
const later = "2026-07-09";
const args = {
  dog,
  now: new Date("2026-07-02T07:31:00Z"),
  dayOpenState: { [today]: true, [later]: true },
  daySettings: { [later]: { extraSlots: ["08:00"] }, [today]: {} },
  bookingsByDate: { [today]: [booking] },
};

describe("nextAppointment", () => {
  it("skips elapsed London slots, duplicates and blocked seats", () => {
    expect(nextAppointment({
      ...args,
      daySettings: { [today]: { overrides: { "09:30": { 0: "blocked", 1: "blocked" } } } },
    })).toEqual({ dateStr: today, slot: "10:00" });
  });

  it("checks the daily cap and finds an extra slot outside this week", () => {
    expect(nextAppointment({ ...args, dailyDogCap: 1 })).toEqual({ dateStr: later, slot: "08:00" });
  });

  it("does not suggest large dog slots needing approval or closed days", () => {
    expect(nextAppointment({
      ...args, dog: { ...dog, size: DOG_SIZE.LARGE },
      dayOpenState: { [today]: true, [later]: false },
      now: new Date("2026-07-02T08:45:00Z"),
    })).toEqual({ dateStr: today, slot: "12:00" });
  });

  it("never fills gaps in the fetched window or guesses a dog's size", () => {
    expect(nextAppointment({ ...args, daySettings: {} })).toBeNull();
    expect(nextAppointment({ ...args, dog: { ...dog, size: null } })).toBeNull();
  });
});
