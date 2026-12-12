import { describe, expect, it } from "vitest";
import type { ServiceId, WizardDog } from "../types/index";
import {
  buildTerminalSummary,
  pickHero,
  receiptChangeGuidance,
  restoredBooking,
  terminalKind,
  type ChangeGuidancePreview,
} from "./bookingReceipt";

const NONE = { allowCancellations: null };
const policy = (allowCancellations: boolean | null) => ({ allowCancellations });
const preview = (over: ChangeGuidancePreview = {}): ChangeGuidancePreview => ({
  allowCancellations: true,
  allowRescheduling: true,
  passed: false,
  ...over,
});

const BOTH = "Need to change something? Head to your dashboard, or message us on WhatsApp.";
const ALL_OFF = "Need to change something? Message us on WhatsApp.";
const MOVE_ONLY = "Need to move it? You can do that from your dashboard. To cancel, message us on WhatsApp.";
const CANCEL_ONLY = "Need to cancel? You can do that from your dashboard. To move it, message us on WhatsApp.";
const CLOSED = "It's too close to the day to change online, so if anything comes up, message us on WhatsApp.";
const OPEN = "Need to change something? You can move or cancel it from your dashboard.";

describe("receiptChangeGuidance", () => {
  it("offers both routes rather than guessing when there is no server answer", () => {
    expect(receiptChangeGuidance(null, NONE)).toBe(BOTH);
  });

  it("offers both routes when the policy is unknown and the preview says nothing either way", () => {
    expect(receiptChangeGuidance(preview({ allowCancellations: null, allowRescheduling: null }), NONE)).toBe(BOTH);
  });

  it("points at the dashboard for both when changes are open for this visit", () => {
    expect(receiptChangeGuidance(preview(), policy(true))).toBe(OPEN);
  });

  it("says it is too close once the deadline has passed", () => {
    expect(receiptChangeGuidance(preview({ passed: true }), policy(true))).toBe(CLOSED);
  });

  it("sends moving to WhatsApp when only moving is switched off", () => {
    expect(receiptChangeGuidance(preview({ allowRescheduling: false }), policy(true))).toBe(CANCEL_ONLY);
  });

  describe("when cancellations are off", () => {
    it("by the preview, with moving unreported (the older server): moving follows cancelling", () => {
      expect(receiptChangeGuidance(preview({ allowCancellations: false, allowRescheduling: null }), NONE)).toBe(ALL_OFF);
    });

    it("by the policy alone, with moving unreported: WhatsApp for everything", () => {
      expect(receiptChangeGuidance(null, policy(false))).toBe(ALL_OFF);
    });

    it("but moving still on: the dashboard moves it, WhatsApp cancels", () => {
      expect(receiptChangeGuidance(preview({ allowCancellations: false, allowRescheduling: true }), NONE)).toBe(MOVE_ONLY);
    });

    it("and the deadline has passed: nothing can be done online", () => {
      expect(
        receiptChangeGuidance(preview({ allowCancellations: false, allowRescheduling: true, passed: true }), NONE),
      ).toBe(ALL_OFF);
    });

    it("and moving is off too: WhatsApp for everything", () => {
      expect(receiptChangeGuidance(preview({ allowCancellations: false, allowRescheduling: false }), NONE)).toBe(ALL_OFF);
    });
  });
});

describe("terminalKind", () => {
  const f = (booked: boolean, waitlistJoined: boolean, requestSent: boolean) => ({ booked, waitlistJoined, requestSent });

  it("is null while the flow is still running", () => {
    expect(terminalKind(f(false, false, false))).toBeNull();
  });

  it("shows the booked screen", () => {
    expect(terminalKind(f(true, false, false))).toBe("booked");
  });

  it("shows the waitlist screen when nothing was booked", () => {
    expect(terminalKind(f(false, true, false))).toBe("waitlisted");
  });

  it("prefers booked over waitlisted when both flags are set", () => {
    expect(terminalKind(f(true, true, false))).toBe("booked");
  });

  it("lets a sent request win over everything else", () => {
    expect(terminalKind(f(false, false, true))).toBe("requestSent");
    expect(terminalKind(f(true, false, true))).toBe("requestSent");
    expect(terminalKind(f(false, true, true))).toBe("requestSent");
    expect(terminalKind(f(true, true, true))).toBe("requestSent");
  });
});

describe("buildTerminalSummary", () => {
  const date = "2099-06-15";

  it("names one dog on its own", () => {
    expect(buildTerminalSummary({ dogNames: ["Alfie"], selectedDate: date, dropOffTime: "09:00" }).dogNameStr).toBe("Alfie");
  });

  it("joins two dogs with an ampersand", () => {
    expect(buildTerminalSummary({ dogNames: ["Alfie", "Bea"], selectedDate: date, dropOffTime: "09:00" }).dogNameStr).toBe("Alfie & Bea");
  });

  it("uses commas and a final ampersand for three or more", () => {
    expect(buildTerminalSummary({ dogNames: ["A", "B", "C"], selectedDate: date, dropOffTime: "09:00" }).dogNameStr).toBe("A, B & C");
  });

  it("writes the date in full, British style", () => {
    expect(buildTerminalSummary({ dogNames: ["A"], selectedDate: date, dropOffTime: "09:00" }).dateLabel).toBe("Monday, 15 June 2099");
  });

  it("has no date label without a date", () => {
    expect(buildTerminalSummary({ dogNames: ["A"], selectedDate: null, dropOffTime: "09:00" }).dateLabel).toBe("");
  });

  it.each([
    ["09:00", "9:00am"],
    ["00:30", "0:30am"],
    ["11:45", "11:45am"],
    ["12:00", "12:00pm"],
    ["12:30", "12:30pm"],
    ["13:15", "1:15pm"],
    ["16:00", "4:00pm"],
  ])("writes %s as %s", (given, expected) => {
    expect(buildTerminalSummary({ dogNames: ["A"], selectedDate: date, dropOffTime: given }).timeLabel).toBe(expected);
  });

  // Preserved quirks. These are what the code did when it lived in the wizard,
  // and a terminal screen cannot be reached in either state today. They are
  // pinned so that a tidy-up is a decision, not an accident.
  it("keeps the quirk for a missing slot", () => {
    expect(buildTerminalSummary({ dogNames: ["A"], selectedDate: date, dropOffTime: undefined }).timeLabel).toBe("0:undefinedam");
  });

  it("keeps the quirk for no dogs", () => {
    expect(buildTerminalSummary({ dogNames: [], selectedDate: date, dropOffTime: "09:00" }).dogNameStr).toBe(" & undefined");
  });
});

describe("pickHero", () => {
  const sel = (id: string): WizardDog => ({ dogId: id, name: id, size: "small" }) as WizardDog;
  const services = { a: "full-groom", b: "bath-and-brush" } as Record<string, ServiceId>;

  it("takes the first chosen dog that has a photo, and that dog's service", () => {
    expect(
      pickHero([sel("a"), sel("b")], [{ id: "a", photoPath: null }, { id: "b", photoPath: "b.jpg" }], services),
    ).toEqual({ photoPath: "b.jpg", serviceId: "bath-and-brush" });
  });

  it("falls back to the first dog's service when nobody has a photo", () => {
    expect(
      pickHero([sel("a"), sel("b")], [{ id: "a" }, { id: "b" }], services),
    ).toEqual({ photoPath: null, serviceId: "full-groom" });
  });

  it("ignores a photo on a dog that was not chosen", () => {
    expect(pickHero([sel("a")], [{ id: "a" }, { id: "z", photoPath: "z.jpg" }], services)).toEqual({
      photoPath: null,
      serviceId: "full-groom",
    });
  });

  it("has no service when the hero dog has none chosen", () => {
    expect(pickHero([sel("a")], [{ id: "a" }], {})).toEqual({ photoPath: null, serviceId: null });
  });

  it("copes with no dogs at all", () => {
    expect(pickHero([], [], {})).toEqual({ photoPath: null, serviceId: null });
  });
});

describe("restoredBooking", () => {
  const savedBooking = { humanId: "h1", bookingIds: ["b1"], dogIds: ["d1"] };

  it("only restores the receipt for the signed-in customer", () => {
    expect(restoredBooking({ savedBooking }, "h1")).toEqual(savedBooking);
    expect(restoredBooking({ savedBooking }, "h2")).toBeNull();
    expect(restoredBooking(null, "h1")).toBeNull();
  });

  it("does not use malformed identifiers from browser history", () => {
    expect(restoredBooking({ savedBooking: { ...savedBooking, bookingIds: [{}] } }, "h1")).toBeNull();
    expect(restoredBooking({ savedBooking: { ...savedBooking, dogIds: [""] } }, "h1")).toBeNull();
  });
});
