// An in-memory stand-in for the staff reply hold commands, for sender and
// receipt tests. It keeps the rows, so a test asserts what was recorded. The real
// rules are tested in PostgreSQL (supabase/tests/302_staff_reply_holds.test.sql);
// this copies only what a sender can observe. Nothing deployed imports it.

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
  closedAs: "sent" | "not_sent" | null;
  providerId: string | null;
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
      if (!tables.messages?.some((m) => m.meta_message_id === a.providerId)) {
        tables.messages?.push({
          conversation_id: a.conversationId, direction: "outbound", meta_message_id: a.providerId, content: a.body,
          channel: a.channel, status: options.failedReceiptFirst ? "failed" : "sent",
        });
      }
      return;
    }
    if (options.draftAlreadyWent) return;
    const draft = tables.drafts?.find((d) => d.id === a.draftId && d.state !== "pending");
    if (draft) Object.assign(draft, { state: "pending", edited_text: null, decided_by: null, decided_at: null });
    options.onNotSent?.(draft);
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
      it.sender = "permitted";
      return true;
    },
    settle_staff_reply(a) {
      const it = attempts.find((x) => x.id === a.p_attempt_id);
      if (!it) return { state: "not_found" };
      const taken = a.p_outcome === "draft_taken";
      const giveUp = taken || a.p_outcome === "not_attempted";
      if (it.sender !== (giveUp ? "claimed" : "permitted")) return { state: "ignored", ...result(it) };
      if (taken) it.draftId = null;
      it.sender = giveUp ? "stopped" : "finished";
      if (giveUp || (a.p_outcome === "refused" && !options.receiptSaysSent)) end(it, "not_sent");
      if (a.p_outcome === "accepted") {
        it.providerId = String(a.p_provider_id);
        end(it, "sent");
      }
      return { state: "recorded", ...result(it) };
    },
    record_staff_reply_receipt(a) {
      receipts.push({ channel: a.p_channel, providerId: a.p_provider_id, status: a.p_status, reference: a.p_reference });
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
