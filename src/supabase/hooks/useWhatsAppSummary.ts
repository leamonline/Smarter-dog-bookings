// ============================================================
// src/supabase/hooks/useWhatsAppSummary.ts
//
// Dashboard-sidebar summary for the WhatsApp side of the app.
//
// We deliberately lead with "awaiting reply" rather than a flat
// 24-hour activity count. On a busy Monday morning the 24h number
// includes the whole weekend, which is noise — what the person
// looking at the dashboard actually needs to know is: how many
// customers am I late to respond to, and are there any AI drafts
// sitting in the review queue.
//
// Returns:
//   {
//     awaitingReply,   // # conversations whose most recent message is inbound
//                      // AND has not yet been replied to by us.
//                      // Proxied via unread_count > 0 (trigger-maintained).
//     draftsPending,   // # rows in whatsapp_drafts where state = 'pending'
//     conversationsToday, // # distinct conversations touched in last 24h
//     recentConversations, // last 5 conversations by last_inbound_at,
//                      // de-duped per person (one row per conversation):
//                      // [{ conversationId, humanId, displayName, lastText, lastAt }]
//     aiSummary,       // { text, awaitingCount, generatedAt, fromCache, loading, error }
//     loading,
//     refreshAiSummary, // manual refresh trigger for the AI summary line
//   }
//
// Realtime: subscribes to whatsapp_conversations + whatsapp_drafts so
// the dashboard updates without a refresh.
//
// Why a module-level store:
//   WhatsAppInboxCard is rendered in two places at once on the
//   Bookings page (UtilityTabs for tablets, RightWorkflowSidebar for
//   desktop — both mount, only one is visible per breakpoint via CSS).
//   Calling supabase.channel() with the same topic from two hook
//   instances returns the already-subscribed channel in supabase-js
//   v2.10+, and the second .on() then throws "cannot add
//   postgres_changes callbacks ... after subscribe()". A single
//   shared channel + ref-counted listeners sidesteps that — same
//   shape as useWhatsAppUnread.
// ============================================================

import { useSyncExternalStore, useCallback } from "react";
import type { RealtimeChannel, RealtimePostgresChangesPayload } from "@supabase/supabase-js";
import { supabase } from "../client";
import { CHANNELS } from "../realtimeChannels";
import { registerResume } from "../refreshOnResume.js";
import { formatPhoneForDisplay } from "../../utils/phone.js";
import { logger } from "../../lib/logger";
import type { Database } from "../database.types";

type MessageRow = Database["public"]["Tables"]["whatsapp_messages"]["Row"];

/** One row of the dashboard's "recent conversations" list. */
export interface RecentConversation {
  conversationId: string;
  humanId: string | null;
  displayName: string;
  lastText: string;
  lastAt: string | null;
  unreadCount: number;
}

export interface AiSummaryState {
  text: string;
  awaitingCount: number;
  generatedAt: string | null;
  fromCache: boolean;
  loading: boolean;
  error: string | null;
}

export interface WhatsAppSummaryState {
  awaitingReply: number;
  /** ISO timestamp of the oldest inbound still ahead of our last reply; null when none. */
  oldestUnansweredAt: string | null;
  draftsPending: number;
  conversationsToday: number;
  recentConversations: RecentConversation[];
  aiSummary: AiSummaryState;
  error: string | null;
  loading: boolean;
}

export interface UseWhatsAppSummaryResult extends WhatsAppSummaryState {
  refreshAiSummary: () => Promise<void>;
}

/** The dashboard-summary edge function's JSON body. */
interface DashboardSummaryResponse {
  summary?: string;
  awaitingCount?: number;
  generatedAt?: string | null;
  fromCache?: boolean;
}

/** The joined humans projection on the recent-conversations query. */
interface RecentHuman {
  name: string | null;
  surname: string | null;
}

const DAY_MS = 24 * 60 * 60 * 1000;

let state: WhatsAppSummaryState = {
  awaitingReply: 0,
  // ISO timestamp of the oldest inbound message that's still ahead of
  // the conversation's last outbound — i.e. the oldest message we
  // haven't replied to. Drives the right-rail inbox card's attention
  // tone (>= 2h since this timestamp → attention).
  oldestUnansweredAt: null,
  draftsPending: 0,
  conversationsToday: 0,
  recentConversations: [],
  aiSummary: {
    text: "",
    awaitingCount: 0,
    generatedAt: null,
    fromCache: false,
    loading: false,
    error: null,
  },
  loading: true,
  error: null,
};

let countsChannel: RealtimeChannel | null = null;
let summaryChannel: RealtimeChannel | null = null;
const listeners = new Set<() => void>();

function setState(next: Partial<WhatsAppSummaryState>) {
  state = { ...state, ...next };
  for (const listener of listeners) listener();
}

type AiSummaryPatch = Partial<AiSummaryState> | ((current: AiSummaryState) => Partial<AiSummaryState>);

function setAiSummary(next: AiSummaryPatch) {
  const nextAi = typeof next === "function" ? next(state.aiSummary) : next;
  state = { ...state, aiSummary: { ...state.aiSummary, ...nextAi } };
  for (const listener of listeners) listener();
}

async function refresh(): Promise<void> {
  if (!supabase) {
    if (state.loading) setState({ loading: false });
    return;
  }

  // Three parallel queries — each tiny. Doing this client-side keeps
  // us from having to maintain a Postgres function just for a
  // dashboard widget. At Smarter Dog scale (tens of conversations)
  // this is fine; if it ever isn't, promote to an RPC.
  const sinceIso = new Date(Date.now() - DAY_MS).toISOString();

  const [convs, drafts, recentMsgs, recentConvsRes, unansweredRes] = await Promise.all([
    // Conversations with unread_count > 0 is our proxy for
    // "awaiting reply". It's maintained by the AFTER INSERT trigger
    // (migration 029) and reset to 0 by mark_whatsapp_conversation_read.
    // Imperfect — a staff member could mark-read without replying —
    // but good enough for an at-a-glance number.
    supabase
      .from("whatsapp_conversations")
      .select("id", { count: "exact", head: true })
      .gt("unread_count", 0),

    // Drafts waiting for a human to approve/reject.
    supabase
      .from("whatsapp_drafts")
      .select("id", { count: "exact", head: true })
      .eq("state", "pending"),

    // Conversations touched in the last 24h (either direction).
    // We select conversation_id and de-dupe client-side so we don't
    // need a DISTINCT in the URL query.
    supabase
      .from("whatsapp_messages")
      .select("conversation_id")
      .gte("sent_at", sinceIso),

    // Last 5 conversations by most recent inbound activity. One row
    // per person — clicking from the dashboard deep-links into that
    // conversation's chat log.
    supabase
      .from("whatsapp_conversations")
      .select(
        "id, phone_e164, human_id, last_customer_text, last_inbound_at, unread_count, humans:human_id(name, surname)",
      )
      .order("last_inbound_at", { ascending: false, nullsFirst: false })
      .limit(5),

    // Oldest unanswered inbound for the right-rail attention timer.
    // Need rows where the customer wrote after we last replied
    // (or we've never replied) — `unread_count > 0` alone would
    // misclassify mid-conversation back-and-forth where staff has
    // already responded but the customer keeps typing.
    // We fetch the single oldest row and read its last_inbound_at.
    supabase
      .from("whatsapp_conversations")
      .select("last_inbound_at, last_outbound_at")
      .gt("unread_count", 0)
      .not("last_inbound_at", "is", null)
      .order("last_inbound_at", { ascending: true })
      .limit(20),
  ]);

  if (convs.error) {
    logger.warn("useWhatsAppSummary convs failed", {
      tags: { hook: "useWhatsAppSummary", op: "fetch.convs" },
      extra: { message: convs.error.message },
    });
  }
  if (drafts.error) {
    logger.warn("useWhatsAppSummary drafts failed", {
      tags: { hook: "useWhatsAppSummary", op: "fetch.drafts" },
      extra: { message: drafts.error.message },
    });
  }
  if (recentMsgs.error) {
    logger.warn("useWhatsAppSummary recent failed", {
      tags: { hook: "useWhatsAppSummary", op: "fetch.recentMsgs" },
      extra: { message: recentMsgs.error.message },
    });
  }
  if (recentConvsRes.error) {
    logger.warn("useWhatsAppSummary recentConvs failed", {
      tags: { hook: "useWhatsAppSummary", op: "fetch.recentConvs" },
      extra: { message: recentConvsRes.error.message },
    });
  }
  if (unansweredRes.error) {
    logger.warn("useWhatsAppSummary unanswered failed", {
      tags: { hook: "useWhatsAppSummary", op: "fetch.unanswered" },
      extra: { message: unansweredRes.error.message },
    });
  }

  // Pick the oldest inbound that hasn't been replied to. A row counts
  // as unanswered when last_outbound_at is null or strictly before
  // last_inbound_at — i.e. the customer's most recent message hasn't
  // been answered. This avoids "oldest" jumping forward whenever a
  // back-and-forth conversation receives a fresh message.
  const oldestUnansweredAt =
    (unansweredRes.data ?? []).find((r) => {
      if (!r.last_inbound_at) return false;
      if (!r.last_outbound_at) return true;
      return new Date(r.last_inbound_at) > new Date(r.last_outbound_at);
    })?.last_inbound_at ?? null;

  const uniqueConvIds = new Set((recentMsgs.data ?? []).map((r) => r.conversation_id));

  const recentConversations: RecentConversation[] = (recentConvsRes.data ?? []).map((c) => {
    // A many-to-one embed; typed structurally so the select string can
    // stay readable rather than mirroring the generated relation types.
    const human = c.humans as RecentHuman | null;
    const name = [human?.name, human?.surname].filter(Boolean).join(" ").trim();
    return {
      conversationId: c.id,
      humanId: c.human_id || null,
      displayName: name || formatPhoneForDisplay(c.phone_e164) || "Unknown contact",
      lastText: c.last_customer_text ?? "",
      lastAt: c.last_inbound_at,
      unreadCount: c.unread_count || 0,
    };
  });

  setState({
    // A failed count must never read as a cleared inbox in the workflow rail.
    error: convs.error ? "Couldn’t check the inbox." : null,
    awaitingReply: convs.error ? state.awaitingReply : convs.count ?? 0,
    oldestUnansweredAt,
    draftsPending: drafts.count ?? 0,
    conversationsToday: uniqueConvIds.size,
    recentConversations,
    loading: false,
  });
}

async function refreshAiSummary(): Promise<void> {
  if (!supabase) return;
  setAiSummary({ loading: true, error: null });
  try {
    const { data, error } = await supabase.functions.invoke<DashboardSummaryResponse>("dashboard-summary", {
      body: {},
    });
    if (error) {
      // Edge function might not be deployed yet on first install —
      // fail silently and let the card show the count without the
      // summary line. Surface the error in state for debugging.
      setAiSummary({
        loading: false,
        error: error.message ?? "Summary unavailable",
      });
      return;
    }
    setAiSummary({
      text: data?.summary ?? "",
      awaitingCount: data?.awaitingCount ?? 0,
      generatedAt: data?.generatedAt ?? null,
      fromCache: data?.fromCache === true,
      loading: false,
      error: null,
    });
  } catch (err) {
    setAiSummary({
      loading: false,
      error: err instanceof Error ? err.message : String(err),
    });
  }
}

function startChannels() {
  if (!supabase) return;
  const client = supabase;

  // Two channels with deliberately different cadences:
  //
  //   1. Counts (refresh) — runs on every conversation/draft change
  //      because awaiting/draft counts can change on read-receipts,
  //      draft approvals, etc. These are cheap COUNT() queries.
  //
  //   2. AI summary (refreshAiSummary) — runs ONLY when a new
  //      inbound customer message arrives. Read receipts, draft
  //      state flips, conversation updates etc. don't re-summarise
  //      because the underlying message content hasn't changed.
  //      Even though the server-side cache would no-op such calls,
  //      we don't want the "Summarising…" placeholder to flicker
  //      every time staff opens a thread and marks it read.
  if (!countsChannel) {
    countsChannel = client
      .channel(CHANNELS.whatsappDashboardCounts)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "whatsapp_conversations" },
        () => refresh(),
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "whatsapp_conversations" },
        () => refresh(),
      )
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "whatsapp_drafts" },
        () => refresh(),
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "whatsapp_drafts" },
        () => refresh(),
      )
      .subscribe();
  }

  if (!summaryChannel) {
    summaryChannel = client
      .channel(CHANNELS.whatsappDashboardSummary)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "whatsapp_messages" },
        (payload: RealtimePostgresChangesPayload<MessageRow>) => {
          const row = payload.new as Partial<MessageRow>;
          if (row?.direction === "inbound") refreshAiSummary();
        },
      )
      .subscribe();
  }
}

function stopChannels() {
  if (!supabase) return;
  if (countsChannel) {
    supabase.removeChannel(countsChannel);
    countsChannel = null;
  }
  if (summaryChannel) {
    supabase.removeChannel(summaryChannel);
    summaryChannel = null;
  }
}

// The AI summary is a whole dashboard-summary edge-function round trip.
// On first subscribe it competes with the boot-critical data queries, so
// defer it to browser idle time (or a short timeout — iPad Safari has no
// requestIdleCallback). Counts stay immediate; realtime-triggered and
// manual refreshes are unaffected.
type IdleHandle =
  | { type: "idle"; id: number }
  | { type: "timeout"; id: ReturnType<typeof setTimeout> };
let idleSummaryHandle: IdleHandle | null = null;
function scheduleIdleAiSummary() {
  const run = () => {
    idleSummaryHandle = null;
    refreshAiSummary();
  };
  if (typeof requestIdleCallback === "function") {
    idleSummaryHandle = { type: "idle", id: requestIdleCallback(run, { timeout: 3000 }) };
  } else {
    idleSummaryHandle = { type: "timeout", id: setTimeout(run, 1500) };
  }
}
function cancelIdleAiSummary() {
  if (!idleSummaryHandle) return;
  if (idleSummaryHandle.type === "idle") cancelIdleCallback(idleSummaryHandle.id);
  else clearTimeout(idleSummaryHandle.id);
  idleSummaryHandle = null;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  if (listeners.size === 1) {
    startChannels();
    refresh();
    scheduleIdleAiSummary();
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      // Last consumer gone (e.g. sign-out) — don't let a stray edge
      // invoke fire afterwards.
      cancelIdleAiSummary();
      stopChannels();
    }
  };
}

function getSnapshot(): WhatsAppSummaryState {
  return state;
}

// Reconcile the inbox counts on resume (tab visible again / reconnect).
// Only the cheap count queries — not the cached AI summary. Guarded.
registerResume(() => {
  if (listeners.size > 0) refresh();
});

export function useWhatsAppSummary(): UseWhatsAppSummaryResult {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  // Stable callback so consumers can pass it to deps arrays without
  // re-triggering effects on every render. The underlying refreshAiSummary
  // is module-level, so the reference itself never changes.
  const triggerRefreshAiSummary = useCallback(() => refreshAiSummary(), []);
  return { ...snapshot, refreshAiSummary: triggerRefreshAiSummary };
}
