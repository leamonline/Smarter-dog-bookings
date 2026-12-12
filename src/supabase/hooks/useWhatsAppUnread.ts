// ============================================================
// src/supabase/hooks/useWhatsAppUnread.ts
//
// Tiny hook for the AppToolbar unread badge. Separate from
// useWhatsAppInbox deliberately — the full inbox hook fetches
// joined humans + draft flags + subscribes to three tables. The
// toolbar only needs one number, on every page. Running the heavy
// hook everywhere would waste realtime slots and render time.
//
// What it does:
//   - Counts open conversations with an unread message using a head-only query
//   - Subscribes to whatsapp_conversations UPDATE/INSERT events and
//     refreshes when the count might have changed
//   - Returns { unread, loading }
//
// Why a module-level store:
//   The hook is mounted in more than one component at a time
//   (AppToolbar + WeekCalendarView). Calling supabase.channel() with
//   the same topic from two hook instances returns the already-
//   subscribed channel in supabase-js v2.10+, and the second .on()
//   then throws "cannot add postgres_changes callbacks ... after
//   subscribe()". A single shared channel + ref-counted listeners
//   sidesteps that and matches the original intent of avoiding
//   duplicate realtime slots.
//
// What it does NOT do:
//   - List conversations, load messages, or anything else the inbox
//     does. Use useWhatsAppInbox for that.
// ============================================================

import { useSyncExternalStore } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { supabase } from "../client";
import { CHANNELS } from "../realtimeChannels";
import { registerResume } from "../refreshOnResume.js";
import { logger } from "../../lib/logger";
import { SAMPLE_WHATSAPP_CONVERSATIONS } from "../../data/sample";

export interface WhatsAppUnreadState {
  unread: number;
  loading: boolean;
}

const sampleUnread = SAMPLE_WHATSAPP_CONVERSATIONS.filter((row) => !row.closed_at && row.unread_count > 0).length;
let state: WhatsAppUnreadState = {
  unread: supabase ? 0 : sampleUnread,
  loading: true,
};
let channel: RealtimeChannel | null = null;
const listeners = new Set<() => void>();

function setState(next: Partial<WhatsAppUnreadState>) {
  state = { ...state, ...next };
  for (const listener of listeners) listener();
}

async function refresh(): Promise<void> {
  if (!supabase) {
    if (state.loading) setState({ loading: false });
    return;
  }
  // Draft, booking, failure and app signals belong to the full triage read.
  // Navigation stays on one head-only query for open unread WhatsApp/SMS conversations.
  const { count, error } = await supabase
    .from("whatsapp_conversations")
    .select("id", { count: "exact", head: true })
    .is("closed_at", null)
    .gt("unread_count", 0);

  if (error) {
    logger.warn("useWhatsAppUnread refresh failed", {
      tags: { hook: "useWhatsAppUnread", op: "refresh" },
      extra: { message: error.message },
    });
    setState({ loading: false });
    return;
  }
  setState({ unread: count ?? 0, loading: false });
}

function startChannel() {
  if (channel || !supabase) return;
  channel = supabase
    .channel(CHANNELS.whatsappToolbarUnread)
    .on(
      "postgres_changes",
      { event: "UPDATE", schema: "public", table: "whatsapp_conversations" },
      () => refresh(),
    )
    .on(
      "postgres_changes",
      { event: "INSERT", schema: "public", table: "whatsapp_conversations" },
      () => refresh(),
    )
    .subscribe();
}

function stopChannel() {
  if (!channel || !supabase) return;
  supabase.removeChannel(channel);
  channel = null;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  if (listeners.size === 1) {
    startChannel();
    refresh();
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) stopChannel();
  };
}

function getSnapshot(): WhatsAppUnreadState {
  return state;
}

// Reconcile the unread badge on resume so it isn't stale after the iPad
// wakes from sleep. Guarded on listeners.
registerResume(() => {
  if (listeners.size > 0) refresh();
});

export function useWhatsAppUnread(): WhatsAppUnreadState {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
