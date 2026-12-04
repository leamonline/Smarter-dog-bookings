// ============================================================
// src/components/views/inbox/thread/UnstoredInboundMedia.jsx
//
// An inbound attachment with nothing stored yet: the plain chip, or the
// chip with a "Load …" button (InboundMediaLoader) when mediaLoad.ts
// says WhatsApp can still hand the file over.
//
// For its first 2 minutes a message gets the plain chip while the
// webhook stores the file itself. This component keeps its own clock
// and re-renders once when that grace ends, so the button appears on
// time even if nothing else changes in the thread.
// ============================================================

import { useEffect, useState } from "react";
import { InboundMediaLoader } from "./InboundMediaLoader.jsx";
import { MediaChip } from "./MediaChip.jsx";
import { canLoadInboundMedia, msUntilLoadOffered } from "./mediaLoad";

export function UnstoredInboundMedia({ message, parsed }) {
  const [now, setNow] = useState(() => Date.now());
  const wait = msUntilLoadOffered(message, parsed, now);

  useEffect(() => {
    if (wait === null) return undefined;
    const timer = setTimeout(() => setNow(Date.now()), wait);
    return () => clearTimeout(timer);
  }, [wait]);

  return canLoadInboundMedia(message, parsed, now) ? (
    <InboundMediaLoader messageId={message.id} mediaType={parsed.mediaType} />
  ) : (
    <MediaChip mediaType={parsed.mediaType} />
  );
}
