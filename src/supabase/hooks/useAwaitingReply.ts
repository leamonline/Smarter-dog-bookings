// ============================================================
// src/supabase/hooks/useAwaitingReply.ts
//
// How many customers are awaiting a reply: one number, read by the navigation
// badge, Today, the Bookings inbox panel and the Inbox. The rule itself is
// isAwaitingReply (engine/awaitingReply); this hook only fetches the rows it
// needs and keeps them current.
//
// The read is small: open chats whose customer wrote in the last 14 days, a
// handful of columns each. Use useWhatsAppInbox for the conversations.
//
// Why a module-level store:
//   Several components mount this at once. Calling supabase.channel() with
//   the same topic twice returns the already-subscribed channel in
//   supabase-js v2.10+, and the second .on() then throws. One shared channel
//   with ref-counted listeners avoids that, and gives every reader the same
//   number at the same moment.
// ============================================================

import { useSyncExternalStore } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { supabase } from "../client";
import { CHANNELS } from "../realtimeChannels";
import { registerResume } from "../refreshOnResume.js";
import { logger } from "../../lib/logger";
import { SAMPLE_WHATSAPP_CONVERSATIONS } from "../../data/sample";
import {
  AWAITING_REPLY_COLUMNS,
  awaitingReplyCutoff,
  isAwaitingReply,
  type AwaitingReplyInput,
} from "../../engine/awaitingReply";

type Row = AwaitingReplyInput & { id: string };

export interface AwaitingReplyState {
  count: number;
  ids: ReadonlySet<string>;
  /** When the oldest counted customer wrote. Sets the panel's tone, never shown. */
  oldestAt: string | null;
  /** The moment the 14-day limit was last measured from. */
  asOf: number;
  loading: boolean;
  error: string | null;
}

// Crossing the 14-day limit raises no database event, so re-measure on a timer.
const TICK_MS = 60_000;

let rows: Row[] = [];
let state: AwaitingReplyState = {
  count: 0,
  ids: new Set(),
  oldestAt: null,
  asOf: Date.now(),
  loading: true,
  error: null,
};
let channel: RealtimeChannel | null = null;
let timer: ReturnType<typeof setInterval> | null = null;
let generation = 0;
const listeners = new Set<() => void>();

function measure(extra: Partial<AwaitingReplyState> = {}) {
  const asOf = Date.now();
  const waiting = rows.filter((row) => isAwaitingReply(row, asOf));
  const oldestAt = waiting.map((row) => row.last_inbound_at as string)
    .sort((a, b) => Date.parse(a) - Date.parse(b))[0] ?? null;
  state = {
    ...state,
    count: waiting.length,
    ids: new Set(waiting.map((row) => row.id)),
    oldestAt,
    asOf,
    ...extra,
  };
  for (const listener of listeners) listener();
}

function tick() {
  const now = Date.now();
  if (rows.some((row) => state.ids.has(row.id) !== isAwaitingReply(row, now))) measure();
}

async function refresh(): Promise<void> {
  if (!supabase) {
    rows = SAMPLE_WHATSAPP_CONVERSATIONS as unknown as Row[];
    measure({ loading: false });
    return;
  }
  const request = ++generation;
  const { data, error } = await supabase
    .from("whatsapp_conversations")
    .select(`${AWAITING_REPLY_COLUMNS}, humans:human_id ( whatsapp_opted_out )`)
    .is("closed_at", null)
    .gte("last_inbound_at", awaitingReplyCutoff(Date.now()));
  // A slower, older read must not overwrite a newer one.
  if (request !== generation) return;

  if (error) {
    logger.warn("useAwaitingReply refresh failed", {
      tags: { hook: "useAwaitingReply", op: "refresh" },
      extra: { message: error.message },
    });
    // Keep the last count: a failed read must never look like a clear inbox.
    measure({ loading: false, error: "Couldn’t check the inbox." });
    return;
  }
  rows = (data ?? []) as unknown as Row[];
  measure({ loading: false, error: null });
}

function start() {
  timer ??= setInterval(tick, TICK_MS);
  if (channel || !supabase) return;
  channel = supabase
    .channel(CHANNELS.whatsappAwaitingReply)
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

function stop() {
  if (timer) clearInterval(timer);
  timer = null;
  if (!channel || !supabase) return;
  supabase.removeChannel(channel);
  channel = null;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  if (listeners.size === 1) {
    start();
    void refresh();
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) stop();
  };
}

function getSnapshot(): AwaitingReplyState {
  return state;
}

// Reconcile on resume so the number isn't stale after the iPad wakes.
registerResume(() => {
  if (listeners.size > 0) void refresh();
});

export function useAwaitingReply(): AwaitingReplyState {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
