// ============================================================
// supabase/functions/_shared/inboundMessage.ts
//
// Pure interpretation of an inbound Meta WhatsApp message, extracted
// from whatsapp-agent/index.ts so it can be unit-tested under Vitest
// (mirroring the agentRisk / agentHelpers / confirmButtons pattern).
//
//   - extractMessageText : the best plaintext representation for the
//                          thread, the conversation-list preview, and
//                          Claude context.
//   - reactionFields     : the structured columns we persist for
//                          reactions / quoted replies (emoji + the
//                          wamid being referenced).
//
// No Deno or Supabase imports — safe to import from both the Deno
// edge runtime (../_shared/inboundMessage.ts) and Vitest/Node
// (src/lib/ai/inboundMessage.test.ts).
//
// Imported by:
//   - supabase/functions/whatsapp-agent/index.ts  (Deno runtime)
//   - src/lib/ai/inboundMessage.test.ts            (Vitest / Node)
// ============================================================

/**
 * The subset of Meta's inbound message shape we read. We keep the
 * whole payload in whatsapp_messages.raw, so this only needs the
 * fields these helpers touch.
 */
export interface MetaInboundMessage {
  id?: string;
  from?: string;
  type?: string;
  timestamp?: string;
  text?: { body?: string };
  button?: { text?: string; payload?: string };
  // button_reply.id is the round-tripped payload set by whatsapp-send
  // confirm_buttons mode — e.g. "<booking_action_id>:yes".
  interactive?: {
    button_reply?: { id?: string; title?: string };
    list_reply?: { id?: string; title?: string };
    // A WhatsApp Flow's completion ("nfm_reply"): sent when the customer
    // presses the form's final button. response_json is a JSON string of
    // that button's payload plus flow_token, e.g.
    // '{"booking_ref":"SD-1A2B3C","flow_token":"…"}'.
    nfm_reply?: { name?: string; body?: string; response_json?: string };
  };
  // type=reaction carries the emoji + the wamid being reacted to.
  reaction?: { message_id?: string; emoji?: string };
  // Quoted text replies carry the quoted message's wamid in context.id.
  context?: { id?: string; from?: string };
  // Media messages carry a Graph media id (a webhook's id stays
  // downloadable for 7 days via GET /{media_id}) plus mime type;
  // image/video/document may also carry a customer-typed caption.
  image?: { id?: string; mime_type?: string; caption?: string };
  sticker?: { id?: string; mime_type?: string };
  video?: { id?: string; mime_type?: string; caption?: string };
  // Voice notes are type "audio" with voice: true (Ogg/Opus).
  audio?: { id?: string; mime_type?: string; voice?: boolean };
  document?: { id?: string; mime_type?: string; caption?: string; filename?: string };
}

/**
 * Pull the best plaintext representation of an inbound message.
 * Reactions get a friendly "Reacted 👍" (so the thread and the
 * conversation-list preview read naturally) rather than the old
 * "[reaction message — no text content]" placeholder.
 */
export function extractMessageText(msg: MetaInboundMessage): string | null {
  if (msg.text?.body) return msg.text.body;
  const flowReply = flowCompletionText(msg);
  if (flowReply) return flowReply;
  if (msg.button?.text) return msg.button.text;
  if (msg.interactive?.button_reply?.title) return msg.interactive.button_reply.title;
  if (msg.interactive?.list_reply?.title) return msg.interactive.list_reply.title;
  if (msg.type === "reaction") {
    const emoji = msg.reaction?.emoji?.trim();
    return emoji ? `Reacted ${emoji}` : "Reacted";
  }
  // A captioned photo/video/document reads as its caption — the photo or
  // video itself is surfaced separately (media_path → inline image or
  // player in the thread), so the caption is the message's real text.
  const caption =
    msg.image?.caption?.trim() || msg.video?.caption?.trim() || msg.document?.caption?.trim();
  if (caption) return caption;
  if (msg.type) return `[${msg.type} message — no text content]`;
  return null;
}

/**
 * The booking reference a Flow completion carries, if any. The appointment
 * Flow's success screen sends {"booking_ref": "SD-…"}; its dead-end screens
 * (no dogs on file, booking refused) send an empty payload.
 */
export function flowCompletionRef(msg: MetaInboundMessage): string | null {
  const raw = msg.interactive?.nfm_reply?.response_json;
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as { booking_ref?: unknown };
    const ref = typeof parsed?.booking_ref === "string" ? parsed.booking_ref.trim() : "";
    // Only a real reference: the endpoint's "SD-PENDING" placeholder or any
    // other shape is not something staff can look up.
    return /^SD-[0-9A-F]{6}$/.test(ref) ? ref : null;
  } catch {
    return null;
  }
}

/** True when the message is a WhatsApp Flow completion (Meta's nfm_reply). */
export function isFlowCompletion(msg: MetaInboundMessage): boolean {
  return msg.type === "interactive" && msg.interactive?.nfm_reply != null;
}

/**
 * Thread text for a Flow completion. Before December 2026 this fell through
 * to "[interactive message — no text content]", which the inbox showed as a
 * bare "Attachment". The booking itself is made earlier, at the form's
 * CONFIRM step (whatsapp-flow-endpoint), so this only reports what the
 * customer saw when they closed it.
 */
function flowCompletionText(msg: MetaInboundMessage): string | null {
  if (!isFlowCompletion(msg)) return null;
  const ref = flowCompletionRef(msg);
  return ref ? `Booking form completed (ref ${ref})` : "Booking form closed without booking";
}

/** Structured pointer to an inbound media attachment we download and store. */
export interface InboundMediaInfo {
  /** Meta message type — "image", "sticker", "video" or "audio" (the types we fetch today). */
  mediaType: string;
  /** Graph media id, exchangeable for a short-lived download URL. */
  mediaId: string;
  mimeType: string | null;
  caption: string | null;
}

// The mimes Meta delivers for inbound photos, stickers, videos and audio
// (voice notes are audio/ogg with the Opus codec).
// Anything else is stored as .bin — the mime column, not the extension,
// is what the UI trusts.
const MIME_EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "video/mp4": "mp4",
  "video/3gpp": "3gp",
  "audio/ogg": "ogg",
  "audio/aac": "aac",
  "audio/amr": "amr",
  "audio/mpeg": "mp3",
  "audio/mp4": "m4a",
};

/** File extension for a stored media object, from its mime type. */
export function mediaFileExtension(mimeType: string | null | undefined): string {
  const bare = (mimeType ?? "").split(";")[0].trim().toLowerCase();
  return MIME_EXTENSIONS[bare] ?? "bin";
}

/**
 * Why an attachment could not be stored, as a stable code the
 * whatsapp-media function returns (as `reason`) and the staff inbox
 * turns into plain words:
 *   - too_large       over MAX_STORED_MEDIA_BYTES; never downloaded
 *   - unavailable     Meta would not hand it over (most often the media
 *                     id has expired: a webhook's id lasts 7 days)
 *   - storage_failed  downloaded, but Storage or the row update failed
 */
export type InboundMediaFailure = "too_large" | "unavailable" | "storage_failed";

export class InboundMediaError extends Error {
  readonly code: InboundMediaFailure;

  constructor(code: InboundMediaFailure, message: string) {
    super(message);
    this.name = "InboundMediaError";
    this.code = code;
  }
}

/**
 * The largest attachment we copy into Storage. Meta accepts inbound media
 * up to 100 MB, but the agent holds the whole file in memory while it
 * copies it, at ingest, before it drafts a reply — so it stops well short.
 * A phone-recorded WhatsApp video is normally a few megabytes. Anything
 * bigger keeps its chip; it is still on the customer's phone.
 */
export const MAX_STORED_MEDIA_BYTES = 25 * 1024 * 1024;

/**
 * True when a reported size (Meta's `file_size`, which it sends as a
 * string, or a Content-Length header) is over MAX_STORED_MEDIA_BYTES.
 * A missing or unreadable size is not refused: this is a guard against
 * an oversized file, not a requirement that Meta report a size.
 */
export function mediaTooLargeToStore(size: number | string | null | undefined): boolean {
  if (size == null || size === "") return false;
  const bytes = Number(size);
  return Number.isFinite(bytes) && bytes > MAX_STORED_MEDIA_BYTES;
}

/**
 * Pull the downloadable-attachment pointer from an inbound message.
 * Images, stickers (webp images), videos and audio (voice notes) are
 * fetched today; documents keep their placeholder-chip treatment, so
 * this returns null for them — and for anything with no media id at all.
 */
export function extractInboundMedia(msg: MetaInboundMessage): InboundMediaInfo | null {
  const media =
    msg.type === "image"
      ? msg.image
      : msg.type === "sticker"
        ? msg.sticker
        : msg.type === "video"
          ? msg.video
          : msg.type === "audio"
            ? msg.audio
            : null;
  if (!media?.id) return null;
  // Stickers carry no caption; a caption field from another type's payload
  // is not this message's.
  const caption =
    msg.type === "image" ? msg.image?.caption : msg.type === "video" ? msg.video?.caption : null;
  return {
    mediaType: msg.type as string,
    mediaId: media.id,
    mimeType: media.mime_type ?? null,
    caption: caption || null,
  };
}

export interface ReactionFields {
  /** The emoji for a reaction message; null for everything else. */
  reaction_emoji: string | null;
  /** Meta wamid this message references (reaction target or quoted reply). */
  in_reply_to_meta_id: string | null;
}

/**
 * Derive the structured columns persisted alongside the raw payload.
 * For a reaction this is the emoji + the reacted-to wamid; for a quoted
 * reply it's the quoted wamid; otherwise both are null.
 */
export function reactionFields(msg: MetaInboundMessage): ReactionFields {
  return {
    reaction_emoji: msg.reaction?.emoji ?? null,
    in_reply_to_meta_id: msg.reaction?.message_id ?? msg.context?.id ?? null,
  };
}
