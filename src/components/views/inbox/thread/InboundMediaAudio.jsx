// ============================================================
// src/components/views/inbox/thread/InboundMediaAudio.jsx
//
// A customer's voice note (or other audio) inside an inbound bubble,
// played with the browser's own controls from a staff-only signed URL.
// Until that lands, or if it fails / we're offline / the audio won't
// play, it shows the "🎙️ Voice message" chip, so nothing renders broken.
//
// WhatsApp voice notes are Ogg/Opus. Current Safari plays that, but an
// older iPad may not: it then fires an error and shows the chip.
// ============================================================

import { useState } from "react";
import { useSignedMediaUrl } from "../../../../supabase/hooks/useSignedMediaUrl";
import { MediaChip } from "./MediaChip.jsx";

export function InboundMediaAudio({ path, mediaType = "audio" }) {
  const signedUrl = useSignedMediaUrl(path);
  // Only the URL that failed is ruled out, so a fresh one gets a new try.
  const [brokenUrl, setBrokenUrl] = useState(null);
  const url = signedUrl && signedUrl !== brokenUrl ? signedUrl : null;

  if (!url) return <MediaChip mediaType={mediaType} />;

  return (
    <audio
      src={url}
      controls
      preload="metadata"
      aria-label="Voice message from customer"
      onError={() => setBrokenUrl(url)}
      className="block w-64 max-w-full mb-1"
    />
  );
}
