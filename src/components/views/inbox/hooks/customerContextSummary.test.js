/**
 * customerContextSummary — unit tests for the pure helpers behind
 * the inbox customer-context panel.
 *
 * Run: npx vitest run src/components/views/inbox/hooks/customerContextSummary.test.js
 */

import { describe, it, expect } from "vitest";
import {
  buildCustomerSummary,
  formatBookingDate,
  waMeLink,
  telLink,
} from "./customerContextSummary.js";

describe("buildCustomerSummary", () => {
  it("returns empty string when human is null", () => {
    expect(buildCustomerSummary({ human: null, dogs: [], hasPastGroom: false })).toBe("");
  });

  it("returns 'on file with no dogs' when human exists but has no dogs", () => {
    const human = { id: "h1", fullName: "Sam Smith" };
    expect(
      buildCustomerSummary({ human, dogs: [], hasPastGroom: false }),
    ).toBe("On file with no dogs yet.");
  });

  it("returns first-time-visitor copy when dogs exist but no past groom", () => {
    const human = { id: "h1" };
    const dogs = [{ id: "d1", name: "Rex" }];
    expect(
      buildCustomerSummary({ human, dogs, hasPastGroom: false }),
    ).toBe("First-time visitor — Rex on file, no past grooms yet.");
  });

  it("pluralises dogs when there's more than one and no past groom", () => {
    const human = { id: "h1" };
    const dogs = [
      { id: "d1", name: "Rex" },
      { id: "d2", name: "Bella" },
    ];
    expect(
      buildCustomerSummary({ human, dogs, hasPastGroom: false }),
    ).toBe("First-time visitor — 2 dogs on file, no past grooms yet.");
  });

  it("says 'returning client' without repeating the groom list's dates", () => {
    const human = { id: "h1" };
    expect(
      buildCustomerSummary({ human, dogs: [{ id: "d1", name: "Rex" }], hasPastGroom: true }),
    ).toBe("Returning client — Rex.");
  });

  it("uses the dog count for a returning client with 2+ dogs", () => {
    const human = { id: "h1" };
    const dogs = [
      { id: "d1", name: "Rex" },
      { id: "d2", name: "Bella" },
      { id: "d3", name: "Spike" },
    ];
    expect(buildCustomerSummary({ human, dogs, hasPastGroom: true })).toBe(
      "Returning client — 3 dogs.",
    );
  });
});

describe("buildCustomerSummary — archived dogs", () => {
  const human = { id: "h1" };
  const max = { id: "d9", name: "Max", archivedAt: "2026-06-01T10:00:00Z" };

  it("counts only active dogs", () => {
    expect(
      buildCustomerSummary({ human, dogs: [{ id: "d1", name: "Rex" }, max], hasPastGroom: true }),
    ).toBe("Returning client — Rex.");
  });

  it("never says 'no dogs yet' when every dog is archived", () => {
    expect(buildCustomerSummary({ human, dogs: [max], hasPastGroom: true })).toBe(
      "Returning client — no active dogs.",
    );
    expect(buildCustomerSummary({ human, dogs: [max], hasPastGroom: false })).toBe(
      "No active dogs on file.",
    );
  });
});

describe("formatBookingDate", () => {
  it("returns empty string for falsy input", () => {
    expect(formatBookingDate(null)).toBe("");
    expect(formatBookingDate("")).toBe("");
    expect(formatBookingDate(undefined)).toBe("");
  });

  it("formats a valid YYYY-MM-DD as UK short", () => {
    const out = formatBookingDate("2026-05-12");
    // Tue 12 May (or similar)
    expect(out).toMatch(/12 May/);
  });

  it("falls back to the raw string when it doesn't parse", () => {
    expect(formatBookingDate("not-a-date")).toBe("not-a-date");
  });
});

describe("waMeLink", () => {
  it("returns null for empty or missing input", () => {
    expect(waMeLink(null)).toBeNull();
    expect(waMeLink("")).toBeNull();
    expect(waMeLink(undefined)).toBeNull();
  });

  it("normalises UK numbers to E.164 digits and prefixes wa.me", () => {
    expect(waMeLink("+44 7700 900000")).toBe("https://wa.me/447700900000");
    // Leading "00" international dial prefix is stripped — "0044…" is
    // the international form of a UK number, not a separate country.
    expect(waMeLink("(0044) 7700 900000")).toBe("https://wa.me/447700900000");
  });

  it("returns null when nothing-digit is left after stripping", () => {
    expect(waMeLink("(no number)")).toBeNull();
  });
});

describe("telLink", () => {
  it("returns null for empty or missing input", () => {
    expect(telLink(null)).toBeNull();
    expect(telLink("")).toBeNull();
    expect(telLink("   ")).toBeNull();
  });

  it("normalises the phone into a clean tel: link", () => {
    expect(telLink("+44 7700 900000")).toBe("tel:+447700900000");
  });
});
