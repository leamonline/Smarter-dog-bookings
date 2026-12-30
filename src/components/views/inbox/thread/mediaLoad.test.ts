import { describe, expect, it } from "vitest";
import {
  canLoadInboundMedia,
  INGEST_GRACE_MS,
  isInboundMediaExpired,
  MEDIA_ID_LIFETIME_MS,
  msUntilLoadOffered,
} from "./mediaLoad";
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

  // The webhook saves media itself within seconds; offering Load in that
  // window only makes the bubble flash a button before the player.
  it("waits 2 minutes before offering, so the automatic save can finish first", () => {
    expect(INGEST_GRACE_MS).toBe(2 * 60 * 1000);
    const sent = Date.parse("2026-12-04T10:58:00Z");
    expect(check({ sent_at: "2026-12-04T10:58:00Z" }, sent)).toBe(false);
    expect(check({ sent_at: "2026-12-04T10:58:00Z" }, sent + INGEST_GRACE_MS - 1)).toBe(false);
    expect(check({ sent_at: "2026-12-04T10:58:00Z" }, sent + INGEST_GRACE_MS)).toBe(true);
  });

  // A clock running behind Meta's sees a fresh message as from the future.
  it("treats a message stamped slightly in the future as just arrived", () => {
    expect(check({ sent_at: "2026-12-04T11:01:00Z" })).toBe(false);
  });
});

describe("msUntilLoadOffered", () => {
  function wait(overrides: Record<string, unknown> = {}, now = NOW) {
    const m = message(overrides);
    return msUntilLoadOffered(m, parseMessageContent(m.content as string), now);
  }

  it("says how long until the button appears for a message still in the grace period", () => {
    const sent = Date.parse("2026-12-04T10:59:30Z");
    expect(wait({ sent_at: "2026-12-04T10:59:30Z" }, sent + 30_000)).toBe(INGEST_GRACE_MS - 30_000);
  });

  it("counts a future stamp's wait from that stamp", () => {
    expect(wait({ sent_at: "2026-12-04T11:01:00Z" })).toBe(60_000 + INGEST_GRACE_MS);
  });

  it("has nothing to wait for once the button is offered", () => {
    expect(wait()).toBeNull();
  });

  it("has nothing to wait for when the button will never be offered", () => {
    const fresh = { sent_at: "2026-12-04T10:59:30Z" };
    expect(wait({ ...fresh, media_path: "conv-1/msg-1.mp4" })).toBeNull();
    expect(wait({ ...fresh, direction: "outbound" })).toBeNull();
    expect(wait({ ...fresh, content: "[document message — no text content]" })).toBeNull();
    expect(wait({ sent_at: "not a date" })).toBeNull();
    expect(wait({}, Date.parse("2026-12-02T13:25:00Z") + MEDIA_ID_LIFETIME_MS)).toBeNull();
  });
});

describe("isInboundMediaExpired", () => {
  const sent = Date.parse("2026-12-02T13:25:00Z");

  function expired(overrides: Record<string, unknown> = {}, now = sent + MEDIA_ID_LIFETIME_MS) {
    const m = message(overrides);
    return isInboundMediaExpired(m, parseMessageContent(m.content as string), now);
  }

  it("says an unstored attachment has expired once Meta's 7 days are up", () => {
    expect(expired({}, sent + MEDIA_ID_LIFETIME_MS - 1)).toBe(false);
    expect(expired({}, sent + MEDIA_ID_LIFETIME_MS)).toBe(true);
    expect(expired({ content: "[audio message — no text content]" })).toBe(true);
  });

  it("never says so for a stored attachment, which plays from our own copy", () => {
    expect(expired({ media_path: "conv-1/msg-1.mp4" })).toBe(false);
  });

  // The inbox never fetches these, so "no longer available" would mislead.
  it("never says so for types the pipeline doesn't fetch", () => {
    expect(expired({ content: "[document message — no text content]" })).toBe(false);
    expect(expired({ content: "[location message — no text content]" })).toBe(false);
  });

  it("never says so for outbound, SMS or app messages, or without a readable time", () => {
    expect(expired({ direction: "outbound" })).toBe(false);
    expect(expired({ channel: "sms" })).toBe(false);
    expect(expired({ channel: "app" })).toBe(false);
    expect(expired({ sent_at: "not a date" })).toBe(false);
  });
});
