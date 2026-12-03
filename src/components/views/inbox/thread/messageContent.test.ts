import { describe, it, expect } from "vitest";
import {
  parseMessageContent,
  presentTemplate,
  previewMessageText,
  textForSmsRetry,
} from "./messageContent";

describe("parseMessageContent", () => {
  it("parses a WhatsApp template send into id + ordered values", () => {
    expect(
      parseMessageContent("[template:ready_for_collection_v1] Cooper · 10"),
    ).toEqual({
      kind: "template",
      templateId: "ready_for_collection_v1",
      values: ["Cooper", "10"],
      rawArgs: "Cooper · 10",
    });
  });

  it("parses an SMS template send (already-rendered text, no separator)", () => {
    const sms = "[template:booking_confirmed_v1] Hi Cooper, your Full Groom is confirmed.";
    expect(parseMessageContent(sms)).toEqual({
      kind: "template",
      templateId: "booking_confirmed_v1",
      values: ["Hi Cooper, your Full Groom is confirmed."],
      rawArgs: "Hi Cooper, your Full Groom is confirmed.",
    });
  });

  it("treats the reaction placeholder as a reaction with no emoji", () => {
    expect(parseMessageContent("[reaction message — no text content]")).toEqual({
      kind: "reaction",
      emoji: null,
    });
  });

  it("surfaces an emoji from a reaction body when one is present", () => {
    expect(parseMessageContent("[reaction 👍]")).toEqual({
      kind: "reaction",
      emoji: "👍",
    });
  });

  it("leaves a plain text message untouched", () => {
    expect(parseMessageContent("Hi, can I move Cooper to Tuesday?")).toEqual({
      kind: "text",
      text: "Hi, can I move Cooper to Tuesday?",
    });
  });

  it("does not mistake unrelated bracketed text for a template or reaction", () => {
    expect(parseMessageContent("[not a template] hello")).toEqual({
      kind: "text",
      text: "[not a template] hello",
    });
  });

  it("handles null / empty content as empty text", () => {
    expect(parseMessageContent(null)).toEqual({ kind: "text", text: "" });
    expect(parseMessageContent(undefined)).toEqual({ kind: "text", text: "" });
    expect(parseMessageContent("")).toEqual({ kind: "text", text: "" });
  });

  it("classifies a media placeholder into a labelled media kind", () => {
    expect(parseMessageContent("[image message — no text content]")).toEqual({
      kind: "media",
      mediaType: "image",
      icon: "📷",
      label: "Photo",
    });
    expect(parseMessageContent("[audio message — no text content]")).toMatchObject({
      kind: "media",
      mediaType: "audio",
      label: "Voice message",
    });
  });

  it("falls back to a generic attachment for unknown media types", () => {
    expect(parseMessageContent("[contacts message — no text content]")).toMatchObject({
      kind: "media",
      label: "Contact card",
    });
    expect(parseMessageContent("[widget message — no text content]")).toMatchObject({
      kind: "media",
      mediaType: "widget",
      label: "Attachment",
    });
  });

  it("labels a completed WhatsApp booking form instead of a bare attachment", () => {
    // Meta's nfm_reply is stored as an "interactive" placeholder by ingestion.
    expect(parseMessageContent("[interactive message — no text content]")).toEqual({
      kind: "media",
      mediaType: "interactive",
      icon: "📝",
      label: "Booking form completed",
    });
    expect(previewMessageText("[interactive message — no text content]")).toBe(
      "📝 Booking form completed",
    );
  });

  it("still treats reactions as reactions, not media", () => {
    expect(parseMessageContent("[reaction message — no text content]").kind).toBe("reaction");
  });

  it("parses interactive/system sends (flow, book_entry, manage_list) into a clean body", () => {
    expect(parseMessageContent("[flow:1771222127176573] Lovely 🐾 here's the link")).toEqual({
      kind: "system",
      tag: "flow",
      label: "Sent: booking form",
      body: "Lovely 🐾 here's the link",
    });
    expect(parseMessageContent("[book_entry] Hi Holly — shall we get you booked in?")).toEqual({
      kind: "system",
      tag: "book_entry",
      label: "Sent: booking options",
      body: "Hi Holly — shall we get you booked in?",
    });
    expect(parseMessageContent("[manage_list] Pick a visit to manage")).toEqual({
      kind: "system",
      tag: "manage_list",
      label: "Sent: manage booking",
      body: "Pick a visit to manage",
    });
  });
});

describe("previewMessageText", () => {
  it("turns a media placeholder into an icon + label preview", () => {
    expect(previewMessageText("[image message — no text content]")).toBe("📷 Photo");
  });

  it("leaves plain text and friendly reactions untouched", () => {
    expect(previewMessageText("Can I move Cooper to Tuesday?")).toBe(
      "Can I move Cooper to Tuesday?",
    );
    expect(previewMessageText("Reacted 👍")).toBe("Reacted 👍");
  });

  it("returns an empty string for null / empty content", () => {
    expect(previewMessageText(null)).toBe("");
    expect(previewMessageText("")).toBe("");
  });

  it("renders templates and system messages cleanly (never leaks bracket codes)", () => {
    expect(previewMessageText("[flow:123] Lovely 🐾 here's the link")).toBe(
      "Lovely 🐾 here's the link",
    );
    expect(previewMessageText("[book_entry] Shall we book you in?")).toBe(
      "Shall we book you in?",
    );
    const tpl = previewMessageText("[template:ready_for_collection_v1] Cooper · 10");
    expect(tpl).not.toContain("[template:");
    expect(tpl).toContain("Cooper");
  });
});

describe("presentTemplate", () => {
  it("renders a known template as the exact customer-facing message", () => {
    const { label, body, known } = presentTemplate(
      "ready_for_collection_v1",
      ["Cooper", "10"],
      "Cooper · 10",
    );
    expect(known).toBe(true);
    expect(label).toBe("Ready for Collection");
    expect(body).toContain("Cooper");
    expect(body).toContain("10 mins");
    expect(body).not.toContain("[template:");
  });

  it("renders a new ready_for_collection_v2 message with both dogs named", () => {
    const { label, body, known } = presentTemplate(
      "ready_for_collection_v2",
      ["Bella and Max", "15"],
      "Bella and Max · 15",
    );
    expect(known).toBe(true);
    expect(label).toBe("Ready for Collection");
    expect(body).toContain("finished pampering Bella and Max");
    expect(body).toContain("15 mins");
    expect(body).not.toContain("[template:");
  });

  it("falls back to a tidy label + args for an unknown template id", () => {
    expect(presentTemplate("mystery_v9", ["A", "B"], "A · B")).toEqual({
      label: "Template message",
      body: "A · B",
      known: false,
    });
  });

  it("shows args as-is when the arg count doesn't match the template (e.g. SMS)", () => {
    const text = "Hi Cooper, your Full Groom is confirmed.";
    const { label, body, known } = presentTemplate(
      "booking_confirmed_v1",
      [text],
      text,
    );
    expect(known).toBe(true);
    expect(label).toBe("Booking Confirmation");
    expect(body).toBe(text);
  });

  it("never leaks the raw placeholder syntax", () => {
    expect(presentTemplate("unknown", [], "").body).not.toContain("[template:");
  });
});

describe("textForSmsRetry", () => {
  it("trims a plain SMS", () => {
    expect(textForSmsRetry("  See you at 9  ")).toBe("See you at 9");
  });

  it("returns the rendered template body without the marker", () => {
    expect(textForSmsRetry(
      "[template:booking_confirmed_v1] Hi Cooper, your Full Groom is confirmed.",
    )).toBe("Hi Cooper, your Full Groom is confirmed.");
  });

  it("returns null when there is no text to repeat", () => {
    expect(textForSmsRetry("[template:booking_confirmed_v1]")).toBeNull();
    expect(textForSmsRetry("   ")).toBeNull();
    expect(textForSmsRetry("[image message — no text content]")).toBeNull();
    expect(textForSmsRetry(null)).toBeNull();
  });
});
