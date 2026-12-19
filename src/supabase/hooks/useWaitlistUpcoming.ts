// ============================================================
// src/supabase/hooks/useWaitlistUpcoming.ts
//
// Salon-wide waitlist from today to 90 days ahead, with each owner's name.
// Every staff surface that shows who is waiting reads this one store: the
// right-rail Waitlist card, the count badge on each diary day, the Today
// screen's waitlist strip and the prompt after a cancellation. The modal on
// a single day keeps its own per-day `useWaitlist`, which also writes.
//
// Module-level singleton + useSyncExternalStore + one ref-counted realtime
// channel (same shape as useTodos), so the several mounts on one screen
// share ONE fetch and ONE subscription.
// ============================================================

import { useMemo, useSyncExternalStore } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { supabase } from "../client";
import { CHANNELS } from "../realtimeChannels";
import { registerResume } from "../refreshOnResume.js";
import { logger } from "../../lib/logger";
import type { Database } from "../database.types";
import { sampleWaitlistEntries } from "../../data/sampleWaitlist";

type WaitlistRow = Database["public"]["Tables"]["waitlist_entries"]["Row"];
type HumanRow = Database["public"]["Tables"]["humans"]["Row"];

/** One upcoming entry: the date to bucket on, plus what staff need to read it. */
export type UpcomingWaitlistEntry = Pick<WaitlistRow, "id" | "target_date"> &
  Partial<Pick<WaitlistRow, "human_id" | "preference" | "requested_services" | "offered_until" | "created_at">> & {
    humans?: Pick<HumanRow, "id" | "name" | "surname" | "phone"> | null;
  };

export interface UseWaitlistUpcomingResult {
  entries: UpcomingWaitlistEntry[];
  loading: boolean;
  error: string | null;
}

const WINDOW_DAYS = 90;
const SELECT =
  "id, target_date, human_id, preference, requested_services, offered_until, created_at, humans(id, name, surname, phone)";

function toDateStr(d: Date): string {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

let state: UseWaitlistUpcomingResult = { entries: [], loading: true, error: null };
let channel: RealtimeChannel | null = null;
let inFlight: AbortController | null = null;
const listeners = new Set<() => void>();

function setState(next: Partial<UseWaitlistUpcomingResult>) {
  state = { ...state, ...next };
  for (const listener of listeners) listener();
}

async function refresh(): Promise<void> {
  if (!supabase) {
    // Sample mode: a few made-up entries so the waitlist surfaces can be seen.
    setState({ entries: sampleWaitlistEntries(), loading: false, error: null });
    return;
  }
  inFlight?.abort();
  const controller = new AbortController();
  inFlight = controller;
  const today = new Date();
  const until = new Date(today);
  until.setDate(until.getDate() + WINDOW_DAYS);

  const { data, error } = await supabase
    .from("waitlist_entries")
    .select(SELECT)
    .gte("target_date", toDateStr(today))
    .lte("target_date", toDateStr(until))
    .order("target_date")
    .order("created_at")
    .abortSignal(controller.signal);

  if (controller.signal.aborted) return;
  inFlight = null;
  if (error) {
    logger.warn("useWaitlistUpcoming fetch failed", {
      tags: { hook: "useWaitlistUpcoming", op: "fetch" },
      extra: { message: error.message },
    });
    setState({ error: "Couldn’t load the waitlist.", loading: false });
    return;
  }
  setState({ entries: (data ?? []) as UpcomingWaitlistEntry[], error: null, loading: false });
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  if (listeners.size === 1) {
    if (supabase && !channel) {
      channel = supabase
        .channel(CHANNELS.waitlistUpcoming)
        .on("postgres_changes", { event: "*", schema: "public", table: "waitlist_entries" }, () => {
          refresh();
        })
        .subscribe();
    }
    refresh();
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      inFlight?.abort();
      inFlight = null;
      if (channel && supabase) supabase.removeChannel(channel);
      channel = null;
    }
  };
}

const getSnapshot = () => state;

// Reconcile on resume — waitlist_entries realtime can miss events while the
// tab is backgrounded (e.g. the iPad asleep).
registerResume(() => {
  if (listeners.size > 0) refresh();
});

/** Ask the shared store to re-read now (e.g. straight after a cancellation). */
export function refreshWaitlistUpcoming(): Promise<void> {
  return refresh();
}

export function useWaitlistUpcoming(): UseWaitlistUpcomingResult {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

/** How many people are waiting on each date ("YYYY-MM-DD" → count). */
export function waitlistCountsByDate(entries: UpcomingWaitlistEntry[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const entry of entries) counts[entry.target_date] = (counts[entry.target_date] ?? 0) + 1;
  return counts;
}

export function useWaitlistCountsByDate(): Record<string, number> {
  const { entries } = useWaitlistUpcoming();
  return useMemo(() => waitlistCountsByDate(entries), [entries]);
}
