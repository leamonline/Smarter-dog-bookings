import { describe, expect, it } from "vitest";
import { bookingDraftKey, draftHasDogs, type BookingDraft } from "./wizardDraft";

const draft = (over: Partial<BookingDraft> = {}): BookingDraft => ({
  step: 2,
  selectedDogs: [{ dogId: "d1", name: "Alfie", size: "small" }],
  services: {},
  selectedDate: null,
  slotAllocation: null,
  ...over,
});

describe("bookingDraftKey", () => {
  // Customers have drafts stored under this exact string. Changing it would
  // silently orphan every half-finished booking.
  it("is namespaced per customer under the existing prefix", () => {
    expect(bookingDraftKey("human-1")).toBe("sdb:draft:booking:human-1");
  });

  it("gives two customers two different keys", () => {
    expect(bookingDraftKey("a")).not.toBe(bookingDraftKey("b"));
  });
});

describe("draftHasDogs", () => {
  it("is false with no draft", () => {
    expect(draftHasDogs(null)).toBe(false);
  });

  it("is false for an empty selection", () => {
    expect(draftHasDogs(draft({ selectedDogs: [] }))).toBe(false);
  });

  it("is true once a dog is chosen", () => {
    expect(draftHasDogs(draft())).toBe(true);
  });

  it("reads defensively: storage is a trust boundary, so a missing list is just false", () => {
    const corrupt = { step: 1 } as unknown as BookingDraft;
    expect(draftHasDogs(corrupt)).toBe(false);
  });
});
