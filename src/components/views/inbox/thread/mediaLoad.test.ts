import { describe, expect, it } from "vitest";
import { canLoadInboundMedia, MEDIA_ID_LIFETIME_MS } from "./mediaLoad";
import { parseMessageContent } from "./messageContent";

const NOW = Date.parse("2026-12-04T11:00:00Z");

function message(overrides: Record<string, unknown> = {}) {
  return {
    id: "msg-1",
    direction: "inbound",
    channel: "whatsapp",
    content: "[video message — no text content]",
    sent_at: "2026-12-02T13:25:00Z",
    media_path: null,
    ...overrides,
  };
}

function check(overrides: Record<string, unknown> = {}, now = NOW) {
  const m = message(overrides);
  return canLoadInboundMedia(m, parseMessageContent(m.content as string), now);
}

describe("canLoadInboundMedia", () => {
  // Meta keeps a webhook's media id for 7 days.
  it("uses Meta's 7-day media-id lifetime", () => {
    expect(MEDIA_ID_LIFETIME_MS).toBe(7 * 24 * 60 * 60 * 1000);
  });

  it("offers to load an unstored video, photo, sticker or voice note still within 7 days", () => {
    expect(check()).toBe(true);
    expect(check({ content: "[image message — no text content]" })).toBe(true);
    expect(check({ content: "[sticker message — no text content]" })).toBe(true);
    expect(check({ content: "[audio message — no text content]" })).toBe(true);
  });

  it("stops offering once the media id has expired on Meta", () => {
    const sent = Date.parse("2026-12-02T13:25:00Z");
    expect(check({}, sent + MEDIA_ID_LIFETIME_MS - 60_000)).toBe(true);
    expect(check({}, sent + MEDIA_ID_LIFETIME_MS)).toBe(false);
  });

  it("does not offer when the media is already stored", () => {
    expect(check({ media_path: "conv-1/msg-1.mp4" })).toBe(false);
  });

  it("does not offer for types the pipeline doesn't fetch", () => {
    expect(check({ content: "[document message — no text content]" })).toBe(false);
    expect(check({ content: "[location message — no text content]" })).toBe(false);
  });

  it("does not offer for outbound, SMS or app messages, or plain text", () => {
    expect(check({ direction: "outbound" })).toBe(false);
    expect(check({ channel: "sms" })).toBe(false);
    expect(check({ channel: "app" })).toBe(false);
    expect(check({ content: "Thankyou x" })).toBe(false);
  });

  it("treats a missing channel as WhatsApp, as the bubble does", () => {
    expect(check({ channel: undefined })).toBe(true);
  });

  it("does not offer without a message id or a readable time", () => {
    expect(check({ id: undefined })).toBe(false);
    expect(check({ sent_at: null })).toBe(false);
    expect(check({ sent_at: "not a date" })).toBe(false);
  });

  // A clock running behind Meta's must not hide a message that just arrived.
  it("still offers a message stamped slightly in the future", () => {
    expect(check({ sent_at: "2026-12-04T11:02:00Z" })).toBe(true);
  });
});
