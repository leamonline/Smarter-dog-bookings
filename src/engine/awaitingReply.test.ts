import { describe, expect, it } from "vitest";
import { awaitingReplyCutoff, customerWroteLast, isAwaitingReply } from "./awaitingReply";

const NOW = Date.parse("2026-12-21T12:00:00Z");
const DAY = 24 * 60 * 60 * 1000;
const ago = (ms: number) => new Date(NOW - ms).toISOString();
const inbound = (ms: number, extra = {}) => ({
  channel: "whatsapp",
  last_inbound_at: ago(ms),
  last_message_direction: "inbound",
  ...extra,
});

describe("isAwaitingReply", () => {
  it.each([
    ["unread", { unread_count: 2 }],
    ["read but not answered", { unread_count: 0 }],
    ["answered before, then the customer wrote again", { last_outbound_at: ago(DAY) }],
    ["by text message", { channel: "sms" }],
  ])("counts a customer message: %s", (_name, extra) => {
    expect(isAwaitingReply(inbound(60_000, extra), NOW)).toBe(true);
  });

  it("stops counting once staff have replied", () => {
    expect(isAwaitingReply({
      last_inbound_at: ago(DAY), last_outbound_at: ago(1000), last_message_direction: "outbound",
    }, NOW)).toBe(false);
  });

  it("counts 13 days and exactly 14 days, but not a millisecond more or 15 days", () => {
    expect(isAwaitingReply(inbound(13 * DAY), NOW)).toBe(true);
    expect(isAwaitingReply(inbound(14 * DAY), NOW)).toBe(true);
    expect(isAwaitingReply(inbound(14 * DAY + 1), NOW)).toBe(false);
    expect(isAwaitingReply(inbound(15 * DAY, { unread_count: 3 }), NOW)).toBe(false);
    expect(awaitingReplyCutoff(NOW)).toBe(ago(14 * DAY));
  });

  it("leaves out chats marked done and numbers that said STOP", () => {
    expect(isAwaitingReply(inbound(1000, { closed_at: ago(1) }), NOW)).toBe(false);
    expect(isAwaitingReply(inbound(1000, { whatsapp_opted_out_at: ago(1000) }), NOW)).toBe(false);
    expect(isAwaitingReply(inbound(1000, { human_id: "h", humans: { whatsapp_opted_out: true } }), NOW)).toBe(false);
    // A WhatsApp STOP does not stop a text message being answered.
    expect(isAwaitingReply(inbound(1000, { channel: "sms", human_id: "h", humans: { whatsapp_opted_out: true } }), NOW)).toBe(true);
  });

  it("never counts a chat without a customer message, or with an unreadable time", () => {
    expect(isAwaitingReply(null, NOW)).toBe(false);
    expect(isAwaitingReply({ last_outbound_at: ago(1) }, NOW)).toBe(false);
    expect(isAwaitingReply({ last_inbound_at: "nonsense", last_message_direction: "inbound" }, NOW)).toBe(false);
  });

  it("falls back to the two times on rows with no recorded direction", () => {
    expect(customerWroteLast({ last_inbound_at: ago(1), last_outbound_at: ago(2) })).toBe(true);
    expect(customerWroteLast({ last_inbound_at: ago(2), last_outbound_at: ago(1) })).toBe(false);
  });
});
