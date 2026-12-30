// ============================================================
// src/components/views/inbox/thread/mediaLoad.ts
//
// When the thread offers a "Load …" button for an inbound attachment
// that wasn't stored at ingest (it predates media storage, the download
// failed, or META_ACCESS_TOKEN was unset at the time). The button calls
// the whatsapp-media function, which fetches the file from Meta.
//
// Meta keeps a webhook's media id for 7 days, so past that there is
// nothing to fetch. The bubble then keeps its chip and says the file is
// no longer available from WhatsApp, so staff ask the customer to send
// it again rather than wonder whether the inbox is broken.
//
// Nor is it offered for the first 2 minutes. The webhook saves the file
// itself, usually within seconds of the message appearing, and a button
// in that gap would only flash up before the player replaced it. Both
// windows count from sent_at, which is WhatsApp's own timestamp, so a
// webhook Meta delivers late can still show the button briefly.
//
// Limitation: a captioned attachment that wasn't stored is saved as its
// caption text, with nothing in the row saying it carried media, so it
// can't be offered here.
// ============================================================

import type { ParsedMessageContent } from "./messageContent";

/** How long Meta keeps a webhook's media id downloadable. */
export const MEDIA_ID_LIFETIME_MS = 7 * 24 * 60 * 60 * 1000;

/** How long the webhook gets to store an attachment before Load is offered. */
export const INGEST_GRACE_MS = 2 * 60 * 1000;

/** Meta message types the ingest pipeline (extractInboundMedia) can fetch. */
const LOADABLE_MEDIA_TYPES = new Set(["image", "sticker", "video", "audio"]);

interface LoadableMessageFields {
  id?: string | null;
  direction?: string | null;
  channel?: string | null;
  sent_at?: string | null;
  media_path?: string | null;
}

/** The sent time of an unstored inbound attachment Meta could serve, else null. */
function loadableSentAt(message: LoadableMessageFields, parsed: ParsedMessageContent): number | null {
  if (!message.id || message.direction !== "inbound") return null;
  if ((message.channel ?? "whatsapp") !== "whatsapp") return null;
  if (message.media_path) return null;
  if (parsed.kind !== "media" || !LOADABLE_MEDIA_TYPES.has(parsed.mediaType)) return null;
  const sent = Date.parse(message.sent_at ?? "");
  return Number.isFinite(sent) ? sent : null;
}

export function canLoadInboundMedia(
  message: LoadableMessageFields,
  parsed: ParsedMessageContent,
  now: number,
): boolean {
  const sent = loadableSentAt(message, parsed);
  if (sent === null) return false;
  const age = now - sent;
  return age >= INGEST_GRACE_MS && age < MEDIA_ID_LIFETIME_MS;
}

/** True once an unstored attachment Meta could have served is past its 7 days. */
export function isInboundMediaExpired(
  message: LoadableMessageFields,
  parsed: ParsedMessageContent,
  now: number,
): boolean {
  const sent = loadableSentAt(message, parsed);
  return sent !== null && now - sent >= MEDIA_ID_LIFETIME_MS;
}

/**
 * Milliseconds until the Load button appears for an attachment still in
 * its grace period, so the bubble can re-render on time. Null when there
 * is nothing to wait for: the button is already offered, or never will be.
 */
export function msUntilLoadOffered(
  message: LoadableMessageFields,
  parsed: ParsedMessageContent,
  now: number,
): number | null {
  const sent = loadableSentAt(message, parsed);
  if (sent === null) return null;
  const wait = sent + INGEST_GRACE_MS - now;
  return wait > 0 ? wait : null;
}
