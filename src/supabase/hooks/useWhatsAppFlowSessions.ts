// ============================================================
// src/supabase/hooks/useWhatsAppFlowSessions.ts
//
// The WhatsApp booking-form sessions for one phone number, so the inbox
// thread can show what a customer chose and whether it became a booking
// (see engine/flowSessionSummary.ts for why).
//
// whatsapp_flow_sessions is staff-readable under RLS ("staff read flow
// sessions", migration 20260526130000); this hook only reads.
//
// `refreshKey` lets the caller re-read when the thread changes: the form's
// completion reply lands as a new message just after the booking is made,
// so the thread's message count is a good enough signal. Offline / sample
// mode has no client and returns an empty list.
// ============================================================

import { useEffect, useState } from "react";
import { supabase } from "../client";
import { logger } from "../../lib/logger";
import type { FlowSessionRow } from "../../engine/flowSessionSummary";

const SESSION_LIMIT = 20;

export function useWhatsAppFlowSessions(
  phoneE164: string | null | undefined,
  refreshKey: unknown = null,
): FlowSessionRow[] {
  const [sessions, setSessions] = useState<FlowSessionRow[]>([]);

  useEffect(() => {
    if (!phoneE164 || !supabase) {
      setSessions([]);
      return undefined;
    }
    const controller = new AbortController();
    (async () => {
      const { data, error } = await supabase
        .from("whatsapp_flow_sessions")
        .select("flow_token, flow_type, status, screen, state, booking_id, created_at, updated_at")
        .eq("phone_e164", phoneE164)
        .eq("flow_type", "appointment_booking")
        .order("created_at", { ascending: false })
        .limit(SESSION_LIMIT)
        .abortSignal(controller.signal);
      if (controller.signal.aborted) return;
      if (error) {
        // The cards are a convenience: a failed read leaves the thread as it was.
        logger.warn("useWhatsAppFlowSessions fetch failed", {
          tags: { hook: "useWhatsAppFlowSessions", op: "fetch" },
          extra: { message: error.message },
        });
        setSessions([]);
        return;
      }
      setSessions((data ?? []) as unknown as FlowSessionRow[]);
    })();
    return () => controller.abort();
  }, [phoneE164, refreshKey]);

  return sessions;
}
