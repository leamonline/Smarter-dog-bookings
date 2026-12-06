// ============================================================
// src/components/views/inbox/thread/MediaChip.jsx
//
// The friendly "📷 Photo" / "🎬 Video" / "🎙️ Voice message" chip shown
// for an inbound attachment we can't (or can't yet) show. Shared by the
// stored-media players' fallbacks and the Load button, so a chip looks
// the same however the thread arrived at it. Children sit after the
// label (the Load button uses that slot).
// ============================================================

import { mediaPresentation } from "./messageContent";

export function MediaChip({ mediaType, children = null }) {
  const { icon, label } = mediaPresentation(mediaType);
  return (
    <span className="inline-flex flex-wrap items-center gap-1.5 text-slate-600 italic">
      <span aria-hidden="true" className="not-italic text-[15px]">{icon}</span>
      {label}
      {children}
    </span>
  );
}
