import { describe, expect, it } from "vitest";
import { returnWindow } from "./returnWindow";
import { BOOKING_STATUS } from "../../../constants/index";

const visits = ["2026-12-01", "2026-10-27", "2026-09-15", "2026-07-21"]
  .map(date => ({ date, status: BOOKING_STATUS.COMPLETED }));
describe("return estimate", () => {
  it("uses distinct completed dates and exact calendar gaps across the year", () => {
    const range = returnWindow([
      ...visits, visits[0],
      { date: "2026-11-28", status: BOOKING_STATUS.CANCELLED },
      { date: "2026-11-16", status: BOOKING_STATUS.NO_SHOW },
    ], visits[0].date, "2026-12-22");
    expect(range?.frequency).toBe("5–8 weeks");
    expect(range?.label).toMatch(/5.*26 Jan 2027/);
    expect(range?.overdue).toBe(false);
  });
  it("withholds estimates when history is sparse or missing the last groom", () => {
    expect(returnWindow([...visits.slice(0, 3), visits[0]], visits[0].date, "2026-12-22")).toBeNull();
    expect(returnWindow(visits, "2026-12-02", "2026-12-22")).toBeNull();
  });
});
