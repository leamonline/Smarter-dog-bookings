// useSignupDecline: the decline half of the signup review. The order matters:
// check they are still waiting, decline, confirm it landed, and only then send
// the text staff chose to send. Nothing is sent from any other path.
import { useRef, useState } from "react";
import { supabase } from "../../client";
import {
  getSignupReview,
  isSignupDeclined,
  restoreDeclinedSignup,
  type SignupReview,
} from "../../repositories/signupApprovalRepo";
import { sendSmsTemplate } from "../useStaffMessaging";
import { SESSION_EXPIRED_MESSAGE } from "../inbox/helpers";
import {
  DECLINE_TEMPLATE_NAME,
  declineTextBlock,
  declineTextOutcome,
  defaultDeclineText,
  type DeclineTextOutcome,
} from "../../../engine/signupDecline";

export type DeclineSignup = (
  humanId: string,
  reason?: string | null,
) => Promise<{ ok: true } | { ok: false; error: string }>;

async function sendDeclineText(review: SignupReview, text: string): Promise<DeclineTextOutcome> {
  try {
    const { data, error } = await sendSmsTemplate({
      to: review.phone ?? "", text, templateName: DECLINE_TEMPLATE_NAME, humanId: review.id,
    });
    const context = (error as { context?: { status?: number; json?: () => Promise<unknown> } } | null)?.context;
    if (context?.status === 401) return { status: "not_sent", detail: SESSION_EXPIRED_MESSAGE };
    const reply = error ? await context?.json?.().catch(() => null) : data;
    return declineTextOutcome(context?.status, reply as Parameters<typeof declineTextOutcome>[1]);
  } catch {
    return { status: "unknown" };
  }
}

export function useSignupDecline(review: SignupReview | null, onDecline?: DeclineSignup) {
  const [step, setStep] = useState<"review" | "confirm" | "declined">("review");
  const [busy, setBusy] = useState<"decline" | "send" | "undo" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  // null until staff change it, so the suggestion follows the loaded details.
  const [draft, setDraft] = useState<string | null>(null);
  const [textOutcome, setTextOutcome] = useState<DeclineTextOutcome | null>(null);
  const lock = useRef(false);

  const suggested = review ? defaultDeclineText(review) : "";
  const message = draft ?? suggested;
  const blocked = review ? declineTextBlock(review) : null;
  const canSend = !blocked && message.trim() !== "";

  const run = async <T,>(kind: "decline" | "send" | "undo", work: () => Promise<T>): Promise<T | undefined> => {
    if (lock.current) return undefined;
    lock.current = true; setBusy(kind); setError(null);
    try {
      return await work();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      return undefined;
    } finally { lock.current = false; setBusy(null); }
  };

  const confirm = (andSend: boolean) => run("decline", async () => {
    if (!review || !onDecline || !supabase) throw new Error("Reconnect before declining.");
    if (andSend && !canSend) return;
    // Throws if someone else has approved or declined them in the meantime.
    await getSignupReview(supabase, review.id);
    const result = await onDecline(review.id, reason.trim() || null);
    if (!result.ok) throw new Error("Couldn't confirm the decline, so no text was sent. Close this and refresh the list before trying again.");
    const landed = await isSignupDeclined(supabase, review.id).catch(() => {
      throw new Error("Couldn't confirm the decline, so no text was sent. Close this and refresh the list to see where they stand.");
    });
    if (!landed) throw new Error("This signup was changed by someone else, so it wasn't declined and no text was sent. Close this and refresh the list.");
    if (andSend) setTextOutcome(await sendDeclineText(review, message.trim()));
    setStep("declined");
  });

  /** Only offered after a clear "not sent", never after an unclear answer. */
  const retryText = () => run("send", async () => {
    if (!review || textOutcome?.status !== "not_sent") return;
    setTextOutcome(await sendDeclineText(review, message.trim()));
  });

  const undo = async (): Promise<boolean> => (await run("undo", async () => {
    if (!review || !supabase) throw new Error("Reconnect before undoing this.");
    await restoreDeclinedSignup(supabase, review.id);
    setStep("review"); setTextOutcome(null); setReason(""); setDraft(null);
    return true;
  })) ?? false;

  return {
    step, busy, error, name: review?.name ?? "", phone: review?.phone ?? "",
    reason, setReason, message, setMessage: setDraft, blocked, canSend, textOutcome,
    edited: reason.trim() !== "" || (draft !== null && draft !== suggested),
    start: () => { setError(null); setStep("confirm"); },
    back: () => { setError(null); setStep("review"); },
    confirm, retryText, undo,
  };
}

export type SignupDecline = ReturnType<typeof useSignupDecline>;
