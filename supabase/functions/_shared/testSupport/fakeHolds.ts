// An in-memory stand-in for the staff reply hold commands, for sender and
// receipt tests. It keeps the rows, so a test asserts what was recorded. The real
// rules are tested in PostgreSQL (supabase/tests/302_staff_reply_holds.test.sql);
// this copies only what a sender can observe. Nothing deployed imports it.

import { phoneMatchKey } from "../optOut.ts";

export interface FakeAttempt {
  id: string;
  requestId: string | null;
  channel: string;
  kind: string;
  body: string | null;
  conversationId: string | null;
  humanId: string | null;
  staffUserId: string | null;
  draftId: string | null;
  sender: "claimed" | "permitted" | "finished" | "stopped";
  closedAs: "sent" | "not_sent" | "risk_accepted" | "customer_deleted" | null;
  providerId: string | null;
  permitted?: boolean;
}

export interface HoldOptions {
  /** Off by default, as in production until the owner switches holds on. */
  on?: boolean;
  /** "error": the command fails and does nothing. "lost": it works, but its answer never arrives. */
  faults?: Record<string, "error" | "lost">;
  /** Staff press Stop after the claim, before permission. */
  stoppedByStaff?: boolean;
  /** What the claim answers, for states that depend on data this store does not hold. */
  claimState?: string;
  attempts?: FakeAttempt[];
  /** A receipt that came before the answer says it was not delivered. */
  failedReceiptFirst?: boolean;
  /** A receipt says the reply went, so the database will not believe a refusal. */
  receiptSaysSent?: boolean;
  /** The hold ends this way while the sender is still waiting for the provider. */
  endedMeanwhile?: "sent" | "risk_accepted" | "customer_deleted";
  /** A text failure, with its code, that came before the text was known. */
  earlyFailure?: string;
  /** The thread was deleted while the text was going, so there is no chat to write it in. */
  threadDeleted?: boolean;
  /** An earlier approval of the same draft turns out to have gone: permission is refused and the draft stays used. */
  draftAlreadyWent?: boolean;
  /** Runs when a receipt is saved, to model a sender finishing at that moment. */
  onReceipt?: () => void;
  /** Runs when a reply ends as not sent, after its draft has been returned. */
  onNotSent?: (draft: Row | undefined) => void;
}

type Row = Record<string, unknown>;

/** The rows the database itself changes when a hold ends, as supabase-js sees them. */
export interface HoldTables {
  messages?: Row[];
  drafts?: Row[];
  humans?: Row[];
  conversations?: Row[];
}

const PREFIX = "/rest/v1/rpc/";

export function fakeHolds(options: HoldOptions = {}, tables: HoldTables = {}) {
  const attempts = options.attempts ?? [];
  const receipts: Record<string, unknown>[] = [];
  const calls: string[] = [];
  const result = (a: FakeAttempt) => ({ attempt_id: a.id, open: a.closedAs === null, closed_as: a.closedAs });

  const end = (a: FakeAttempt, as: "sent" | "not_sent") => {
    a.closedAs = as;
    if (as === "sent") {
      if (!options.threadDeleted && !tables.messages?.some((m) => m.meta_message_id === a.providerId)) {
        tables.messages?.push({
          conversation_id: a.conversationId, direction: "outbound", meta_message_id: a.providerId, content: a.body,
          channel: a.channel, status: options.failedReceiptFirst ? "failed" : "sent",
        });
      }
      return;
    }
    const draft = tables.drafts?.find((d) => d.id === a.draftId);
    // A receipt for the earlier approval has put it back to used.
    if (draft && options.draftAlreadyWent) draft.state = "approved";
    else if (draft && a.permitted) Object.assign(draft, { state: "pending", edited_text: null, decided_by: null, decided_at: null });
    options.onNotSent?.(draft);
  };

  const same = (x: unknown, y: unknown) => phoneMatchKey(String(x ?? "")) === phoneMatchKey(String(y ?? ""));
  /** What the claim checks when a test gives the tables: the thread, its channel and the number. */
  const wrongTarget = (a: Record<string, unknown>): string | null => {
    const thread = tables.conversations?.find((c) => c.id === a.p_conversation_id);
    if (tables.conversations && a.p_conversation_id && thread?.channel !== a.p_channel) return "not_found";
    const owner = a.p_conversation_id ? thread : tables.humans?.find((h) => h.id === a.p_human_id);
    return owner && !same(owner.phone_e164 ?? owner.phone, a.p_phone) ? "number_mismatch" : null;
  };

  const commands: Record<string, (args: Record<string, unknown>) => unknown> = {
    claim_staff_reply(a) {
      if (!options.on) return { state: "disabled" };
      if (!a.p_human_id && !a.p_conversation_id) throw { code: "22023", message: "customer_required" };
      if (options.claimState) return { state: options.claimState };
      const used = attempts.find((x) => x.requestId !== null && x.requestId === a.p_request_id);
      if (used) return { state: "handled", ...result(used) };
      const open = attempts.find((x) =>
        x.closedAs === null &&
        ((x.conversationId !== null && x.conversationId === a.p_conversation_id) ||
          (x.humanId !== null && x.humanId === a.p_human_id))
      );
      const wrong = wrongTarget(a);
      if (wrong) return { state: wrong };
      if (open) return { state: "held", ...result(open) };
      if (a.p_channel !== "app" && !a.p_conversation_id) return { state: "thread_required" };
      const text = (v: unknown) => (typeof v === "string" ? v : null);
      const made: FakeAttempt = {
        id: `00000000-0000-4000-8000-${String(attempts.length + 1).padStart(12, "0")}`,
        requestId: text(a.p_request_id),
        channel: String(a.p_channel),
        kind: String(a.p_kind),
        body: text(a.p_body),
        conversationId: text(a.p_conversation_id),
        humanId: text(a.p_human_id),
        staffUserId: text(a.p_staff_user_id),
        draftId: text(a.p_draft_id),
        sender: "claimed",
        closedAs: null,
        providerId: null,
      };
      attempts.push(made);
      return { state: "claimed", attempt_id: made.id };
    },
    take_staff_reply_permission(a) {
      const it = attempts.find((x) => x.id === a.p_attempt_id);
      if (it && (options.stoppedByStaff || options.draftAlreadyWent)) {
        it.sender = "stopped";
        end(it, "not_sent");
      }
      if (it?.sender !== "claimed") return false;
      const draft = tables.drafts?.find((d) => d.id === it.draftId);
      if (draft && draft.state !== "pending") {
        it.sender = "stopped";
        it.closedAs = "not_sent";
        return false;
      }
      if (draft) {
        const edited = draft.proposed_text !== it.body;
        Object.assign(draft, { state: edited ? "sent_after_edit" : "approved", edited_text: edited ? it.body : null, decided_by: it.staffUserId });
      }
      it.sender = "permitted";
      it.permitted = true;
      if (options.endedMeanwhile) it.closedAs = options.endedMeanwhile;
      return true;
    },
    settle_staff_reply(a) {
      const it = attempts.find((x) => x.id === a.p_attempt_id);
      if (!it) return { state: "not_found" };
      const giveUp = a.p_outcome === "not_attempted";
      if (it.sender !== (giveUp ? "claimed" : "permitted")) return { state: "ignored", ...result(it) };
      it.sender = giveUp ? "stopped" : "finished";
      if (it.closedAs !== null) return { state: "recorded", ...result(it) };
      if (giveUp || (a.p_outcome === "refused" && !options.receiptSaysSent)) end(it, "not_sent");
      if (a.p_outcome === "accepted") {
        it.providerId = String(a.p_provider_id);
        end(it, "sent");
      }
      const early = a.p_outcome === "accepted" && options.earlyFailure;
      return { state: "recorded", ...result(it), ...(early ? { early: { status: "failed", error_code: early } } : {}) };
    },
    record_staff_reply_receipt(a) {
      receipts.push({ channel: a.p_channel, providerId: a.p_provider_id, status: a.p_status, reference: a.p_reference, ...(a.p_error_code ? { errorCode: a.p_error_code } : {}) });
      options.onReceipt?.();
      return "ignored";
    },
  };

  const run = (fn: string, args: Record<string, unknown>): { data: unknown; error: { code?: string; message?: string } | null } => {
    calls.push(fn);
    const fault = options.faults?.[fn];
    const failed = { data: null, error: { message: "connection dropped" } };
    if (fault === "error") return failed;
    try {
      const data = commands[fn](args);
      return fault === "lost" ? failed : { data, error: null };
    } catch (error) {
      return { data: null, error: error as { code: string; message: string } };
    }
  };

  return {
    attempts,
    receipts,
    calls,
    /** The supabase-js client method. */
    rpc: (fn: string, args: Record<string, unknown>) => Promise.resolve(run(fn, args)),
    /** For tests that replace fetch: the HTTP answer, or null when the request is something else. */
    http(pathname: string, body: unknown): Response | null {
      const fn = pathname.startsWith(PREFIX) ? pathname.slice(PREFIX.length) : "";
      if (!Object.hasOwn(commands, fn)) return null;
      const { data, error } = run(fn, body as Record<string, unknown>);
      return error ? Response.json(error, { status: error.code ? 400 : 503 }) : Response.json(data);
    },
  };
}
