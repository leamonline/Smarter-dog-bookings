// Staff reply holds (#1694), as the senders use them.
// Rules and who may clear a hold: docs/staff-reply-holds.md. The database
// decides everything; this file only asks, and turns the answer into a response.
//
// A sender calls, in this order:
//   claimStaffReply  before changing anything or calling the provider
//   hold.permit()    immediately before the one provider call
//   hold.settle()    with what the provider said
//
// Permission also uses an AI draft, so a sender never changes one itself.
//
// If the database cannot answer, nothing is sent. While holds are switched off
// the claim says so, and every later step does nothing.

import { UNKNOWN_OUTCOME_TEXT } from "./sendOutcome.ts";

/** The one method of a supabase-js client this file needs. */
export interface HoldDb {
  rpc(fn: string, args: Record<string, unknown>): PromiseLike<{ data: unknown; error: { code?: string; message?: string } | null }>;
}

export interface ReplyClaim {
  channel: "whatsapp" | "sms";
  kind: "typed" | "draft";
  body: string;
  conversationId?: string | null;
  humanId?: string | null;
  /** The number the provider will be given. The database refuses one that is not theirs. */
  phone: string;
  /** From the verified sign-in, never the request. Missing for an automatic draft. */
  staffUserId?: string;
  draftId?: string;
  requestId?: unknown;
  freshnessToken?: unknown;
}

export interface Refusal {
  status: number;
  body: Record<string, unknown>;
}

/** The one query `alreadyInChat` makes. */
export interface ChatDb {
  from(table: string): {
    select(columns: string): {
      eq(column: string, value: string): { eq(column: string, value: string): { eq(column: string, value: string): { maybeSingle(): PromiseLike<{ data: unknown }> } } };
    };
  };
}

/**
 * When a hold ends as sent, the database writes the reply into the chat itself, with
 * what the receipts say so far. The sender still writes its own row, for when holds
 * are off or the result could not be saved. PostgreSQL then says the row exists
 * (23505), which is a success only if it is this message in this chat.
 */
export async function alreadyInChat(
  db: ChatDb,
  error: { code?: string } | null,
  conversationId: string,
  providerId: string | null,
): Promise<boolean> {
  if (error?.code !== "23505" || !providerId) return false;
  const { data } = await db.from("whatsapp_messages").select("id")
    .eq("direction", "outbound").eq("meta_message_id", providerId).eq("conversation_id", conversationId)
    .maybeSingle();
  return Boolean(data);
}

export interface ReplyHold {
  /** Our reference, for the provider to return on receipts. Null while holds are off. */
  reference: string | null;
  /** Null means go ahead. Anything else is the answer to give: nothing was sent. */
  permit(): Promise<Refusal | null>;
  settle(outcome: "accepted" | "refused" | "unknown", providerId?: string | null): Promise<Settled>;
}

export interface Settled {
  /** This attempt's hold has ended, so its request ID is finished with. */
  closed: boolean;
  /**
   * The answer to give in place of "refused" or "unknown". Receipts and staff can
   * know more than this sender does, so a refusal is only "not sent" when the
   * database agrees. Null: the provider's own answer stands.
   */
  instead: Refusal | null;
  /** A failure that came before anyone knew which text it was about. */
  early: { status: string; errorCode: string | null } | null;
}

export type ClaimResult =
  | { ok: true; hold: ReplyHold }
  /** Holds are on and the request names no thread to show one in. Make one and claim again. */
  | { ok: false; needsThread: true }
  | { ok: false; needsThread?: false; refusal: Refusal };

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

// Whole sentences: older website versions print `error` as it is.
function refuse(code: string, error: string, outcome: "not_sent" | "unknown" = "not_sent", status = 409): Refusal {
  return { status, body: { ok: false, outcome, code, error } };
}

export const HOLD_CHECK_FAILED = refuse(
  "reply_hold_check_failed",
  "We couldn't check whether an earlier reply to this customer is still unclear, so nothing was sent. Try again in a moment.",
  "not_sent",
  503,
);

/**
 * This request's attempt has ended, so its ID is finished with. Without this the
 * website keeps asking about the same attempt: a "not sent" can be about this press
 * only, and an earlier press with the same ID may have gone.
 */
const ended = (refusal: Refusal): Refusal => ({ ...refusal, body: { ...refusal.body, closed: true } });

/** What a repeated request ID is told. It never sends again. */
function alreadyHandled(answer: Record<string, unknown>): Refusal {
  if (answer.closed_as === "sent") {
    return { status: 200, body: { ok: true, code: "reply_already_handled", warnings: ["already_handled"] } };
  }
  if (answer.closed_as === "not_sent") {
    return ended(refuse("reply_already_handled", "This reply was stopped or refused earlier, so it was not sent. Send it again as a new message."));
  }
  const unclear = refuse(
    "reply_already_handled",
    "This reply has already been tried, and we couldn't confirm whether it was sent. Check the conversation before sending again.",
    "unknown",
  );
  // The owner may have accepted not knowing.
  return answer.open === false ? ended(unclear) : unclear;
}

const UNCLEAR = refuse("delivery_outcome_unknown", UNKNOWN_OUTCOME_TEXT, "unknown", 502);

/** What to say when the provider did not accept the reply. */
function insteadOf(outcome: "refused" | "unknown", answer: Record<string, unknown> | null): Refusal | null {
  if (!answer || answer.open !== false) return UNCLEAR;
  return outcome === "refused" && answer.closed_as === "not_sent" ? null : alreadyHandled(answer);
}

function refusalFor(answer: Record<string, unknown>): Refusal {
  switch (answer.state) {
    case "held":
      return refuse(
        "reply_held",
        "An earlier reply to this customer may or may not have been sent, so this one was not sent. Check that reply first, or phone them.",
      );
    case "changed":
      return refuse("conversation_changed", "This conversation has changed since you opened it, so nothing was sent. Reload it, then send your reply.");
    case "upgrade_required":
      return refuse("app_out_of_date", "This page is out of date, so nothing was sent. Refresh it, then send your reply.");
    case "handled":
      return alreadyHandled(answer);
    case "request_mismatch":
      return refuse("request_mismatch", "This reply doesn't match the one first sent with its ID, so nothing was sent. Send it again as a new message.");
    case "number_mismatch":
      return refuse("number_mismatch", "This number doesn't match the customer or conversation, so nothing was sent. Reload the page, then send it again.");
    case "not_found":
      return refuse("customer_not_found", "We couldn't find this customer or conversation, so nothing was sent. Reload the page.", "not_sent", 404);
    default:
      return HOLD_CHECK_FAILED;
  }
}

/** One call, with codes logged and never words or customer details. Null means no usable answer. */
async function ask(db: HoldDb, fn: string, args: Record<string, unknown>): Promise<{ data: unknown; code?: string }> {
  try {
    const { data, error } = await db.rpc(fn, args);
    if (!error) return { data };
    console.error(`staff reply hold: ${fn} failed (${error.code ?? "no code"})`);
    return { data: null, code: error.code };
  } catch {
    console.error(`staff reply hold: ${fn} failed (no answer)`);
    return { data: null };
  }
}

function openHold(db: HoldDb, attemptId: string): ReplyHold {
  // Repeating this is safe: the database records one answer per attempt.
  const report = async (outcome: string, providerId?: string | null): Promise<Record<string, unknown> | null> => {
    for (let tries = 0; tries < 2; tries++) {
      const { data } = await ask(db, "settle_staff_reply", {
        p_attempt_id: attemptId,
        p_outcome: outcome,
        ...(providerId ? { p_provider_id: providerId } : {}),
      });
      if (data) return data as Record<string, unknown>;
    }
    return null;
  };
  return {
    reference: attemptId,
    async settle(outcome, providerId) {
      const answer = await report(outcome, providerId);
      const early = answer?.early as { status: string; error_code: string | null } | undefined;
      return {
        closed: answer?.open === false,
        instead: outcome === "accepted" ? null : insteadOf(outcome, answer),
        early: early ? { status: early.status, errorCode: early.error_code } : null,
      };
    },
    async permit() {
      // Never repeated: a lost answer may have been a yes.
      const { data } = await ask(db, "take_staff_reply_permission", { p_attempt_id: attemptId });
      if (data === true) return null;
      if (data === false) {
        return ended(refuse("reply_stopped", "This reply was stopped before it went, or another reply got there first, so nothing was sent."));
      }
      // No usable answer, so the provider is never called. If permission had in
      // fact been given, "not attempted" is ignored, and this sender is the only
      // one who knows nothing went: say so, or the customer stays held.
      let answer = await report("not_attempted");
      if (answer?.state === "ignored") answer = await report("refused");
      return answer?.open === false ? ended(HOLD_CHECK_FAILED) : HOLD_CHECK_FAILED;
    },
  };
}

/** A send with nothing to hold: holds are off, or it is not a staff reply. */
export const HOLDS_OFF: ReplyHold = {
  reference: null,
  permit: () => Promise.resolve(null),
  settle: () => Promise.resolve({ closed: true, instead: null, early: null }),
};

export async function claimStaffReply(db: HoldDb, claim: ReplyClaim): Promise<ClaimResult> {
  const requestId = claim.requestId ?? null;
  const token = claim.freshnessToken ?? null;
  if ((requestId !== null && !(typeof requestId === "string" && UUID.test(requestId))) ||
      (token !== null && typeof token !== "string")) {
    return { ok: false, refusal: refuse("bad_request_id", "This reply wasn't sent correctly, so nothing went. Refresh the page and try again.", "not_sent", 400) };
  }
  const { data, code } = await ask(db, "claim_staff_reply", {
    p_channel: claim.channel,
    p_kind: claim.kind,
    p_body: claim.body,
    p_request_id: requestId,
    p_token: token,
    p_human_id: claim.humanId ?? null,
    p_conversation_id: claim.conversationId ?? null,
    p_staff_user_id: claim.staffUserId ?? null,
    p_draft_id: claim.draftId ?? null,
    p_phone: claim.phone,
  });
  const answer = (data ?? {}) as Record<string, unknown>;
  const namesNobody = !data && code === "22023" && !claim.humanId && !claim.conversationId;
  if (namesNobody || answer.state === "thread_required") return { ok: false, needsThread: true };
  if (answer.state === "disabled") return { ok: true, hold: HOLDS_OFF };
  if (answer.state === "claimed" && typeof answer.attempt_id === "string") {
    return { ok: true, hold: openHold(db, answer.attempt_id) };
  }
  return { ok: false, refusal: refusalFor(answer) };
}

/**
 * Pass a receipt to the hold records. Only call this with a receipt whose
 * signature has been checked. False means it could not be saved.
 */
export async function recordReplyReceipt(
  db: HoldDb,
  receipt: { channel: "whatsapp" | "sms"; providerId: string; status: string; reference?: string | null; errorCode?: string | null },
): Promise<boolean> {
  const { data } = await ask(db, "record_staff_reply_receipt", {
    p_channel: receipt.channel,
    p_provider_id: receipt.providerId,
    p_status: receipt.status,
    p_reference: receipt.reference ?? null,
    ...(receipt.errorCode ? { p_error_code: receipt.errorCode } : {}),
  });
  return typeof data === "string";
}
