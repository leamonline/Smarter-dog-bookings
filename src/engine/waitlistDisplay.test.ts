import { describe, expect, it } from "vitest";
import { liveOfferLabel, preferenceFitsSlot, upcomingWaitlistDays, waitlistPersonName } from "./waitlistDisplay";

describe("preferenceFitsSlot", () => {
  it("matches the offers function: Morning before 12:00, Afternoon from 12:00", () => {
    expect(preferenceFitsSlot("Morning", "11:30")).toBe(true);
    expect(preferenceFitsSlot("Morning", "12:00")).toBe(false);
    expect(preferenceFitsSlot("Afternoon", "12:00")).toBe(true);
    expect(preferenceFitsSlot("Afternoon", "09:00")).toBe(false);
    expect(preferenceFitsSlot("Any time", "09:00")).toBe(true);
    expect(preferenceFitsSlot("Morning", null)).toBe(true);
  });
});

describe("upcomingWaitlistDays", () => {
  it("lists later days soonest first, without the day on screen or past days", () => {
    const counts = { "2026-12-20": 1, "2026-12-23": 2, "2026-12-21": 4, "2026-12-22": 0 };
    expect(upcomingWaitlistDays(counts, "2026-12-21", "2026-12-21")).toEqual([{ dateStr: "2026-12-23", count: 2 }]);
  });
});

describe("waitlist labels", () => {
  it("names the person, or says Customer when the record has gone", () => {
    expect(waitlistPersonName({ humans: { name: "Ada", surname: "Lovelace" } })).toBe("Ada Lovelace");
    expect(waitlistPersonName({ humans: null })).toBe("Customer");
  });

  it("only labels an offer that is still held", () => {
    const now = new Date("2026-12-21T10:00:00Z");
    expect(liveOfferLabel({ offered_until: "2026-12-21T10:15:00Z" }, now)).toBe("Offer held until 10:15");
    expect(liveOfferLabel({ offered_until: "2026-12-21T09:15:00Z" }, now)).toBeNull();
  });
});
