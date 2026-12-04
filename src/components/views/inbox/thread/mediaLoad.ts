// ============================================================
// src/components/views/inbox/thread/mediaLoad.ts
//
// When the thread offers a "Load …" button for an inbound attachment
// that wasn't stored at ingest (it predates media storage, the download
// failed, or META_ACCESS_TOKEN was unset at the time). The button calls
// the whatsapp-media function, which fetches the file from Meta.
//
// Meta keeps a webhook's media id for 7 days, so past that there is
// nothing to fetch and the bubble keeps its plain chip.
//
// Limitation: a captioned attachment that wasn't stored is saved as its
// caption text, with nothing in the row saying it carried media, so it
// can't be offered here.
// ============================================================

import type { ParsedMessageContent } from "./messageContent";

/** How long Meta keeps a webhook's media id downloadable. */
export const MEDIA_ID_LIFETIME_MS = 7 * 24 * 60 * 60 * 1000;

/** Meta message types the ingest pipeline (extractInboundMedia) can fetch. */
const LOADABLE_MEDIA_TYPES = new Set(["image", "sticker", "video", "audio"]);

interface LoadableMessageFields {
  id?: string | null;
  direction?: string | null;
  channel?: string | null;
  sent_at?: string | null;
  media_path?: string | null;
}

export function canLoadInboundMedia(
  message: LoadableMessageFields,
  parsed: ParsedMessageContent,
  now: number,
): boolean {
  if (!message.id || message.direction !== "inbound") return false;
  if ((message.channel ?? "whatsapp") !== "whatsapp") return false;
  if (message.media_path) return false;
  if (parsed.kind !== "media" || !LOADABLE_MEDIA_TYPES.has(parsed.mediaType)) return false;
  const sent = Date.parse(message.sent_at ?? "");
  if (!Number.isFinite(sent)) return false;
  return now - sent < MEDIA_ID_LIFETIME_MS;
}
