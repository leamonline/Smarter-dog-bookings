import { describe, expect, it } from "vitest";
import { appointmentCountdown, onlineMove, recheckDelay, splitAppointments, timeSince, visitStage } from "./customerAppointments";

const row = (id: string, bookingDate: string, status: string, slot = "09:00") => ({ id, bookingDate, slot, status });
const ids = (rows: { id: string }[]) => rows.map((r) => r.id);
const TODAY = "2026-12-24";

describe("splitAppointments", () => {
  it("moves a groom finished today into the past and keeps the rest of the day", () => {
    const { upcoming, past } = splitAppointments([
      row("done", TODAY, "Completed"),
      row("later", TODAY, "Booked", "12:00"),
      row("arrived", TODAY, "Arrived", "10:00"),
      row("old", "2026-11-10", "Completed"),
    ], TODAY);
    expect(ids(upcoming)).toEqual(["arrived", "later"]);
    expect(ids(past)).toEqual(["done", "old"]);
  });

  it("never shows a cancellation, and keeps a no-show for history only", () => {
    const { upcoming, past } = splitAppointments([
      row("c1", TODAY, "Cancelled"), row("c2", "2026-12-01", "Cancelled"),
      row("n1", TODAY, "No-show"), row("n2", "2026-12-01", "No-show"),
    ], TODAY);
    expect(ids(upcoming)).toEqual([]);
    expect(ids(past)).toEqual(["n2"]);
  });
});

it.each([
  ["2026-12-24", "Today"], ["2026-12-25", "Tomorrow"], ["2027-01-05", "In 12 days"],
  ["2027-01-07", "In 2 weeks"], ["2027-02-16", "In 8 weeks"], ["2027-06-01", null], ["2026-12-23", null],
])("counts down to %s as %s", (date, label) => {
  expect(appointmentCountdown(date, TODAY)).toBe(label);
});

it("counts whole days across the clock changes", () => {
  expect(appointmentCountdown("2027-03-29", "2027-03-27")).toBe("In 2 days");
  expect(appointmentCountdown("2026-10-26", "2026-10-24")).toBe("In 2 days");
});

it.each([
  ["2026-12-24", "today"], ["2026-12-23", "yesterday"], ["2026-12-20", "4 days ago"],
  ["2026-12-17", "1 week ago"], ["2026-12-03", "3 weeks ago"],
])("describes a groom on %s as %s", (date, label) => {
  expect(timeSince(date, TODAY)).toBe(label);
});

it("calls a visit ready only when every dog is", () => {
  const s = (...statuses: string[]) => visitStage(statuses.map((status) => ({ status })));
  expect(s("Booked", "Reconfirmed")).toBe("booked");
  expect(s("Booked", "Arrived")).toBe("arrived");
  expect(s("Ready for collection", "Arrived")).toBe("arrived");
  expect(s("Ready for collection", "Ready for collection")).toBe("ready");
  expect(s()).toBe("booked");
});

it("asks again just after the deadline, within a minute-to-an-hour range", () => {
  const at = (iso: string) => Date.parse(iso);
  expect(recheckDelay("2027-01-04T09:30:00", at("2027-01-04T09:20:00Z"))).toBe(601_000);
  expect(recheckDelay("2027-01-04T09:30:00", at("2026-12-24T09:00:00Z"))).toBe(3_600_000);
  expect(recheckDelay("2027-01-04T09:30:00", at("2027-01-04T09:31:00Z"))).toBe(60_000);
  // British Summer Time: 09:30 in London is 08:30 UTC.
  expect(recheckDelay("2027-06-07T09:30:00", at("2027-06-07T08:20:00Z"))).toBe(601_000);
  expect(recheckDelay("nonsense", 0)).toBe(3_600_000);
});

describe("onlineMove", () => {
  const preview = { deadline: "2027-01-04T09:30:00", passed: false, allowRescheduling: true };
  it("reports what the server said", () => {
    expect(onlineMove(preview)).toEqual({ state: "open", until: "2027-01-04T09:30:00" });
    expect(onlineMove({ ...preview, passed: true })).toEqual({ state: "closed", reason: "tooLate" });
    expect(onlineMove({ ...preview, passed: true, allowRescheduling: false })).toEqual({ state: "closed", reason: "switchedOff" });
  });
  it("promises nothing without an answer", () => {
    expect(onlineMove(null)).toEqual({ state: "unknown" });
    expect(onlineMove({ ...preview, allowRescheduling: null })).toEqual({ state: "unknown" });
  });
});
