import { describe, expect, it } from "vitest";
import {
  appointmentDayLabel,
  appointmentHeading,
  appointmentOneLine,
  dogServiceLine,
  nextAppointment,
  serviceLabel,
  timeAgo,
} from "./appointmentDate";

const TODAY = "2026-12-09"; // Wednesday

describe("appointmentDayLabel", () => {
  it("says Today and Tomorrow", () => {
    expect(appointmentDayLabel("2026-12-09", TODAY)).toBe("Today");
    expect(appointmentDayLabel("2026-12-10", TODAY)).toBe("Tomorrow");
  });

  it("writes other dates as a short weekday, day and month", () => {
    expect(appointmentDayLabel("2026-12-14", TODAY)).toBe("Mon 14 Dec");
    expect(appointmentDayLabel("2026-10-06", TODAY)).toBe("Tue 6 Oct");
  });

  it("adds the year when it is not this year", () => {
    expect(appointmentDayLabel("2027-01-06", TODAY)).toBe("Wed 6 Jan 2027");
  });
});

describe("appointmentHeading and dog lines", () => {
  it("joins the day and the 24-hour time", () => {
    expect(appointmentHeading("2026-12-09", "10:00", TODAY)).toBe("Today · 10:00");
  });

  it("writes the service in sentence case", () => {
    expect(serviceLabel("full-groom")).toBe("Full groom");
    expect(serviceLabel("bath-and-deshed")).toBe("Bath & de-shed");
    expect(serviceLabel(null)).toBe("");
    expect(dogServiceLine({ dogName: "Ruby", service: "full-groom" })).toBe("Ruby · Full groom");
  });
});

describe("nextAppointment and appointmentOneLine", () => {
  const ruby = { id: "1", date: "2026-12-09", slot: "10:00", service: "full-groom", dogName: "Ruby" };
  const max = { id: "2", date: "2026-12-09", slot: "10:00", service: "bath-and-brush", dogName: "Max" };
  const later = { id: "3", date: "2026-12-14", slot: "09:00", service: "full-groom", dogName: "Ruby" };

  it("takes every dog booked into the first visit, and nothing later", () => {
    expect(nextAppointment([ruby, max, later]).map((b) => b.id)).toEqual(["1", "2"]);
    expect(nextAppointment([])).toEqual([]);
  });

  it("writes one dog as day, time, dog and service", () => {
    expect(appointmentOneLine([ruby], TODAY)).toBe("Today · 10:00 · Ruby · Full groom");
  });

  it("lists every dog when there are several", () => {
    expect(appointmentOneLine([ruby, max], TODAY)).toBe("Today · 10:00 · Ruby and Max");
    expect(appointmentOneLine([ruby, max, { ...max, id: "4", dogName: "Bo" }], TODAY))
      .toBe("Today · 10:00 · Ruby, Max and Bo");
  });
});

describe("timeAgo", () => {
  it("says how long ago a past visit was", () => {
    expect(timeAgo("2026-10-06", TODAY)).toBe("2 months ago");
    expect(timeAgo("2026-12-08", TODAY)).toBe("Yesterday");
    expect(timeAgo("2026-12-02", TODAY)).toBe("1 week ago");
    expect(timeAgo("2025-11-01", TODAY)).toBe("1 year ago");
  });
});
