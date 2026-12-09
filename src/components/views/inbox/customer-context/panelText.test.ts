import { describe, expect, it } from "vitest";
import { formatAddress, panelSubtitle } from "./panelText";

describe("panelSubtitle", () => {
  it("names one dog with its breed", () => {
    expect(panelSubtitle([{ name: "ruby", breed: "lhasa apso" }])).toBe("Ruby · Lhasa Apso");
  });
  it("names the dog alone when the breed is missing", () => {
    expect(panelSubtitle([{ name: "Ruby", breed: null }])).toBe("Ruby");
  });
  it("lists several dogs by name", () => {
    expect(panelSubtitle([{ name: "Ruby" }, { name: "Max" }, { name: "Bella" }])).toBe("Ruby, Max and Bella");
  });
  it("says nothing with no dogs", () => {
    expect(panelSubtitle([])).toBe("");
    expect(panelSubtitle(null)).toBe("");
  });
});

describe("formatAddress", () => {
  it("writes an address typed in capitals in normal case, keeping the postcode", () => {
    expect(formatAddress("12 EXAMPLE STREET, MOSSLEY, ASHTON-UNDER-LYNE, OL5 0XX")).toBe(
      "12 Example Street, Mossley, Ashton-under-Lyne, OL5 0XX",
    );
  });
  it("does the same for all lower case", () => {
    expect(formatAddress("4 mill lane, stalybridge, sk15 2ab")).toBe("4 Mill Lane, Stalybridge, SK15 2AB");
  });
  it("leaves mixed case as typed", () => {
    expect(formatAddress("3 McAllister Court, Hyde")).toBe("3 McAllister Court, Hyde");
  });
  it("returns an empty string for nothing", () => {
    expect(formatAddress("  ")).toBe("");
    expect(formatAddress(null)).toBe("");
  });
});
