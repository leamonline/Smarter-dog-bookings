import { describe, expect, it } from "vitest";
import {
  isApprovalRequired,
  parseRescheduleSource,
  readRepeatRequest,
  readSuggestedSlot,
} from "./wizardEntry";

const ID = "40000000-0000-4000-8000-000000000001";
const OTHER_ID = "40000000-0000-4000-8000-000000000002";
const labels = { id: ID, dateLabel: "15 June", timeLabel: "9:00am", dogName: "Alfie" };

describe("parseRescheduleSource", () => {
  it("is null for an ordinary booking", () => {
    expect(parseRescheduleSource("", null)).toBeNull();
    expect(parseRescheduleSource("?date=2099-06-15", undefined)).toBeNull();
  });

  it("uses the route-state labels when they match the URL's booking id", () => {
    expect(parseRescheduleSource(`?reschedule=${ID}`, { rescheduleFrom: labels })).toEqual(labels);
  });

  it("drops another account’s cached dog labels without changing the operation", () => {
    const state = { humanId: "a", rescheduleFrom: labels };
    expect(parseRescheduleSource(`?reschedule=${ID}`, state, "a")).toEqual(labels);
    expect(parseRescheduleSource(`?reschedule=${ID}`, state, "b")).toEqual({ id: ID });
    expect(parseRescheduleSource(`?reschedule=${ID}`, { rescheduleFrom: labels }, "b")).toEqual({ id: ID });
  });

  it("keeps reschedule mode, without labels, when route state is lost on refresh", () => {
    expect(parseRescheduleSource(`?reschedule=${ID}`, null)).toEqual({ id: ID });
  });

  it("drops labels that belong to a different booking", () => {
    expect(parseRescheduleSource(`?reschedule=${OTHER_ID}`, { rescheduleFrom: labels })).toEqual({
      id: OTHER_ID,
    });
  });

  it("marks a malformed id invalid", () => {
    expect(parseRescheduleSource("?reschedule=not-a-uuid", null)).toEqual({
      id: "not-a-uuid",
      invalid: true,
    });
    expect(parseRescheduleSource("?reschedule=", null)).toEqual({ id: "", invalid: true });
  });

  it("fails closed when route state says reschedule but the URL has lost its id", () => {
    expect(parseRescheduleSource("", { rescheduleFrom: labels })).toEqual({ id: ID, invalid: true });
  });
});

describe("isApprovalRequired", () => {
  it("needs approval=request on top of a valid reschedule", () => {
    expect(isApprovalRequired("?approval=request", { id: ID })).toBe(true);
  });

  it("is false without a reschedule", () => {
    expect(isApprovalRequired("?approval=request", null)).toBe(false);
  });

  it("is false for an invalid reschedule", () => {
    expect(isApprovalRequired("?approval=request", { id: "x", invalid: true })).toBe(false);
  });

  it("is false for any other approval value or none", () => {
    expect(isApprovalRequired("?approval=yes", { id: ID })).toBe(false);
    expect(isApprovalRequired("", { id: ID })).toBe(false);
  });
});

describe("readSuggestedSlot", () => {
  it("returns a real ISO date and the time as given", () => {
    expect(readSuggestedSlot("?date=2099-06-15&time=09:30")).toEqual({
      date: "2099-06-15",
      time: "09:30",
    });
  });

  it("returns nulls when neither is present", () => {
    expect(readSuggestedSlot("")).toEqual({ date: null, time: null });
  });

  it("rejects a date that is not YYYY-MM-DD", () => {
    expect(readSuggestedSlot("?date=15/06/2099").date).toBeNull();
    expect(readSuggestedSlot("?date=2099-6-5").date).toBeNull();
    expect(readSuggestedSlot("?date=").date).toBeNull();
  });

  it("rejects a date-shaped string that does not parse", () => {
    expect(readSuggestedSlot("?date=2099-13-45").date).toBeNull();
  });

  it("passes the time through untouched even when no date is valid", () => {
    expect(readSuggestedSlot("?date=nope&time=10:00")).toEqual({ date: null, time: "10:00" });
  });
});

describe("readRepeatRequest", () => {
  const repeatFrom = [{ dogId: "a", service: "full-groom" }];

  it("reads the entries when ?again=1 is set", () => {
    expect(readRepeatRequest("?again=1", { repeatFrom }, false)).toEqual(repeatFrom);
  });

  it("is empty without ?again=1, or with any other value", () => {
    expect(readRepeatRequest("", { repeatFrom }, false)).toEqual([]);
    expect(readRepeatRequest("?again=true", { repeatFrom }, false)).toEqual([]);
  });

  it("is empty during a reschedule", () => {
    expect(readRepeatRequest("?again=1", { repeatFrom }, true)).toEqual([]);
  });

  it("trusts nothing in route state", () => {
    expect(readRepeatRequest("?again=1", null, false)).toEqual([]);
    expect(readRepeatRequest("?again=1", { repeatFrom: "junk" }, false)).toEqual([]);
    expect(readRepeatRequest("?again=1", { repeatFrom: [{ dogId: 3 }] }, false)).toEqual([]);
  });
});
