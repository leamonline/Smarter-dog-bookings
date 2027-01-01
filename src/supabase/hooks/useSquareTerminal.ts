// ============================================================
// src/supabase/hooks/useSquareTerminal.ts
//
// The website's side of card payments on the counter Square Terminal
// (Dec 2026, sandbox first; see docs/square-terminal.md). Mirrors the
// Terminal half of ios/SmarterDog/StaffTodayModel.swift.
//
// Asks `square-terminal` once whether the Terminal is switched on and paired.
// When it is, "Card £X" on a ready dog sends £X to the Terminal; this hook
// then asks every two seconds until Square answers, and offers Cancel while
// the card is on the Terminal. The server settles the booking itself (one
// write, whichever of this status read or Square's webhook lands first), so
// nothing here writes a booking: Realtime moves the card to Collected and
// `onSettled` nudges a refresh in case Realtime is slow.
//
// The payment may have been sent by another screen, or by this page before a
// reload, so the hook also asks for the payments still open: once when it
// starts, whenever staff come back to the page, and when a payment is refused.
// And if an answer is lost it asks the server what happened, and only says
// "nothing was taken" when the server says so.
//
// Offline or sample mode (no Supabase client) means switched off, so "Card"
// stays the hand-recorded button it has always been.
// ============================================================

import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "../client";
import { logger } from "../../lib/logger";
import { invokeWithSessionRetry } from "./inbox/helpers";
import {
  TERMINAL_CHECKED,
  TERMINAL_MAX_POLLS,
  TERMINAL_POLL_MS,
  applyTerminalCancelReply,
  applyTerminalReply,
  asFollowUp,
  isTerminalAttemptOpen,
  newTerminalAttempt,
  readOpenTerminalAttempts,
  readTerminalCheck,
  readTerminalLookup,
  readTerminalReply,
  shouldPollTerminal,
  terminalHeadline,
  toPence,
  type TerminalAttempt,
  type TerminalReply,
} from "../../engine/squareTerminal";

const FUNCTION_NAME = "square-terminal";

/** One raw answer: the HTTP status (null when there was none) and its JSON body. */
export interface TerminalAnswer {
  status: number | null;
  body: unknown;
}

export type TerminalInvoke = (body: Record<string, unknown>) => Promise<TerminalAnswer>;

interface FunctionErrorLike {
  context?: { status?: number; json?: () => Promise<unknown> };
}

/** Call `square-terminal` as the signed-in staff member. Never throws. */
export async function invokeSquareTerminal(body: Record<string, unknown>): Promise<TerminalAnswer> {
  if (!supabase) return { status: null, body: null };
  try {
    const { data, error } = await invokeWithSessionRetry(supabase, FUNCTION_NAME, { body });
    if (!error) return { status: 200, body: data };
    const context = (error as FunctionErrorLike).context;
    const status = typeof context?.status === "number" ? context.status : null;
    let parsed: unknown = null;
    try {
      parsed = await context?.json?.();
    } catch {
      /* no readable body: the status alone decides */
    }
    return { status, body: parsed };
  } catch (err) {
    logger.warn("[square-terminal] call failed", { tags: { action: String(body.action) }, extra: { err } });
    return { status: null, body: null };
  }
}

export interface SquareTerminal {
  /** True once the server says the Terminal is switched on and paired. */
  enabled: boolean;
  holdCheck: "loading" | "failed" | "ready";
  attemptFor: (bookingId: string) => TerminalAttempt | null;
  /** Send `amount` (pounds) to the Terminal for this ready dog, then wait for the card. */
  start: (bookingId: string, amount: number) => Promise<void>;
  /** Take it off the Terminal. Square may answer that the card already went through. */
  cancel: (bookingId: string) => Promise<void>;
  /** Ask again after an answer we could not read. */
  checkAgain: (bookingId: string) => Promise<void>;
  /**
   * Staff looked at the Terminal and the card was not charged, so the pay
   * buttons return on every screen. False when it could not be saved.
   */
  confirmChecked: (bookingId: string) => Promise<boolean>;
  /**
   * Only dismiss a known unpaid result. Unknown or paid cards remain protected.
   */
  dismiss: (bookingId: string) => void;
  /** Look for payments sent by another screen, or by this one before a reload. */
  refresh: () => Promise<void>;
}

export interface UseSquareTerminalOptions {
  /** Defaults to the real Edge Function; tests pass a stand-in. */
  invoke?: TerminalInvoke | null;
  /** Called once when an attempt finishes as paid or paid twice, with the line to show. */
  onSettled?: (attempt: TerminalAttempt, message: string) => void;
  /** Called when an attempt ends unpaid or unknown, with the line to show. */
  onNotice?: (attempt: TerminalAttempt, message: string) => void;
  /** Defaults to setTimeout; tests resolve straight away. */
  sleep?: (ms: number) => Promise<void>;
  /** False skips the config call entirely (e.g. while the app is offline). */
  active?: boolean;
}

const realSleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export function useSquareTerminal({
  invoke = supabase ? invokeSquareTerminal : null,
  onSettled,
  onNotice,
  sleep = realSleep,
  active = true,
}: UseSquareTerminalOptions = {}): SquareTerminal {
  const [holdCheck, setHoldCheck] = useState<SquareTerminal["holdCheck"]>(invoke ? "loading" : "ready");
  const [enabled, setEnabled] = useState(false);
  const [attempts, setAttempts] = useState<Record<string, TerminalAttempt>>({});
  // The source of truth for the polling loops, which outlive a render.
  const attemptsRef = useRef<Record<string, TerminalAttempt>>({});
  const polling = useRef(new Set<string>());
  const lookupRevision = useRef(0);
  // A start still waiting for its answer. Cancel waits for it, because until
  // then "the server has no payment" proves nothing.
  const starting = useRef(new Map<string, Promise<void>>());
  const mounted = useRef(true);
  const callbacks = useRef({ onSettled, onNotice });
  callbacks.current = { onSettled, onNotice };

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    if (!invoke || !active) {
      setEnabled(false);
      return;
    }
    let live = true;
    void invoke({ action: "config" }).then(({ status, body }) => {
      if (!live) return;
      const record = body && typeof body === "object" ? (body as Record<string, unknown>) : null;
      setEnabled(status === 200 && record?.enabled === true);
    });
    return () => {
      live = false;
    };
  }, [invoke, active]);

  const put = useCallback((bookingId: string, attempt: TerminalAttempt | null) => {
    const next = { ...attemptsRef.current };
    if (attempt) next[bookingId] = attempt;
    else delete next[bookingId];
    attemptsRef.current = next;
    if (mounted.current) setAttempts(next);
  }, []);

  const absorb = useCallback((
    bookingId: string,
    reply: TerminalReply,
    fold: typeof applyTerminalReply = applyTerminalReply,
  ) => {
    const current = attemptsRef.current[bookingId];
    if (!current) return;
    // A reply from an earlier attempt must never clear a newer hold.
    if (reply.kind === "attempt" && current.checkoutId && current.checkoutId !== reply.checkoutId) return;
    const next = fold(current, reply);
    put(bookingId, next);
    if (current.phase.kind === next.phase.kind) return;
    const message = terminalHeadline(next);
    switch (next.phase.kind) {
      case "paid":
      case "paidTwice":
      case "amountMismatch":
      case "reviewRequired":
        callbacks.current.onSettled?.(next, message);
        break;
      case "timedOut":
      case "notTaken":
      case "unknown":
        callbacks.current.onNotice?.(next, message);
        break;
      default:
        break;
    }
  }, [put]);

  const poll = useCallback(async (bookingId: string) => {
    if (!invoke || polling.current.has(bookingId)) return;
    polling.current.add(bookingId);
    try {
      let polls = 0;
      while (polls < TERMINAL_MAX_POLLS && mounted.current) {
        const attempt = attemptsRef.current[bookingId];
        if (!shouldPollTerminal(attempt)) return;
        polls += 1;
        await sleep(TERMINAL_POLL_MS);
        if (!mounted.current) return;
        const { status, body } = await invoke({ action: "status", checkoutId: attempt!.checkoutId });
        absorb(bookingId, asFollowUp(readTerminalReply(status, body)));
      }
      const left = attemptsRef.current[bookingId];
      if (polls >= TERMINAL_MAX_POLLS && left && isTerminalAttemptOpen(left)) {
        absorb(bookingId, { kind: "unknown" });
      }
    } finally {
      polling.current.delete(bookingId);
    }
  }, [absorb, invoke, sleep]);

  /** Ask the server which payment, if any, it holds for this booking. */
  const lookUp = useCallback(async (bookingId: string): Promise<TerminalReply> => {
    const { status, body } = await invoke!({ action: "find", bookingId });
    const found = readTerminalLookup(status, body);
    if (found.kind === "found") return found.reply;
    // The request may still be in flight. A missing row cannot authorise another charge.
    return { kind: "unknown" };
  }, [invoke]);

  const start = useCallback(async (bookingId: string, amount: number) => {
    if (!invoke || !enabled || holdCheck !== "ready") return;
    const existing = attemptsRef.current[bookingId];
    if (existing && existing.phase.kind !== "notTaken") return;
    put(bookingId, newTerminalAttempt(bookingId, amount));
    const send = async () => {
      const { status, body } = await invoke({ action: "start", bookingId, amountPence: toPence(amount) });
      let reply = readTerminalReply(status, body);
      if (reply.kind === "unknown") {
        // Give a request whose answer was lost time to land before asking.
        await sleep(TERMINAL_POLL_MS);
        reply = await lookUp(bookingId);
      } else if (reply.kind === "inProgress") {
        reply = await lookUp(bookingId);
      }
      absorb(bookingId, reply);
    };
    const sent = send();
    starting.current.set(bookingId, sent);
    try {
      await sent;
    } finally {
      starting.current.delete(bookingId);
    }
    await poll(bookingId);
  }, [absorb, enabled, holdCheck, invoke, lookUp, poll, put, sleep]);

  const cancel = useCallback(async (bookingId: string) => {
    const pressed = attemptsRef.current[bookingId];
    if (!invoke || !pressed || !isTerminalAttemptOpen(pressed) || pressed.phase.kind === "timedOut") return;
    put(bookingId, { ...pressed, phase: { kind: "cancelling" } });
    await starting.current.get(bookingId);
    if (!attemptsRef.current[bookingId]?.checkoutId) {
      absorb(bookingId, await lookUp(bookingId), (current, reply) =>
        reply.kind === "unknown" ? applyTerminalCancelReply(current, reply) : applyTerminalReply(current, reply));
    }
    const attempt = attemptsRef.current[bookingId];
    if (!attempt?.checkoutId || !isTerminalAttemptOpen(attempt)) return;
    const { status, body } = await invoke({ action: "cancel", checkoutId: attempt.checkoutId });
    absorb(bookingId, readTerminalReply(status, body), applyTerminalCancelReply);
    await poll(bookingId);
  }, [absorb, invoke, lookUp, poll, put]);

  const checkAgain = useCallback(async (bookingId: string) => {
    const attempt = attemptsRef.current[bookingId];
    if (!invoke || !attempt) return;
    if (attempt.checkoutId) {
      const { status, body } = await invoke({ action: "status", checkoutId: attempt.checkoutId });
      absorb(bookingId, asFollowUp(readTerminalReply(status, body)));
    } else {
      absorb(bookingId, await lookUp(bookingId));
    }
    await poll(bookingId);
  }, [absorb, invoke, lookUp, poll]);

  const confirmChecked = useCallback(async (bookingId: string) => {
    const before = attemptsRef.current[bookingId];
    const checkoutId = before?.checkoutId;
    if (!invoke || !checkoutId || before.phase.kind !== "timedOut") return false;
    const { status, body } = await invoke({ action: "checked", checkoutId });
    const check = readTerminalCheck(status, body);
    if (check.kind === "failed") return false;
    const current = attemptsRef.current[bookingId];
    if (current?.checkoutId !== checkoutId) return false;
    if (check.kind === "answered") {
      if (check.reply.checkoutId !== checkoutId) return false;
      absorb(bookingId, check.reply);
    } else {
      // Check again may have received a later completion while this request
      // was outstanding. A delayed clearance cannot undo that receipt.
      if (current !== before || check.checkoutId !== checkoutId) return false;
      put(bookingId, { ...current, phase: { kind: "notTaken", reason: TERMINAL_CHECKED } });
    }
    return true;
  }, [absorb, invoke, put]);

  // Not gated on `enabled`: after a refused payment staff must be able to see
  // and clear what holds the booking, even once the Terminal is switched off.
  const refresh = useCallback(async () => {
    if (!invoke || !active) return;
    const revision = ++lookupRevision.current;
    setHoldCheck("loading");
    const { status, body } = await invoke({ action: "open" });
    if (!mounted.current || lookupRevision.current !== revision) return;
    const open = readOpenTerminalAttempts(status, body);
    const record = body as { ok?: unknown; attempts?: unknown } | null;
    if (status !== 200 || record?.ok !== true || !Array.isArray(record.attempts)
      || open.length !== record.attempts.length) {
      setHoldCheck("failed");
      return;
    }
    setHoldCheck("ready");
    for (const { bookingId, reply } of open) {
      const known = attemptsRef.current[bookingId];
      const kind = known?.phase.kind;
      // Already being followed here, or this answer is older than what we know.
      if (kind === "waiting" || kind === "cancelling" || kind === "amountMismatch" ||
        kind === "paid" || kind === "paidTwice" || kind === "reviewRequired") continue;
      if (known && kind !== "unknown" && known.checkoutId === reply.checkoutId) continue;
      if (!known || kind !== "unknown" || known.checkoutId !== reply.checkoutId) {
        put(bookingId, newTerminalAttempt(bookingId, (reply.amountPence ?? 0) / 100));
      }
      absorb(bookingId, reply);
      void poll(bookingId);
    }
  }, [absorb, active, invoke, poll, put]);

  useEffect(() => {
    if (!invoke || !active) return;
    void refresh();
    const onReturn = () => {
      if (document.visibilityState !== "hidden") void refresh();
    };
    window.addEventListener("focus", onReturn);
    document.addEventListener("visibilitychange", onReturn);
    return () => {
      window.removeEventListener("focus", onReturn);
      document.removeEventListener("visibilitychange", onReturn);
    };
  }, [active, invoke, refresh]);

  const dismiss = useCallback((bookingId: string) => {
    const kind = attemptsRef.current[bookingId]?.phase.kind;
    if (kind !== "notTaken") return;
    put(bookingId, null);
  }, [put]);

  const attemptFor = useCallback((bookingId: string) => attempts[bookingId] ?? null, [attempts]);

  return { holdCheck: invoke && !active ? "failed" : holdCheck, enabled: enabled && !!invoke, attemptFor, start, cancel, checkAgain, confirmChecked, dismiss, refresh };
}
