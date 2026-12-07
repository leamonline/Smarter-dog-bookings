import { describe, it, expect } from "vitest";
import {
  extractInboundMedia,
  extractMessageText,
  flowCompletionRef,
  InboundMediaError,
  isFlowCompletion,
  MAX_STORED_MEDIA_BYTES,
  mediaFileExtension,
  mediaTooLargeToStore,
  reactionFields,
} from "../../../supabase/functions/_shared/inboundMessage";

describe("extractMessageText", () => {
  it("returns the plain text body for a normal message", () => {
    expect(extractMessageText({ type: "text", text: { body: "Hi there" } })).toBe(
      "Hi there",
    );
  });

  it("renders a reaction as a friendly 'Reacted <emoji>'", () => {
    expect(
      extractMessageText({
        type: "reaction",
        reaction: { message_id: "wamid.BBB", emoji: "👍" },
      }),
    ).toBe("Reacted 👍");
  });

  it("renders an emoji-less reaction as plain 'Reacted'", () => {
    expect(extractMessageText({ type: "reaction", reaction: {} })).toBe("Reacted");
  });

  it("still falls back to the placeholder for other non-text types", () => {
    expect(extractMessageText({ type: "image" })).toBe(
      "[image message — no text content]",
    );
  });

  it("uses the caption as the text for a captioned photo", () => {
    expect(
      extractMessageText({
        type: "image",
        image: { id: "123", mime_type: "image/jpeg", caption: "Bella after her groom" },
      }),
    ).toBe("Bella after her groom");
  });

  it("keeps the placeholder for an uncaptioned photo", () => {
    expect(
      extractMessageText({ type: "image", image: { id: "123", mime_type: "image/jpeg" } }),
    ).toBe("[image message — no text content]");
  });

  it("prefers an interactive reply title when present", () => {
    expect(
      extractMessageText({
        type: "interactive",
        interactive: { button_reply: { id: "x", title: "Yes please" } },
      }),
    ).toBe("Yes please");
  });
});

describe("WhatsApp Flow completion (nfm_reply)", () => {
  const flowReply = (response_json: string) => ({
    type: "interactive",
    interactive: { nfm_reply: { name: "flow", body: "Sent", response_json } },
  });

  it("reads a completed booking form with its reference", () => {
    const msg = flowReply('{"booking_ref":"SD-1A2B3C","flow_token":"tok"}');
    expect(isFlowCompletion(msg)).toBe(true);
    expect(flowCompletionRef(msg)).toBe("SD-1A2B3C");
    expect(extractMessageText(msg)).toBe("Booking form completed (ref SD-1A2B3C)");
  });

  it("reads a form closed from a dead-end screen as closed without booking", () => {
    expect(extractMessageText(flowReply('{"flow_token":"tok"}'))).toBe(
      "Booking form closed without booking",
    );
  });

  it("does not trust a placeholder, malformed or missing reference", () => {
    expect(flowCompletionRef(flowReply('{"booking_ref":"SD-PENDING"}'))).toBeNull();
    expect(flowCompletionRef(flowReply("not json"))).toBeNull();
    expect(extractMessageText(flowReply("not json"))).toBe("Booking form closed without booking");
    expect(
      extractMessageText({ type: "interactive", interactive: { nfm_reply: {} } }),
    ).toBe("Booking form closed without booking");
  });

  it("is not confused with a button or list reply", () => {
    const button = { type: "interactive", interactive: { button_reply: { id: "x", title: "Yes" } } };
    expect(isFlowCompletion(button)).toBe(false);
    expect(isFlowCompletion({ type: "text", text: { body: "hi" } })).toBe(false);
  });
});

describe("reactionFields", () => {
  it("extracts the emoji and reacted-to wamid for a reaction", () => {
    expect(
      reactionFields({
        type: "reaction",
        reaction: { message_id: "wamid.BBB", emoji: "❤️" },
      }),
    ).toEqual({ reaction_emoji: "❤️", in_reply_to_meta_id: "wamid.BBB" });
  });

  it("uses context.id as the parent for a quoted reply", () => {
    expect(
      reactionFields({ type: "text", text: { body: "yes" }, context: { id: "wamid.CCC" } }),
    ).toEqual({ reaction_emoji: null, in_reply_to_meta_id: "wamid.CCC" });
  });

  it("returns nulls for an ordinary message", () => {
    expect(reactionFields({ type: "text", text: { body: "hello" } })).toEqual({
      reaction_emoji: null,
      in_reply_to_meta_id: null,
    });
  });
});

describe("extractInboundMedia", () => {
  it("extracts the media id, mime and caption for an inbound photo", () => {
    expect(
      extractInboundMedia({
        type: "image",
        image: { id: "1956624558351489", mime_type: "image/jpeg", caption: "Bella" },
      }),
    ).toEqual({
      mediaType: "image",
      mediaId: "1956624558351489",
      mimeType: "image/jpeg",
      caption: "Bella",
    });
  });

  it("normalises a missing mime/caption to nulls", () => {
    expect(
      extractInboundMedia({ type: "image", image: { id: "42" } }),
    ).toEqual({ mediaType: "image", mediaId: "42", mimeType: null, caption: null });
  });

  it("extracts stickers (webp images in all but name)", () => {
    expect(
      extractInboundMedia({
        type: "sticker",
        sticker: { id: "77", mime_type: "image/webp" },
      }),
    ).toEqual({ mediaType: "sticker", mediaId: "77", mimeType: "image/webp", caption: null });
  });

  it("extracts the media id, mime and caption for an inbound video", () => {
    expect(
      extractInboundMedia({
        type: "video",
        video: { id: "9", mime_type: "video/mp4", caption: "Zoomies after the groom" },
      }),
    ).toEqual({
      mediaType: "video",
      mediaId: "9",
      mimeType: "video/mp4",
      caption: "Zoomies after the groom",
    });
  });

  // WhatsApp voice notes arrive as type "audio" (Ogg/Opus), with no caption.
  it("extracts a voice note", () => {
    expect(
      extractInboundMedia({
        type: "audio",
        audio: { id: "31", mime_type: "audio/ogg; codecs=opus" },
      }),
    ).toEqual({
      mediaType: "audio",
      mediaId: "31",
      mimeType: "audio/ogg; codecs=opus",
      caption: null,
    });
  });

  it("returns null for media types we don't fetch yet (documents)", () => {
    expect(extractInboundMedia({ type: "document", document: { id: "9" } })).toBeNull();
  });

  // A caption belongs to the payload of the message's own type, so a stray
  // field from another type must not leak in.
  it("only reads the caption of the message's own media type", () => {
    expect(
      extractInboundMedia({
        type: "video",
        video: { id: "9" },
        image: { caption: "not mine" },
      })?.caption,
    ).toBeNull();
  });

  it("returns null for text messages and for an image payload missing its id", () => {
    expect(extractInboundMedia({ type: "text", text: { body: "hi" } })).toBeNull();
    expect(extractInboundMedia({ type: "image", image: {} })).toBeNull();
  });
});

describe("mediaFileExtension", () => {
  it("maps WhatsApp image mimes to their extensions", () => {
    expect(mediaFileExtension("image/jpeg")).toBe("jpg");
    expect(mediaFileExtension("image/png")).toBe("png");
    expect(mediaFileExtension("image/webp")).toBe("webp");
  });

  it("maps WhatsApp video mimes to their extensions", () => {
    expect(mediaFileExtension("video/mp4")).toBe("mp4");
    expect(mediaFileExtension("video/3gpp")).toBe("3gp");
  });

  it("maps WhatsApp audio mimes to their extensions, voice notes included", () => {
    expect(mediaFileExtension("audio/ogg; codecs=opus")).toBe("ogg");
    expect(mediaFileExtension("audio/aac")).toBe("aac");
    expect(mediaFileExtension("audio/amr")).toBe("amr");
    expect(mediaFileExtension("audio/mpeg")).toBe("mp3");
    expect(mediaFileExtension("audio/mp4")).toBe("m4a");
  });

  it("ignores mime parameters and case", () => {
    expect(mediaFileExtension("image/JPEG; charset=binary")).toBe("jpg");
  });

  it("falls back to 'bin' for unknown or missing mimes", () => {
    expect(mediaFileExtension("application/x-mystery")).toBe("bin");
    expect(mediaFileExtension(null)).toBe("bin");
  });
});

describe("mediaTooLargeToStore", () => {
  // Meta accepts inbound media up to 100 MB, but the agent holds the whole
  // file in memory while it copies it into Storage, so it stops well short.
  it("caps stored media at 25 MB", () => {
    expect(MAX_STORED_MEDIA_BYTES).toBe(25 * 1024 * 1024);
  });

  it("refuses a file over the cap, whether Meta reports the size as a number or a string", () => {
    expect(mediaTooLargeToStore(MAX_STORED_MEDIA_BYTES + 1)).toBe(true);
    expect(mediaTooLargeToStore(String(60 * 1024 * 1024))).toBe(true);
  });

  it("accepts a file at or under the cap", () => {
    expect(mediaTooLargeToStore(MAX_STORED_MEDIA_BYTES)).toBe(false);
    expect(mediaTooLargeToStore("1048576")).toBe(false);
  });

  // The size is a guard, not a gate: a missing or unreadable size must not
  // stop a photo being stored.
  it("does not refuse a file whose size is missing or unreadable", () => {
    expect(mediaTooLargeToStore(undefined)).toBe(false);
    expect(mediaTooLargeToStore(null)).toBe(false);
    expect(mediaTooLargeToStore("")).toBe(false);
    expect(mediaTooLargeToStore("not a number")).toBe(false);
  });
});

describe("InboundMediaError", () => {
  // whatsapp-media returns the code as `reason`, and the staff inbox picks
  // its wording from it, so the code must survive alongside the message.
  it("carries a stable failure code next to its message", () => {
    const err = new InboundMediaError("too_large", "Media 9 is 60.0 MB");
    expect(err).toBeInstanceOf(Error);
    expect(err.code).toBe("too_large");
    expect(err.message).toBe("Media 9 is 60.0 MB");
    expect(err.name).toBe("InboundMediaError");
  });
});
