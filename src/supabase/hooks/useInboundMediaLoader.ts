// ============================================================
// src/supabase/hooks/useInboundMediaLoader.ts
//
// The inbox "Load …" button's data side: asks the whatsapp-media edge
// function to fetch one inbound attachment from Meta into the private
// whatsapp-media bucket, as the signed-in staff member (the function
// checks is_staff()). Lives in supabase/hooks, not the component tree,
// per the Debt-#12 lint guard.
//
// The function answers with the stored path, so the bubble can show the
// attachment straight away without waiting for the thread to refetch.
// Failures carry a stable `reason` code, turned into plain words here;
// the server's own text (which names Meta's media id) is never shown.
// ============================================================

import { useCallback, useRef, useState } from "react";
import { supabase } from "../client";
import { logger } from "../../lib/logger";
import { invokeWithSessionRetry, SESSION_EXPIRED_MESSAGE } from "./inbox/helpers";

export type InboundMediaLoadState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "loaded"; path: string; mime: string | null }
  | { status: "failed"; message: string; retryable: boolean };

interface MediaResponse {
  ok?: boolean;
  media_path?: string | null;
  media_mime?: string | null;
}

interface FunctionErrorLike {
  context?: { status?: number; json?: () => Promise<unknown> };
}

const RETRY_LATER = "Couldn't load it. Try again in a minute.";

/** Plain-words message for a whatsapp-media failure, and whether a retry could help. */
export function inboundMediaFailure(
  reason: string | null | undefined,
  status?: number,
): { message: string; retryable: boolean } {
  if (status === 401) return { message: SESSION_EXPIRED_MESSAGE, retryable: false };
  switch (reason) {
    case "too_large":
      return {
        message: "Too big to show here (over 25 MB). Open it in WhatsApp on the salon phone.",
        retryable: false,
      };
    case "unavailable":
      return {
        message: "WhatsApp wouldn't send it. Attachments are only kept for 7 days.",
        retryable: true,
      };
    case "no_media":
      return { message: "There's nothing to load for this message.", retryable: false };
    default:
      return { message: RETRY_LATER, retryable: true };
  }
}

async function failureFrom(error: FunctionErrorLike) {
  const status = error.context?.status;
  let reason: string | null = null;
  try {
    const body = (await error.context?.json?.()) as { reason?: unknown } | null | undefined;
    reason = typeof body?.reason === "string" ? body.reason : null;
  } catch {
    /* no readable body — fall through to the generic message */
  }
  return { ...inboundMediaFailure(reason, status), reason, status };
}

export function useInboundMediaLoader(messageId: string) {
  const [state, setState] = useState<InboundMediaLoadState>({ status: "idle" });
  // Set before the "loading" render, so a double tap can't start two fetches.
  const inFlight = useRef(false);

  const load = useCallback(async () => {
    if (!supabase || inFlight.current) return;
    inFlight.current = true;
    setState({ status: "loading" });
    try {
      const { data, error } = await invokeWithSessionRetry<MediaResponse>(supabase, "whatsapp-media", {
        body: { message_id: messageId },
      });
      if (error) {
        const failure = await failureFrom(error as FunctionErrorLike);
        logger.warn("inbound media load failed", {
          tags: { reason: failure.reason ?? "unknown", status: failure.status },
          extra: { messageId },
        });
        setState({ status: "failed", message: failure.message, retryable: failure.retryable });
        return;
      }
      if (data?.ok && data.media_path) {
        setState({ status: "loaded", path: data.media_path, mime: data.media_mime ?? null });
        return;
      }
      setState({ status: "failed", message: RETRY_LATER, retryable: true });
    } catch (err) {
      logger.error("inbound media load threw", err, { extra: { messageId } });
      setState({ status: "failed", message: RETRY_LATER, retryable: true });
    } finally {
      inFlight.current = false;
    }
  }, [messageId]);

  return { available: Boolean(supabase), state, load };
}
