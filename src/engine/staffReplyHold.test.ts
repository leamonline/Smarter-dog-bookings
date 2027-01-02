import { describe, expect, it } from "vitest";
import {
  holdAdvice, holdAuthor, holdEventText, holdFacts, holdHeadline, otherMessagesSince,
  ownerExit, ownerExitWarning, replySentMessage, type StaffReplyHold,
} from "./staffReplyHold";

const hold: StaffReplyHold = {
  attemptId: "a1", requestId: "r1", channel: "whatsapp", kind: "typed",
  humanId: "h1", conversationId: "c1", customerName: "Ann Lee", body: "See you at 10", staffName: "Sam",
  createdAt: "2027-01-01T10:00:00Z", sender: "finished", provider: "unknown", delivery: "unknown",
  canStop: false, canConfirm: false, ownerExitFrom: "2027-01-01T10:10:00Z", history: [],
};
const claimed = { ...hold, sender: "claimed", provider: "not_called", canStop: true, ownerExitFrom: null };
const accepted = { ...hold, provider: "accepted", canConfirm: true, ownerExitFrom: null };

describe("the three facts", () => {
  it("are kept apart, and acceptance is never shown as delivery", () => {
    expect(holdFacts(accepted)).toEqual([
      { label: "Our system", value: "Finished" },
      { label: "WhatsApp", value: "Accepted it" },
      { label: "Delivery", value: "Not known" },
    ]);
    expect(holdHeadline(accepted)).toBe("WhatsApp accepted this reply");
  });

  it("says it does not know rather than guess at a state it has not met", () => {
    expect(holdFacts({ ...hold, sender: "new_state" })[0].value).toBe("Not known");
  });
});

describe("headline and advice", () => {
  it.each([
    [claimed, "This reply has not gone yet", "Stop it"],
    [hold, "We can’t tell if this reply was sent", "could get it twice"],
    [{ ...accepted, delivery: "delivered" }, "This reply arrived", "Confirm this"],
    [{ ...accepted, channel: "sms" as const, delivery: "failed" }, "Text provider accepted this reply but couldn’t deliver it", "Confirm this"],
  ])("matches the state %#", (state, headline, advice) => {
    expect(holdHeadline(state)).toBe(headline);
    expect(holdAdvice(state)).toContain(advice);
    expect(holdAdvice(state)).toContain("You can still phone them");
  });

  it("says who sent it, and when nobody did", () => {
    expect(holdAuthor(hold)).toBe("Typed by Sam");
    expect(holdAuthor({ ...hold, kind: "draft" })).toBe("AI draft approved by Sam");
    expect(holdAuthor({ ...hold, kind: "draft", staffName: null })).toBe("Automatic AI draft");
  });
});

describe("the owner route", () => {
  const at = (time: string) => Date.parse(`2027-01-01T${time}Z`);
  it("opens at the time the database gives, not before", () => {
    expect(ownerExit(hold, at("10:09:59"))).toBe("too_soon");
    expect(ownerExit(hold, at("10:10:00"))).toBe("open");
  });
  it("is never offered where the answer can be had another way", () => {
    expect(ownerExit(claimed, at("23:00:00"))).toBe("not_offered");
    expect(ownerExit(accepted, at("23:00:00"))).toBe("not_offered");
  });
  it("warns that it may still go out only when the sender never finished", () => {
    expect(ownerExitWarning(hold)).toContain("may still arrive");
    expect(ownerExitWarning(hold)).not.toContain("could still go out");
    expect(ownerExitWarning({ ...hold, sender: "permitted" })).toContain("could still go out");
  });
});

describe("other messages since", () => {
  const out = (content: string, at: string) => ({ direction: "outbound", content, sent_at: `2027-01-01T${at}Z` });
  it("lists what went out after the reply began, but never one that could be the reply", () => {
    const messages = [
      out("Before", "09:59:00"),
      out("See you at 10", "10:01:00"),
      { ...out("Hello?", "10:02:00"), direction: "inbound" },
      out("[template:reminder] Rex", "10:03:00"),
    ];
    expect(otherMessagesSince(messages, hold).map((message) => message.content)).toEqual(["[template:reminder] Rex"]);
  });
});

describe("history", () => {
  const event = (kind: string, extra = {}) => ({ at: "", kind, by: null, note: null, facts: {}, ...extra });
  it("reads as sentences", () => {
    expect(holdEventText(event("claimed", { by: "Sam" }), "whatsapp")).toBe("Sam pressed Send");
    expect(holdEventText(event("provider_answer", { facts: { says: "unknown" } }), "sms")).toBe("Text provider gave no clear answer");
    expect(holdEventText(event("receipt", { facts: { says: "delivered" } }), "whatsapp")).toBe("Receipt: WhatsApp delivered it");
    expect(holdEventText(event("owner_review", { by: "Jo" }), "whatsapp")).toBe("Jo asked the owner to look");
    expect(holdEventText(event("something_new"), "whatsapp")).toBe("Something else was recorded");
  });
});

it("does not say a repeated reply was sent again", () => {
  expect(replySentMessage({ code: "reply_already_handled" }, "Reply sent")).toBe("That reply had already been sent, so it wasn’t sent again. To send the same words as a new message, write them again");
  expect(replySentMessage({}, "Reply sent")).toBe("Reply sent");
});
