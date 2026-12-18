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
// Offline or sample mode (no Supabase client) means switched off, so "Card"
// stays the hand-recorded button it has always been.
// ============================================================

import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "../client";
import { logger } from "../../lib/logger";
import { invokeWithSessionRetry } from "./inbox/helpers";
import {
  TERMINAL_MAX_POLLS,
  TERMINAL_POLL_MS,
  applyTerminalReply,
  isTerminalAttemptOpen,
  newTerminalAttempt,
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
  attemptFor: (bookingId: string) => TerminalAttempt | null;
  /** Send `amount` (pounds) to the Terminal for this ready dog, then wait for the card. */
  start: (bookingId: string, amount: number) => Promise<void>;
  /** Take it off the Terminal. Square may answer that the card already went through. */
  cancel: (bookingId: string) => Promise<void>;
  /** Ask again after an answer we could not read. */
  checkAgain: (bookingId: string) => Promise<void>;
  /**
   * Clear an attempt that is no longer on the Terminal (finished, or unknown
   * after staff have looked at the Terminal) so the pay buttons show again.
   */
  dismiss: (bookingId: string) => void;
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
  const [enabled, setEnabled] = useState(false);
  const [attempts, setAttempts] = useState<Record<string, TerminalAttempt>>({});
  // The source of truth for the polling loops, which outlive a render.
  const attemptsRef = useRef<Record<string, TerminalAttempt>>({});
  const polling = useRef(new Set<string>());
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

  const absorb = useCallback((bookingId: string, reply: TerminalReply) => {
    const current = attemptsRef.current[bookingId];
    if (!current) return;
    const next = applyTerminalReply(current, reply);
    put(bookingId, next);
    if (current.phase.kind === next.phase.kind) return;
    const message = terminalHeadline(next);
    switch (next.phase.kind) {
      case "paid":
      case "paidTwice":
        callbacks.current.onSettled?.(next, message);
        break;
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
        absorb(bookingId, readTerminalReply(status, body));
      }
      const left = attemptsRef.current[bookingId];
      if (polls >= TERMINAL_MAX_POLLS && left && isTerminalAttemptOpen(left)) {
        absorb(bookingId, { kind: "unknown" });
      }
    } finally {
      polling.current.delete(bookingId);
    }
  }, [absorb, invoke, sleep]);

  const start = useCallback(async (bookingId: string, amount: number) => {
    if (!invoke || !enabled) return;
    if (isTerminalAttemptOpen(attemptsRef.current[bookingId])) return;
    put(bookingId, newTerminalAttempt(bookingId, amount));
    const { status, body } = await invoke({ action: "start", bookingId, amountPence: toPence(amount) });
    absorb(bookingId, readTerminalReply(status, body));
    await poll(bookingId);
  }, [absorb, enabled, invoke, poll, put]);

  const cancel = useCallback(async (bookingId: string) => {
    const attempt = attemptsRef.current[bookingId];
    if (!invoke || !attempt || !isTerminalAttemptOpen(attempt)) return;
    if (!attempt.checkoutId) {
      // Square never answered the start: nothing is on the Terminal to take off.
      absorb(bookingId, { kind: "refused", message: "Cancelled. Nothing was taken." });
      return;
    }
    put(bookingId, { ...attempt, phase: { kind: "cancelling" } });
    const { status, body } = await invoke({ action: "cancel", checkoutId: attempt.checkoutId });
    absorb(bookingId, readTerminalReply(status, body));
    await poll(bookingId);
  }, [absorb, invoke, poll, put]);

  const checkAgain = useCallback(async (bookingId: string) => {
    const attempt = attemptsRef.current[bookingId];
    if (!invoke || !attempt?.checkoutId) return;
    const { status, body } = await invoke({ action: "status", checkoutId: attempt.checkoutId });
    absorb(bookingId, readTerminalReply(status, body));
    await poll(bookingId);
  }, [absorb, invoke, poll]);

  const dismiss = useCallback((bookingId: string) => {
    const kind = attemptsRef.current[bookingId]?.phase.kind;
    if (kind === "waiting" || kind === "cancelling") return;
    put(bookingId, null);
  }, [put]);

  const attemptFor = useCallback((bookingId: string) => attempts[bookingId] ?? null, [attempts]);

  return { enabled: enabled && !!invoke, attemptFor, start, cancel, checkAgain, dismiss };
}
