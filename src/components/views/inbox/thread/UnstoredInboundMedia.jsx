// ============================================================
// src/components/views/inbox/thread/UnstoredInboundMedia.jsx
//
// An inbound attachment with nothing stored yet: the plain chip, or the
// chip with a "Load …" button (InboundMediaLoader) when mediaLoad.ts
// says WhatsApp can still hand the file over.
//
// For its first 2 minutes a message gets the plain chip while the
// webhook stores the file itself. This component keeps its own clock
// and re-renders at the end of grace and at expiry, even if nothing
// else changes in the thread.
//
// Past WhatsApp's 7 days the chip says the file can't be fetched any
// more and what to do instead. Types the inbox never fetches (documents,
// locations) get the plain chip, since "no longer" would mislead.
// ============================================================

import { useEffect, useState } from "react";
import { InboundMediaLoader } from "./InboundMediaLoader.jsx";
import { MediaChip } from "./MediaChip.jsx";
import {
  canLoadInboundMedia,
  isInboundMediaExpired,
  MEDIA_ID_LIFETIME_MS,
  msUntilLoadOffered,
} from "./mediaLoad";

export function UnstoredInboundMedia({ message, parsed }) {
  const [now, setNow] = useState(() => Date.now());
  const canLoad = canLoadInboundMedia(message, parsed, now);
  const expired = isInboundMediaExpired(message, parsed, now);
  const wait = canLoad
    ? Date.parse(message.sent_at) + MEDIA_ID_LIFETIME_MS - now
    : msUntilLoadOffered(message, parsed, now);

  useEffect(() => {
    if (wait === null) return undefined;
    const timer = setTimeout(() => setNow(Date.now()), Math.max(0, now + wait - Date.now()));
    return () => clearTimeout(timer);
  }, [now, wait]);

  if (canLoad || expired) {
    return <InboundMediaLoader messageId={message.id} mediaType={parsed.mediaType} expired={expired} />;
  }
  return <MediaChip mediaType={parsed.mediaType} />;
}
