import { describe, expect, it } from "vitest";
import { sampleWaitlistEntries } from "./sampleWaitlist";

describe("sampleWaitlistEntries", () => {
  it("dates every entry on an upcoming Mon–Wed, starting today when today is open", () => {
    const friday = new Date(2026, 11, 18, 9);
    const entries = sampleWaitlistEntries(friday);
    expect([...new Set(entries.map((e) => e.target_date))]).toEqual(["2026-12-21", "2026-12-22", "2026-12-23"]);
    const monday = sampleWaitlistEntries(new Date(2026, 11, 21, 9));
    expect(monday[0].target_date).toBe("2026-12-21");
  });
});
