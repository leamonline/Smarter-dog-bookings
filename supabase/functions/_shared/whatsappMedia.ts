// ============================================================
// supabase/functions/_shared/whatsappMedia.ts
//
// Download an inbound WhatsApp attachment from Meta and store it in
// the private 'whatsapp-media' Storage bucket, then stamp the message
// row (media_path / media_mime) so the staff inbox can render it.
//
// Meta's webhook only delivers a media id; a webhook's media id stays
// downloadable from the Graph API for 7 days. Fetching is two hops,
// both requiring the system-user token:
//   1. GET /{media_id}            → { url, mime_type, file_size }   (URL lives ~5 min)
//   2. GET <url>                  → the binary
//
// Photos, stickers, videos and voice notes are fetched. Anything over
// MAX_STORED_MEDIA_BYTES is refused before its bytes are read, because
// the whole file is held in memory while it is copied.
//
// Callers:
//   - whatsapp-agent handler.ts   — inline at ingest, best-effort
//     (a download failure must never fail message ingestion).
//   - whatsapp-media/index.ts     — manual backfill/retry by message id.
//
// The pure "what media does this message carry?" logic lives in
// inboundMessage.ts (extractInboundMedia / mediaFileExtension) so it's
// unit-tested under Vitest; this module is the Deno/IO half.
// ============================================================

import { SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2";
import {
  extractInboundMedia,
  InboundMediaError,
  MAX_STORED_MEDIA_BYTES,
  mediaFileExtension,
  mediaTooLargeToStore,
  type MetaInboundMessage,
} from "./inboundMessage.ts";

const META_GRAPH_VERSION = "v22.0";
export const WHATSAPP_MEDIA_BUCKET = "whatsapp-media";

export interface StoredMedia {
  mediaPath: string;
  mimeType: string | null;
}

/**
 * Fetch the attachment carried by `raw` (if any) and persist it.
 * Returns null when the message carries no fetchable media; throws an
 * InboundMediaError (with a stable `code`) on download/storage failures
 * so each caller can choose its own severity.
 * Idempotent: re-running overwrites the same storage path and re-stamps
 * the row.
 */
export async function fetchAndStoreInboundMedia(
  supabase: SupabaseClient,
  accessToken: string,
  conversationId: string,
  messageId: string,
  raw: MetaInboundMessage,
): Promise<StoredMedia | null> {
  const info = extractInboundMedia(raw);
  if (!info) return null;

  // Hop 1: media id → short-lived download URL.
  const metaRes = await fetch(
    `https://graph.facebook.com/${META_GRAPH_VERSION}/${info.mediaId}`,
    { headers: { Authorization: `Bearer ${accessToken}` } },
  );
  if (!metaRes.ok) {
    throw new InboundMediaError(
      "unavailable",
      `Graph media lookup failed (${metaRes.status}) for media ${info.mediaId}`,
    );
  }
  const meta = (await metaRes.json()) as {
    url?: string;
    mime_type?: string;
    file_size?: number | string;
  };
  if (!meta.url) {
    throw new InboundMediaError(
      "unavailable",
      `Graph media lookup returned no URL for media ${info.mediaId}`,
    );
  }
  if (mediaTooLargeToStore(meta.file_size)) {
    throw new InboundMediaError("too_large", tooLargeMessage(info.mediaId, meta.file_size));
  }

  // Hop 2: the binary. Meta requires the same bearer token here too.
  const binRes = await fetch(meta.url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!binRes.ok) {
    throw new InboundMediaError(
      "unavailable",
      `Media download failed (${binRes.status}) for media ${info.mediaId}`,
    );
  }
  // Second check, for a lookup that reported no size. Cancel the body so
  // the connection is released without reading it.
  const contentLength = binRes.headers.get("content-length");
  if (mediaTooLargeToStore(contentLength)) {
    await binRes.body?.cancel();
    throw new InboundMediaError("too_large", tooLargeMessage(info.mediaId, contentLength));
  }
  const bytes = new Uint8Array(await binRes.arrayBuffer());

  const mimeType = meta.mime_type ?? info.mimeType;
  const mediaPath = `${conversationId}/${messageId}.${mediaFileExtension(mimeType)}`;

  const { error: uploadError } = await supabase.storage
    .from(WHATSAPP_MEDIA_BUCKET)
    .upload(mediaPath, bytes, {
      contentType: mimeType ?? "application/octet-stream",
      upsert: true,
    });
  if (uploadError) {
    throw new InboundMediaError(
      "storage_failed",
      `Storage upload failed for ${mediaPath}: ${uploadError.message}`,
    );
  }

  const { error: updateError } = await supabase
    .from("whatsapp_messages")
    .update({ media_path: mediaPath, media_mime: mimeType })
    .eq("id", messageId);
  if (updateError) {
    throw new InboundMediaError(
      "storage_failed",
      `media_path update failed for message ${messageId}: ${updateError.message}`,
    );
  }

  return { mediaPath, mimeType };
}

function tooLargeMessage(mediaId: string, size: number | string | null | undefined): string {
  const mb = (bytes: number) => (bytes / (1024 * 1024)).toFixed(1);
  return `Media ${mediaId} is ${mb(Number(size))} MB, over the ${mb(MAX_STORED_MEDIA_BYTES)} MB storage cap; not stored`;
}
