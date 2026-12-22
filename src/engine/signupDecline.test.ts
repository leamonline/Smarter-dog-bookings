import { describe, expect, it } from "vitest";
import { declineTextBlock, declineTextOutcome, defaultDeclineText } from "./signupDecline";

const dogs = (...names: string[]) => names.map((name) => ({ name }));

describe("defaultDeclineText", () => {
  it("names the customer and every dog", () => {
    expect(defaultDeclineText({ name: "Alex Taylor", activeDogs: dogs("Milo", "Luna", "Bo") }))
      .toBe("Hi Alex, thanks for signing up with Smarter Dog Grooming. We're sorry, but we can't take Milo, Luna and Bo on at the moment. Thank you for thinking of us.");
  });
  it("reads properly with no names on file", () => {
    const text = defaultDeclineText({ name: "Unnamed customer", activeDogs: dogs("Unnamed dog") });
    expect(text).toContain("Hi there,");
    expect(text).toContain("can't take your dog on");
  });
});

describe("declineTextBlock", () => {
  it("allows a mobile and blocks a STOP, a landline and a missing number", () => {
    expect(declineTextBlock({ phone: "07700 900123" })).toBeNull();
    expect(declineTextBlock({ phone: "07700 900123", smsOptedOut: true })).toMatch(/opted out/);
    expect(declineTextBlock({ phone: "0161 496 0000" })).toMatch(/can't receive texts/);
    expect(declineTextBlock({ phone: null })).toMatch(/No mobile/);
  });
});

describe("declineTextOutcome", () => {
  it.each([
    [undefined, { ok: true, recorded: true }, { status: "accepted", recorded: true }],
    [undefined, { ok: true, recorded: false }, { status: "accepted", recorded: false }],
    [409, { error: "recipient opted out", detail: "Opted out." }, { status: "not_sent", detail: "Opted out." }],
    [502, { ok: false, outcome: "not_sent", error: "send failed" }, { status: "not_sent", detail: "send failed" }],
    [502, { ok: false, outcome: "unknown", error: "?" }, { status: "unknown" }],
    [500, { error: "internal error" }, { status: "unknown" }],
    [undefined, null, { status: "unknown" }],
  ])("reads status %s", (status, reply, expected) => {
    expect(declineTextOutcome(status, reply)).toEqual(expected);
  });
});
