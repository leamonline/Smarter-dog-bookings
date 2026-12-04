// ============================================================
// src/components/views/inbox/thread/StoredInboundMedia.jsx
//
// Picks the right inline player for an inbound attachment that has been
// stored in the whatsapp-media bucket, from its stored mime type: photo
// (and sticker), video, or voice note. The bubble and the Load button
// both render through this, so a just-loaded attachment looks exactly
// like one stored at ingest.
// ============================================================

import { InboundMediaImage } from "./InboundMediaImage.jsx";
import { InboundMediaVideo } from "./InboundMediaVideo.jsx";
import { InboundMediaAudio } from "./InboundMediaAudio.jsx";

/** The stored mime families the thread can show inline. */
export function isShowableMime(mime) {
  const m = (mime ?? "").toLowerCase();
  return m.startsWith("image/") || m.startsWith("video/") || m.startsWith("audio/");
}

export function StoredInboundMedia({ path, mime, mediaType }) {
  const m = (mime ?? "").toLowerCase();
  if (m.startsWith("video/")) return <InboundMediaVideo path={path} />;
  if (m.startsWith("audio/")) return <InboundMediaAudio path={path} mediaType={mediaType ?? "audio"} />;
  if (m.startsWith("image/")) return <InboundMediaImage path={path} mediaType={mediaType ?? "image"} />;
  return null;
}
