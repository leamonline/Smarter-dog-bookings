/**
 * The open reply holds for the customer on screen, or for everyone, and what
 * staff can do about them (#1694). Rules: docs/staff-reply-holds.md.
 *
 * The hold records cannot be read directly, so there is no realtime feed. They
 * are read again when the thread changes, after each send (`refreshKey`), when
 * the app wakes, and every 15 seconds while one is open. The list for everyone
 * also looks once a minute for a new one, which another device may have made.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import type { StaffReplyHold } from "../../engine/staffReplyHold";
import { logger } from "../../lib/logger";
import { supabase } from "../client";
import { registerResume } from "../refreshOnResume.js";
import {
  acceptStaffReplyRisk,
  addStaffReplyNote,
  confirmStaffReplyMatch,
  stopStaffReply,
} from "../rpc";
import { fetchStaffReplyHolds } from "../staffReplies";

const POLL_MS = 15_000;
const LOOK_FOR_NEW_MS = 60_000;

export type HoldAction = "stop" | "confirm" | "note" | "askOwner" | "acceptRisk";

export interface HoldActionResult {
  ok: boolean;
  /** A sentence for staff. */
  message: string;
  /** The hold ended, so its card is about to go. */
  closed?: boolean;
}

const DONE: Record<HoldAction, Record<string, HoldActionResult>> = {
  stop: {
    stopped: { ok: true, closed: true, message: "Reply stopped. Nothing was sent." },
    too_late: { ok: false, message: "It was too late to stop this reply. Check its latest state below." },
    disabled: { ok: false, message: "Reply holds are switched off, so this can’t be stopped here." },
  },
  confirm: {
    closed: { ok: true, closed: true, message: "Confirmed. You can reply to this customer again." },
    no_match: { ok: false, message: "We no longer have a receipt that matches this reply." },
  },
  note: { noted: { ok: true, message: "Note added." } },
  askOwner: { noted: { ok: true, message: "The owner has been asked, with a to-do." } },
  acceptRisk: {
    closed: { ok: true, closed: true, message: "Recorded as unknown. You can reply to this customer again." },
    can_stop: { ok: false, message: "This reply has not gone yet, so stop it instead." },
    match_available: { ok: false, message: "A receipt has just arrived, so confirm that instead." },
    too_soon: { ok: false, message: "It’s too soon to do this. Wait until the time shown." },
  },
};
const ANY_ACTION: Record<string, HoldActionResult> = {
  already_closed: { ok: true, closed: true, message: "Someone else has already settled this reply." },
  not_found: { ok: false, message: "We couldn’t find this reply. Refresh the page." },
};
const SENT_FIRST: HoldActionResult = { ok: false, closed: true, message: "It was too late to stop this reply. It has gone." };
const FAILED: HoldActionResult = { ok: false, message: "That didn’t save. Check your connection and try again." };
const OWNER_ONLY: HoldActionResult = { ok: false, message: "Only the owner can do this. Sign in with the owner’s account." };

export interface UseStaffReplyHoldsArgs {
  humanId?: string | null;
  conversationId?: string | null;
  /** Every open hold, whoever it is for. */
  all?: boolean;
  /** Any change reads the holds again. */
  refreshKey?: unknown;
}

export function useStaffReplyHolds({ humanId, conversationId, all = false, refreshKey }: UseStaffReplyHoldsArgs) {
  const target = all ? "all" : humanId || conversationId ? `${humanId ?? ""}|${conversationId ?? ""}` : null;
  const [state, setState] = useState<{ target: string | null; holds: StaffReplyHold[]; failed: boolean }>(
    { target: null, holds: [], failed: false },
  );
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);
  // Only the newest read may write, so a slow answer for the last customer
  // cannot appear on this one.
  const requestRef = useRef(0);

  const refresh = useCallback(async () => {
    const request = ++requestRef.current;
    if (!supabase || !target) return;
    const holds = await fetchStaffReplyHolds(supabase, all ? {} : { humanId, conversationId });
    if (request !== requestRef.current) return;
    setState((previous) => ({
      target,
      // A failed read keeps what was known: a hold never ends because we lost
      // the connection.
      holds: holds ?? (previous.target === target ? previous.holds : []),
      failed: holds === null,
    }));
  }, [target, all, humanId, conversationId]);
  // Staff may have moved to another customer while an action was saving.
  const refreshRef = useRef(refresh);
  refreshRef.current = refresh;

  useEffect(() => { void refresh(); }, [refresh, refreshKey]);
  useEffect(() => registerResume(() => { void refresh(); }), [refresh]);

  const current = state.target === target ? state : { holds: [], failed: false };
  const watching = current.holds.length > 0;
  useEffect(() => {
    if (!watching && !all) return undefined;
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") void refresh();
    }, watching ? POLL_MS : LOOK_FOR_NEW_MS);
    return () => window.clearInterval(timer);
  }, [watching, all, refresh]);

  const act = useCallback(async (
    action: HoldAction,
    hold: StaffReplyHold,
    words = "",
  ): Promise<HoldActionResult> => {
    if (!supabase || busyRef.current) return FAILED;
    busyRef.current = true;
    setBusy(true);
    const { attemptId } = hold;
    try {
      const { data, error } = await (
        action === "stop" ? stopStaffReply(supabase, hold)
        : action === "confirm" ? confirmStaffReplyMatch(supabase, attemptId)
        : action === "acceptRisk" ? acceptStaffReplyRisk(supabase, { attemptId, reason: words })
        : addStaffReplyNote(supabase, { attemptId, note: words, askOwner: action === "askOwner" })
      );
      if (error) {
        logger.warn("staff reply hold action failed", {
          tags: { hook: "useStaffReplyHolds", op: action },
          extra: { code: error.code },
        });
        return error.message === "owner_only" ? OWNER_ONLY : FAILED;
      }
      const { state: answer = "", open } = (data ?? {}) as { state?: string; open?: boolean };
      if (answer === "too_late" && open === false) return SENT_FIRST;
      return DONE[action][answer] ?? ANY_ACTION[answer] ?? FAILED;
    } catch {
      return FAILED;
    } finally {
      await refreshRef.current();
      busyRef.current = false;
      setBusy(false);
    }
  }, []);

  return { holds: current.holds, loadFailed: current.failed, busy, act, refresh };
}
