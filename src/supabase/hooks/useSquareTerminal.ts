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
  applyTerminalReply, newTerminalAttempt, terminalHeadline,
  readTerminalReply, type TerminalAttempt, type TerminalReply,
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

export type ContainmentCheck = "clear" | "held" | "paid" | "unknown";
type Recovery = { otherCheckoutIds?: string[]; refundRequired?: boolean };
type ContainmentAttempt = TerminalAttempt & Recovery & { canCancel?: boolean };
const checkoutIdPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface TerminalRefund {
  checkoutId: string;
  bookingId: string;
  paymentId?: string | null;
  takenPence: number;
  createdAt: string;
}

function isRefund(value: unknown): value is TerminalRefund {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<TerminalRefund>;
  return typeof item.checkoutId === "string" && checkoutIdPattern.test(item.checkoutId) &&
    typeof item.bookingId === "string" && checkoutIdPattern.test(item.bookingId) &&
    typeof item.takenPence === "number" && Number.isInteger(item.takenPence) && item.takenPence > 0 &&
    typeof item.createdAt === "string" && (item.paymentId == null || typeof item.paymentId === "string");
}

export interface SquareTerminal {
  refunds: TerminalRefund[];
  confirmRefund: (checkoutId: string) => Promise<boolean>;
  enabled: boolean;
  requiresPaymentCheck: boolean;
  checkPayment: (bookingId: string) => Promise<ContainmentCheck>;
  attemptFor: (bookingId: string) => ContainmentAttempt | null;
  start: (bookingId: string, amount: number) => Promise<void>;
  cancel: (bookingId: string) => Promise<void>;
  checkAgain: (bookingId: string) => Promise<void>;
  confirmChecked: (bookingId: string) => Promise<boolean>;
  dismiss: (bookingId: string) => void;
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

// Local containment candidate: new automatic Terminal starts stay disabled.
// A fresh per-booking find is mandatory with a real connection, regardless
// of the global open-list or config result. The exact containment contract
// distinguishes old unsafe null results from an actual empty new lookup.
function exactAttempt(raw: unknown, bookingId: string): { reply: TerminalReply; result: ContainmentCheck; canCancel: boolean; recovery?: Recovery } | null {
  if (!raw || typeof raw !== "object") return null;
  const row = raw as Record<string, unknown>;
  if (row.ok !== true || row.bookingId !== bookingId ||
      typeof row.checkoutId !== "string" ||
      !checkoutIdPattern.test(row.checkoutId) ||
      typeof row.amountPence !== "number" || !Number.isInteger(row.amountPence) || row.amountPence <= 0) return null;
  const reply = readTerminalReply(200, row);
  if (reply.kind !== "attempt") return null;
  if (row.holding === true && row.status === "UNRESOLVED" && row.paid === false && row.finished === false) {
    const otherCheckoutIds = Array.isArray(row.otherCheckoutIds)
      ? row.otherCheckoutIds.filter(id => typeof id === "string" && id !== row.checkoutId && checkoutIdPattern.test(id))
      : undefined;
    return {
      reply, result: "held",
      recovery: { otherCheckoutIds, refundRequired: row.refundRequired === true },
      canCancel: row.canCancel === true && ["PENDING", "IN_PROGRESS"].includes(String(row.providerStatus)),
    };
  }
  if (row.holding === false && row.status === "COMPLETED" && row.paid === true && row.finished === true &&
      typeof row.takenPence === "number" && Number.isInteger(row.takenPence) && row.takenPence > 0 &&
      ["settled", "already_paid", "booking_gone"].includes(String(row.outcome))) return { reply, result: "paid", canCancel: false };
  return null;
}

export function useSquareTerminal({
  invoke = supabase ? invokeSquareTerminal : null, onSettled, onNotice, active = true,
}: UseSquareTerminalOptions = {}): SquareTerminal {
  const [attempts, setAttempts] = useState<Record<string, ContainmentAttempt>>({});
  const attemptsRef = useRef<Record<string, ContainmentAttempt>>({});
  const [refunds, setRefunds] = useState<TerminalRefund[]>([]);
  const refundSnapshot = useRef<TerminalRefund[]>([]);
  const refreshGeneration = useRef(0);
  const generations = useRef(new Map<string, number>());
  const mounted = useRef(true);
  const callbacks = useRef({ onSettled, onNotice });
  callbacks.current = { onSettled, onNotice };
  useEffect(() => {
    mounted.current = true;
    const activeGenerations = generations.current;
    return () => { mounted.current = false; activeGenerations.clear(); };
  }, []);
  const adopt = useCallback((bookingId: string, reply: TerminalReply, canCancel = false, recovery?: Recovery) => {
    const current = attemptsRef.current[bookingId];
    // A delayed list/status read cannot erase a verified payment or refund warning
    // for this exact checkout. A different attempt still needs reconciliation.
    if (current && reply.kind === "attempt" && current.checkoutId === reply.checkoutId &&
        (current.phase.kind === "paidTwice" || (current.phase.kind === "paid" && reply.status !== "COMPLETED"))) return;
    if (current?.phase.kind === "paidTwice" && reply.kind === "attempt" &&
        reply.status === "COMPLETED" && reply.outcome !== "already_paid") return;
    const sameCheckout = reply.kind === "attempt" && current?.checkoutId === reply.checkoutId;
    const updated = applyTerminalReply(sameCheckout ? current : newTerminalAttempt(bookingId, 0), reply);
    const next = {
      ...updated, canCancel,
      otherCheckoutIds: recovery?.otherCheckoutIds ?? (sameCheckout ? current?.otherCheckoutIds : undefined),
      refundRequired: !!(recovery?.refundRequired || current?.refundRequired || updated.phase.kind === "paidTwice"),
    };
    attemptsRef.current = {...attemptsRef.current,[bookingId]:next};
    if (mounted.current) setAttempts(attemptsRef.current);
    if (next.refundRequired && next.phase.kind !== "paidTwice") {
      if (!current?.refundRequired) callbacks.current.onNotice?.(next, terminalHeadline(next));
      return;
    }
    if (current?.phase.kind === next.phase.kind && current.checkoutId === next.checkoutId) return;
    if (next.phase.kind === "paid" || next.phase.kind === "paidTwice") callbacks.current.onSettled?.(next, terminalHeadline(next));
    else if (next.phase.kind === "timedOut" || next.phase.kind === "unknown") callbacks.current.onNotice?.(next, terminalHeadline(next));
  }, []);
  const checkPayment = useCallback(async (bookingId: string): Promise<ContainmentCheck> => {
    if (!invoke) return "clear"; // explicit local/sample mode only
    if (!active) return "unknown";
    const token = (generations.current.get(bookingId) ?? 0) + 1;
    generations.current.set(bookingId,token);
    let answer: TerminalAnswer;
    try { answer=await invoke({action:"find",bookingId}); } catch { return "unknown"; }
    if (!mounted.current || generations.current.get(bookingId) !== token) return "unknown";
    const row=answer.body && typeof answer.body==="object" ? answer.body as Record<string,unknown> : null;
    if (answer.status!==200 || row?.ok!==true || row.containment!==true || row.bookingId!==bookingId || !("attempt" in row)) return "unknown";
    if (row.attempt===null) {
      // A known attempt disappearing is not proof of no payment.
      return attemptsRef.current[bookingId] ? "unknown" : "clear";
    }
    const exact=exactAttempt(row.attempt,bookingId);
    if (!exact) return "unknown";
    adopt(bookingId,exact.reply,exact.canCancel,exact.recovery);
    return exact.result;
  },[invoke,active,adopt]);
  // A confirmed refund only removes the warning for that charge. Never
  // discard the live attempt or another duplicate on the same booking.
  const replaceRefunds = useCallback((next: TerminalRefund[]) => {
    const outstanding = new Set(next.map(item => item.bookingId));
    for (const prior of refundSnapshot.current) {
      const current = attemptsRef.current[prior.bookingId];
      if (!current || next.some(item => item.checkoutId === prior.checkoutId)) continue;
      if (current.phase.kind === "paidTwice" && current.checkoutId !== prior.checkoutId) continue;
      attemptsRef.current = { ...attemptsRef.current, [prior.bookingId]: {
        ...current, refundRequired: outstanding.has(prior.bookingId),
        phase: current.phase.kind === "paidTwice" ? { kind: "paid" } : current.phase,
      }};
    }
    refundSnapshot.current = next;
    setAttempts(attemptsRef.current);
    setRefunds(next);
  }, []);
  const confirmRefund = useCallback(async (checkoutId: string) => {
    if (!invoke || !active || !refundSnapshot.current.some(item => item.checkoutId === checkoutId)) return false;
    try {
      const { status, body } = await invoke({ action: "confirmRefund", checkoutId });
      const reply = body as Record<string, unknown> | null;
      if (status !== 200 || reply?.ok !== true || reply.checkoutId !== checkoutId || reply.refundConfirmed !== true) return false;
      if (mounted.current) {
        refreshGeneration.current++;
        replaceRefunds(refundSnapshot.current.filter(item => item.checkoutId !== checkoutId));
      }
      return true;
    } catch { return false; }
  }, [active, invoke, replaceRefunds]);
  const refresh=useCallback(async()=>{
    if(!invoke||!active)return;
    const generation = ++refreshGeneration.current;
    const {status,body}=await invoke({action:"open"});
    if (refreshGeneration.current !== generation) return;
    if(!mounted.current||status!==200||!body||typeof body!=="object")return;
    const rows=(body as {attempts?:unknown}).attempts;if(!Array.isArray(rows))return;
    const snapshot = body as { ok?: boolean; refunds?: unknown };
    if (snapshot.ok === true && Array.isArray(snapshot.refunds) && snapshot.refunds.every(isRefund)) {
      replaceRefunds(snapshot.refunds);
    }
    for(const raw of rows){
      const bookingId=raw?.bookingId;
      if(typeof bookingId!=="string")continue;
      const exact=exactAttempt(raw,bookingId);
      if(exact?.result==="held")adopt(bookingId,exact.reply,exact.canCancel,exact.recovery);
    }
  },[invoke,active,adopt,replaceRefunds]);
  useEffect(()=>{
    if(!invoke||!active)return;
    void refresh();
    const onReturn=()=>{if(document.visibilityState!=="hidden")void refresh();};
    window.addEventListener("focus",onReturn);document.addEventListener("visibilitychange",onReturn);
    return()=>{window.removeEventListener("focus",onReturn);document.removeEventListener("visibilitychange",onReturn);};
  },[invoke,active,refresh]);
  const recheck=useCallback(async(bookingId:string,action:"status"|"cancel"="status")=>{
    if(!invoke||!active)return;
    const attempt = attemptsRef.current[bookingId];
    const id = attempt?.checkoutId;
    if(id){
      try {const {status,body}=await invoke({action,checkoutId:id});
        const exact=status===200?exactAttempt(body,bookingId):null;
        if(exact?.reply.kind==="attempt"&&exact.reply.checkoutId===id&&attemptsRef.current[bookingId]?.checkoutId===id)adopt(bookingId,exact.reply,exact.canCancel,exact.recovery);
      } catch { /* retain unresolved row; a failed read does not release it */ }
    }
    // A cancel applies only to the selected checkout. Older bound attempts
    // can settle late, so check each by ID before reloading the snapshot.
    for (const checkoutId of attempt?.otherCheckoutIds ?? []) {
      try {
        const { status, body } = await invoke({ action: "status", checkoutId });
        const exact = status === 200 ? exactAttempt(body, bookingId) : null;
        if (exact?.reply.kind === "attempt" && exact.reply.checkoutId === checkoutId &&
            exact.result === "paid" && exact.reply.outcome === "already_paid") {
          const current = attemptsRef.current[bookingId];
          const warning = { ...current, refundRequired: true };
          attemptsRef.current = { ...attemptsRef.current, [bookingId]: warning };
          if (mounted.current) setAttempts(attemptsRef.current);
          if (!current.refundRequired) callbacks.current.onNotice?.(warning, terminalHeadline(warning));
        }
      } catch { /* preserve the hold on an unavailable status */ }
    }
    await checkPayment(bookingId);
  },[invoke,active,adopt,checkPayment]);
  const checkAgain=useCallback((bookingId:string)=>recheck(bookingId),[recheck]);
  const cancel=useCallback((bookingId:string)=>attemptsRef.current[bookingId]?.canCancel ? recheck(bookingId,"cancel") : Promise.resolve(),[recheck]);
  const confirmChecked=useCallback(async(bookingId:string)=>{await checkAgain(bookingId);return false;},[checkAgain]);
  const start=useCallback(async(_bookingId:string,_amount:number)=>{},[]);
  const dismiss=useCallback((_bookingId:string)=>{},[]);
  const attemptFor=useCallback((bookingId:string)=>attempts[bookingId]??null,[attempts]);
  return {refunds,confirmRefund,enabled:false,requiresPaymentCheck:!!invoke,checkPayment,attemptFor,start,cancel,checkAgain,confirmChecked,dismiss,refresh};
}
