/**
 * How the website sends a staff reply, and reads the holds on one (#1694).
 *
 * Every typed reply and approved draft carries two things:
 *   - a request ID, one per reply, so the same reply is never sent twice;
 *   - a freshness token for the messages on screen, so a reply is refused if the
 *     customer has written since.
 * The database decides; this module asks and turns the answer into words.
 * Protocol: docs/staff-reply-holds.md.
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import { ALREADY_HANDLED, sentNotice, type StaffReplyHold, type StaffReplyHoldEvent } from "../engine/staffReplyHold";
import { logger } from "../lib/logger";
import {
  describeFunctionError,
  invokeWithSessionRetry,
  readFunctionErrorBody,
  type FunctionErrorLike,
} from "./hooks/inbox/helpers";
import { getStaffReplyToken, listStaffReplyHolds, sendStaffAppReply } from "./rpc";

// ── Request IDs ──────────────────────────────────────────────
// Kept until the server says what happened to this reply, however long that takes,
// so pressing Send again on the same words asks about the first instead of sending
// a second. A "not sent" alone is not enough: it can be about the latest press only.
// If the first did go, staff are told once, and the same words written again are
// then a new message. Lost when the page is reloaded; the database's hold is not.
// Kept in memory only: the key holds the customer's number and the words.
const unsettled = new Map<string, string>();

function requestIdFor(key: string): string {
  const id = unsettled.get(key) ?? crypto.randomUUID();
  unsettled.set(key, id);
  return id;
}

/** An old answer can come after a newer reply with the same words took the key. */
function finishedWith(key: string, id: string): void {
  if (unsettled.get(key) === id) unsettled.delete(key);
}

// ── Answers ──────────────────────────────────────────────────
export const NO_ANSWER =
  "We didn’t get an answer, so this reply may or may not have been sent. Check the conversation before you send it again.";

/** Codes where the thread on screen is out of date and is reloaded for staff. */
const RELOAD_CODES = new Set(["conversation_changed", "app_out_of_date"]);

// The inbox reloads by itself, so these replace the server's "reload it".
const OWN_WORDS: Record<string, string> = {
  conversation_changed:
    "This conversation changed while you were writing, so nothing was sent. It has been reloaded: check what’s new, then press Send again.",
  app_out_of_date:
    "We couldn’t check this conversation was up to date, so nothing was sent. It has been reloaded, so press Send again. If that doesn’t work, refresh the page.",
};

export interface ReplyFailure {
  ok: false;
  reason: string;
  outcome?: "not_sent" | "unknown";
  code?: string;
}

/** The thread must be reloaded: it changed, or the reply may now be part of it. */
export function replyNeedsReload(result: { ok?: boolean; outcome?: string; code?: string }): boolean {
  return Boolean(result.ok) || result.outcome === "unknown" || RELOAD_CODES.has(result.code ?? "");
}

// ── Freshness ────────────────────────────────────────────────
const TOKEN_TIMEOUT_MS = 3_000;

/**
 * Null when it cannot be had. A slow answer must never keep staff from reading
 * the thread. An in-app reply is then refused here. A WhatsApp or text reply goes
 * without the newer-message check, which the server allows while holds are off
 * and for the first seven days after.
 */
export async function fetchReplyToken(
  client: unknown,
  target: { humanId?: string | null; conversationId?: string | null },
): Promise<string | null> {
  if (!target.humanId && !target.conversationId) return null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const answer = await Promise.race([
      getStaffReplyToken(client as SupabaseClient, target),
      new Promise<null>((resolve) => { timer = setTimeout(() => resolve(null), TOKEN_TIMEOUT_MS); }),
    ]);
    return typeof answer?.data === "string" ? answer.data : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

// ── WhatsApp and SMS ─────────────────────────────────────────
/** Send through an edge function with this reply's own ID and the screen's token. */
export async function sendReplyThroughFunction<T extends { error?: string; code?: string; warnings?: string[] }>(
  client: Parameters<typeof invokeWithSessionRetry>[0],
  fn: string,
  body: Record<string, unknown>,
  { freshnessToken, fallback, sameReply = body }: {
    freshnessToken?: string | null;
    fallback: string;
    /** Who it is for and the words, when one reply can be sent from two places. */
    sameReply?: unknown;
  },
): Promise<{ ok: true; code?: string; notice?: string; data: T | null } | (ReplyFailure & { data?: T | null })> {
  const key = JSON.stringify([fn, sameReply]);
  const requestId = requestIdFor(key);
  const { data, error } = await invokeWithSessionRetry<T>(client, fn, {
    body: {
      ...body,
      request_id: requestId,
      ...(freshnessToken ? { freshness_token: freshnessToken } : {}),
    },
  });
  if (!error && !data?.error) {
    finishedWith(key, requestId);
    const notice = sentNotice(data?.warnings);
    return { ok: true, ...(data?.code ? { code: data.code } : {}), ...(notice ? { notice } : {}), data };
  }
  if (!error) return { ok: false, reason: data?.error ?? fallback, data };

  const failed = error as FunctionErrorLike;
  const answer = await readFunctionErrorBody(failed);
  const code = typeof answer?.code === "string" ? answer.code : undefined;
  // No response at all, or a server error that says nothing about the message:
  // either way it may have gone.
  const status = failed.context?.status;
  const serverError = status !== undefined && status >= 500;
  const lost = !answer && (serverError || (status === undefined && !failed.context?.json));
  const outcome = answer?.outcome ?? (lost || serverError ? "unknown" : undefined);
  // `closed` is the server saying this ID is finished with. A mismatched ID can
  // never be answered, so keeping it would refuse these words for good.
  if (answer?.closed === true || code === "request_mismatch") finishedWith(key, requestId);
  return {
    ok: false,
    reason: OWN_WORDS[code ?? ""]
      ?? (lost ? NO_ANSWER : describeFunctionError(failed, answer, fallback)),
    ...(outcome === "unknown" || outcome === "not_sent" ? { outcome } : {}),
    ...(code ? { code } : {}),
    data,
  };
}

// ── In the app ───────────────────────────────────────────────
// The database stores an in-app reply itself, so its answers come straight here.
const APP_ANSWERS: Record<string, { code: string; reason: string }> = {
  held: {
    code: "reply_held",
    reason: "An earlier reply to this customer may or may not have been sent, so this one was not sent. Check that reply first, or phone them.",
  },
  changed: { code: "conversation_changed", reason: OWN_WORDS.conversation_changed },
  upgrade_required: { code: "app_out_of_date", reason: OWN_WORDS.app_out_of_date },
  request_mismatch: {
    code: "request_mismatch",
    reason: "This reply doesn’t match the one first sent, so nothing was sent. Press Send again.",
  },
  not_found: { code: "customer_not_found", reason: "We couldn’t find this customer, so nothing was sent. Refresh the page." },
};

interface RpcFailure { message: string; code?: string }

/** PostgREST and PostgreSQL errors carry a code. A call that got no answer has none. */
function wasLost(error: RpcFailure): boolean {
  return !error.code && !/^[a-z_]+$/.test(error.message);
}

export async function sendReplyInApp(
  client: unknown,
  { humanId, text, freshnessToken, describeError }: {
    humanId: string;
    text: string;
    freshnessToken?: string | null;
    describeError: (message: string) => string;
  },
): Promise<{ ok: true; code?: string } | ReplyFailure> {
  // The older command takes no request ID, so a lost answer could store it twice.
  if (!freshnessToken) return { ok: false, outcome: "not_sent", ...APP_ANSWERS.upgrade_required };
  const db = client as SupabaseClient;
  const key = JSON.stringify(["app", humanId, text]);
  const requestId = requestIdFor(key);
  const failure = (error: RpcFailure): ReplyFailure => {
    if (wasLost(error)) return { ok: false, outcome: "unknown", reason: NO_ANSWER };
    return { ok: false, reason: describeError(error.message) };
  };
  try {
    const { data, error } = await sendStaffAppReply(db, {
      requestId, token: freshnessToken, humanId, body: text,
    });
    if (error) return failure(error);
    const answer = (data ?? {}) as { state?: string; closed_as?: string | null };
    if (["stored", "handled", "request_mismatch"].includes(answer.state ?? "")) finishedWith(key, requestId);
    if (answer.state === "stored") return { ok: true };
    if (answer.state === "handled" && answer.closed_as === "sent") return { ok: true, code: ALREADY_HANDLED };
    if (answer.state === "handled" && answer.closed_as !== "not_sent") {
      return { ok: false, outcome: "unknown", code: ALREADY_HANDLED, reason: NO_ANSWER };
    }
    if (answer.state === "handled") {
      return { ok: false, outcome: "not_sent", code: ALREADY_HANDLED, reason: "This reply was stopped earlier, so it was not sent. Press Send again to send it." };
    }
    const known = APP_ANSWERS[answer.state ?? ""];
    return known ? { ok: false, outcome: "not_sent", ...known } : { ok: false, reason: "Send failed" };
  } catch (err) {
    return failure({ message: err instanceof Error ? err.message : String(err) });
  }
}

// ── Reading holds ────────────────────────────────────────────
interface HoldRow {
  attempt_id: string;
  request_id: string;
  channel: StaffReplyHold["channel"];
  kind: StaffReplyHold["kind"];
  human_id: string | null;
  conversation_id: string | null;
  customer_name?: string | null;
  body: string | null;
  staff_name: string | null;
  created_at: string;
  sender: string;
  provider: string;
  delivery: string;
  can_stop: boolean;
  can_confirm: boolean;
  owner_exit_from: string | null;
  history: Partial<StaffReplyHoldEvent>[] | null;
}

export function toStaffReplyHold(row: HoldRow): StaffReplyHold {
  return {
    attemptId: row.attempt_id,
    requestId: row.request_id,
    channel: row.channel,
    kind: row.kind,
    humanId: row.human_id,
    conversationId: row.conversation_id,
    customerName: row.customer_name ?? null,
    body: row.body,
    staffName: row.staff_name,
    createdAt: row.created_at,
    sender: row.sender,
    provider: row.provider,
    delivery: row.delivery,
    canStop: row.can_stop,
    canConfirm: row.can_confirm,
    ownerExitFrom: row.owner_exit_from,
    history: (row.history ?? []).map((event) => ({
      at: event.at ?? "",
      kind: event.kind ?? "",
      by: event.by ?? null,
      note: event.note ?? null,
      facts: event.facts ?? {},
    })),
  };
}

/** PostgREST's "no such function": this website is ahead of the database. */
const NO_SUCH_FUNCTION = "PGRST202";

/** Null means the holds could not be read, which is not the same as none. */
export async function fetchStaffReplyHolds(
  client: unknown,
  target: { humanId?: string | null; conversationId?: string | null },
): Promise<StaffReplyHold[] | null> {
  try {
    const { data, error } = await listStaffReplyHolds(client as SupabaseClient, target);
    if (!error) return Array.isArray(data) ? (data as unknown as HoldRow[]).map(toStaffReplyHold) : [];
    if (error.code === NO_SUCH_FUNCTION) return [];
    logger.warn("staff reply holds could not be read", {
      tags: { module: "staffReplies", op: "list" },
      extra: { code: error.code },
    });
  } catch (err) {
    logger.warn("staff reply holds could not be read", {
      tags: { module: "staffReplies", op: "list" },
      extra: { message: err instanceof Error ? err.message : String(err) },
    });
  }
  return null;
}
