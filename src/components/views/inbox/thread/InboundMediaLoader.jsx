// ============================================================
// src/components/views/inbox/thread/InboundMediaLoader.jsx
//
// The chip for an inbound attachment that wasn't stored at ingest, with a
// "Load …" button that fetches it from WhatsApp (see mediaLoad.ts for when
// the bubble offers this). Once fetched it renders through the same
// StoredInboundMedia players as an attachment stored at ingest.
//
// A failure says why in plain words. The button stays for a temporary
// failure and goes when retrying can't help (too large, nothing to load,
// signed out). Offline (no Supabase client) there is no button at all.
// ============================================================

import { useInboundMediaLoader } from "../../../../supabase/hooks/useInboundMediaLoader";
import { Button } from "../../../ui/Button.jsx";
import { InlineError } from "../../../ui/InlineError.jsx";
import { MediaChip } from "./MediaChip.jsx";
import { StoredInboundMedia } from "./StoredInboundMedia.jsx";
import { mediaPresentation } from "./messageContent";

export function InboundMediaLoader({ messageId, mediaType }) {
  const { available, state, load } = useInboundMediaLoader(messageId);

  if (state.status === "loaded") {
    return <StoredInboundMedia path={state.path} mime={state.mime} mediaType={mediaType} />;
  }

  const failed = state.status === "failed";
  const showButton = available && (!failed || state.retryable);
  const { label } = mediaPresentation(mediaType);

  return (
    <>
      <MediaChip mediaType={mediaType}>
        {showButton ? (
          <Button
            variant="ghost"
            size="sm"
            className="not-italic"
            loading={state.status === "loading"}
            onClick={load}
          >
            {`Load ${label.toLowerCase()}`}
          </Button>
        ) : null}
      </MediaChip>
      {failed ? <InlineError message={state.message} /> : null}
    </>
  );
}
