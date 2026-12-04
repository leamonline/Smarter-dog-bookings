// ============================================================
// src/components/views/inbox/thread/InboundMediaVideo.jsx
//
// The actual customer-sent video inside an inbound bubble, the video
// sibling of InboundMediaImage. Resolves the private storage path to a
// signed URL and plays it with the browser's own controls. Until that
// lands (or if it fails / we're offline / the video won't play) it
// degrades to the same "🎬 Video" chip the thread showed before videos
// were stored, so nothing ever renders broken.
//
// preload="metadata" fetches only the header (duration, first frame), so
// opening a thread doesn't download every video in it. The "#t=0.001"
// fragment makes Safari paint the first frame instead of a blank box;
// fragments are never sent to the server, so the signed link is intact.
// ============================================================

import { useState } from "react";
import { useSignedMediaUrl } from "../../../../supabase/hooks/useSignedMediaUrl";
import { mediaPresentation } from "./messageContent";

export function InboundMediaVideo({ path }) {
  const signedUrl = useSignedMediaUrl(path);
  // A video that won't play (expired link, file gone, offline, or a format
  // this browser can't decode) shows the chip, not a broken player. Only
  // that URL is ruled out, so a new one gets a fresh try.
  const [brokenUrl, setBrokenUrl] = useState(null);
  const url = signedUrl && signedUrl !== brokenUrl ? signedUrl : null;
  const { icon, label } = mediaPresentation("video");

  if (!url) {
    return (
      <span className="inline-flex items-center gap-1.5 text-slate-600 italic">
        <span aria-hidden="true" className="not-italic text-[15px]">{icon}</span>
        {label}
      </span>
    );
  }

  return (
    <video
      src={`${url}#t=0.001`}
      controls
      playsInline
      preload="metadata"
      aria-label="Video from customer"
      onError={() => setBrokenUrl(url)}
      className="block -mx-1 -mt-0.5 mb-1 rounded-tile max-w-full max-h-72 w-auto bg-slate-900 border border-slate-200"
    />
  );
}
