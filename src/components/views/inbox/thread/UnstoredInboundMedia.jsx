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
//
// Past WhatsApp's 7 days the chip says the file can't be fetched any
// more and what to do instead. Types the inbox never fetches (documents,
// locations) get the plain chip, since "no longer" would mislead.
// ============================================================

import { useEffect, useState } from "react";
import { InboundMediaLoader } from "./InboundMediaLoader.jsx";
import { MediaChip } from "./MediaChip.jsx";
import { canLoadInboundMedia, isInboundMediaExpired, msUntilLoadOffered } from "./mediaLoad";

const EXPIRED_MEDIA_NOTE = "No longer available from WhatsApp. Ask the customer to send it again.";

export function UnstoredInboundMedia({ message, parsed }) {
  const [now, setNow] = useState(() => Date.now());
  const wait = msUntilLoadOffered(message, parsed, now);

  useEffect(() => {
    if (wait === null) return undefined;
    const timer = setTimeout(() => setNow(Date.now()), wait);
    return () => clearTimeout(timer);
  }, [wait]);

  if (canLoadInboundMedia(message, parsed, now)) {
    return <InboundMediaLoader messageId={message.id} mediaType={parsed.mediaType} />;
  }
  if (isInboundMediaExpired(message, parsed, now)) {
    return (
      <>
        <MediaChip mediaType={parsed.mediaType} />
        <span className="block mt-0.5 text-caption text-slate-500">{EXPIRED_MEDIA_NOTE}</span>
      </>
    );
  }
  return <MediaChip mediaType={parsed.mediaType} />;
}
