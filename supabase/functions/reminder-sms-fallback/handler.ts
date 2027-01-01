// ============================================================
// reminder-sms-fallback
//
// Hourly safety net for customer WhatsApp notices: the day-before reminder,
// the booking confirmation, and cancellation notices that were logged as
// WhatsApp and were not accepted.
//
// notify-booking-reminder and notify-booking-confirmed send Meta WhatsApp
// templates and log them to notification_log (trigger_type='reminder' /
// 'confirmed', channel='whatsapp') with the meta_message_id in
// provider_message_id. Meta status webhooks then move the matching
// whatsapp_messages row to delivered / read (or failed).
//
// Only a DEFINITE failure is texted (#1660): Meta or whatsapp-send said no. A
// send that was accepted but never confirmed, lost its answer, or was cut off
// part-way may have arrived, and no amount of waiting proves otherwise, so it
// is left for staff. Accepted sends with no receipt after six hours become a
// staff to-do; the others already show as failed on the booking.
//
// Cancellations are not texted twice. When CANCELLATION_WHATSAPP_ENABLED is
// on and the salon cancelled, notify-booking-cancelled sends
// booking_cancelled_v1 and, if Meta rejects it, sends SMS or email itself
// and moves that same row onto the channel that was used. A customer
// cancellation is logged as sms or email from the start. A cancellation
// Meta accepted (status 'sent') is not chased here. A 'failed' WhatsApp
// cancellation needs a verified event and a definitive failure. Legacy
// and interrupted sends stay with staff. A row already logged as sms or
// email is not in this query.
//
// This job runs hourly. One SMS per WhatsApp message, idempotent: a
// <trigger>_sms_fallback row (partial-unique on booking, trigger and customer)
// is claimed before sending, and eligibility.ts checks everything again after
// the claim. If any of those checks cannot be read, nothing is sent.
//
// Cron-only: authenticates with Bearer WEBHOOK_SECRET, exactly like
// notify-booking-reminder's cron path.
// ============================================================

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { isAuthorizedWebhook } from "../_shared/webhook-auth.ts";
import { createLogger, isRequestId, resolveRequestId } from "../_shared/log.ts";
import { fetchWithTimeout } from "../_shared/http.ts";
import { failedSendMayHaveGone, unknownOutcomeLogMessage } from "../_shared/sendOutcome.ts";
import { raiseFollowUpTodo } from "../_shared/staffFollowUp.ts";
import { DELIVERY_UNCONFIRMED_PREFIX } from "../_shared/twilioDelivery.ts";
import {
  checkStillDue,
  classifyNotice,
  NOTICE_COLUMNS,
  type NoticeRow,
  noticeStillRelevant,
  readCurrentVisit,
  readReceipts,
} from "./eligibility.ts";

export { noticeStillRelevant };

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const WEBHOOK_SECRET = Deno.env.get("WEBHOOK_SECRET");
const SEND_INTERNAL_SECRET = Deno.env.get("SEND_INTERNAL_SECRET") ?? "";

const HOUR_MS = 60 * 60 * 1000;
/** How long an accepted WhatsApp may go without a receipt before staff are told. */
const UNCONFIRMED_AFTER_MS = 6 * HOUR_MS;
const NO_RECEIPT_NOTE =
  `${DELIVERY_UNCONFIRMED_PREFIX} WhatsApp accepted this but has not said whether it arrived. No text was sent; staff have a to-do.`;

/** What each notice is called in a staff to-do. */
const NOTICE_NAME: Readonly<Record<string, string>> = {
  reminder: "reminder",
  confirmed: "booking confirmation",
  cancelled: "cancellation notice",
};

// The WhatsApp notices this job chases, and the sms-send template name each
// one's SMS is logged under. Adding a trigger here also needs its
// '<trigger>_sms_fallback' value in the notification_log trigger_type CHECK
// (latest list: migration 20261014100000).
export const CHASED_TRIGGERS: Readonly<Record<string, string>> = {
  reminder: "appointment_reminder",
  confirmed: "booking_confirmed",
  cancelled: "booking_cancelled",
};

/**
 * Which rows were one WhatsApp message, and so share one SMS. A multi-dog
 * reminder or confirmation logs one row per booking with the same message id
 * (or, if it never got one, the same wording). Two separate visits on one day
 * were two messages and are judged separately. A cancellation notice is
 * written per booking and names that one dog, so each booking keeps its own. A
 * booking cancelled, restored and cancelled again has two separate notices: the
 * first is out of date and must not hold up the second.
 */
export function smsGroupKey(row: {
  human_id: string | null;
  trigger_type: string;
  booking_id: string | null;
  cancellation_event_id?: string | null;
  booking_date?: string | null;
  provider_message_id?: string | null;
  message_text?: string | null;
}): string {
  return row.trigger_type === "cancelled"
    ? `${row.human_id}|${row.trigger_type}|${row.booking_id}|${row.cancellation_event_id ?? ""}`
    : `${row.human_id}|${row.trigger_type}|${row.booking_date ?? ""}|${row.provider_message_id ?? row.message_text ?? ""}`;
}

/**
 * Tell staff, once, about an accepted WhatsApp that has gone six hours with no
 * receipt. The note on the log row is the once: only the run that writes it
 * raises the to-do, so competing workers and a deleted to-do cannot repeat it.
 * The row stays 'sent', which keeps its slot held against a re-send. If the
 * to-do cannot be saved the note comes off again and the next run retries.
 */
// deno-lint-ignore no-explicit-any
async function tellStaffUnconfirmed(supabase: any, rows: NoticeRow[]): Promise<boolean> {
  const visit = await readCurrentVisit(supabase, rows);
  if (!visit) return false;
  // They answered the message, or staff spoke to them, so it is no longer in doubt.
  if (visit.every((b) => b.reminder_confirmed_at && Date.parse(b.reminder_confirmed_at) >= Date.parse(rows[0].created_at))) {
    return false;
  }
  const { data: noted, error } = await supabase
    .from("notification_log")
    .update({ error_message: NO_RECEIPT_NOTE })
    .in("id", rows.map((r) => r.id))
    .eq("status", "sent")
    .is("error_message", null)
    .select("id");
  if (error) throw error;
  const ids = ((noted ?? []) as { id: string }[]).map((r) => r.id);
  if (ids.length === 0) return false;
  const outcome = await raiseFollowUpTodo(supabase, rows[0].human_id, "whatsapp_unconfirmed", {
    reply: "none",
    detail: `${NOTICE_NAME[rows[0].trigger_type] ?? "message"} for ${visit[0].booking_date}`,
    ref: rows[0].id,
  });
  if (outcome === "created") return true;
  const { error: undoErr } = await supabase
    .from("notification_log")
    .update({ error_message: null })
    .in("id", ids)
    .eq("error_message", NO_RECEIPT_NOTE);
  if (undoErr) throw undoErr;
  return false;
}

// POST to another edge function with the trusted server-to-server creds
// that sms-send accepts (service-role JWT + x-internal-secret).
async function invokeInternal(
  fn: string,
  payload: unknown,
  requestId?: string,
): Promise<{ ok: boolean; status: number; body: Record<string, unknown> }> {
  let res: Response;
  try {
    res = await fetchWithTimeout(`${SUPABASE_URL}/functions/v1/${fn}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-internal-secret": SEND_INTERNAL_SECRET,
        Authorization: `Bearer ${SERVICE_ROLE_KEY}`,
        // AE-06: sent only if it is a UUID, so sms-send's lines join this run's.
        ...(isRequestId(requestId) ? { "x-request-id": requestId.trim().toLowerCase() } : {}),
      },
      body: JSON.stringify(payload),
    });
  } catch {
    // No answer at all: the text may or may not have been sent. Status 0 is read
    // as "may have gone" by sendCallMayHaveGone(), never as a clean failure.
    return { ok: false, status: 0, body: {} };
  }
  let body: Record<string, unknown> = {};
  try {
    body = await res.json();
  } catch {
    /* non-JSON */
  }
  return { ok: res.ok, status: res.status, body };
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

export async function handleSmsFallback(req: Request): Promise<Response> {
  // AE-06: structured, allowlisted logging for this run.
  const log = createLogger("reminder-sms-fallback", resolveRequestId(req.headers.get("x-request-id")));
  if (req.method !== "POST") {
    return new Response("method not allowed", { status: 405 });
  }
  if (
    !WEBHOOK_SECRET ||
    !isAuthorizedWebhook(req.headers.get("Authorization"), WEBHOOK_SECRET)
  ) {
    return new Response("Unauthorized", { status: 401 });
  }

  const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

  try {
    // 1. WhatsApp notices logged more than an hour ago (Meta has had time to
    //    answer) but within the last 26h (don't chase yesterday's forever).
    const { data: rows, error } = await supabase
      .from("notification_log")
      .select(NOTICE_COLUMNS)
      .in("trigger_type", Object.keys(CHASED_TRIGGERS))
      .eq("channel", "whatsapp")
      .in("status", ["sent", "failed"])
      .lt("created_at", new Date(Date.now() - HOUR_MS).toISOString())
      .gt("created_at", new Date(Date.now() - 26 * HOUR_MS).toISOString());

    if (error) {
      log.error("candidate_query_failed", { code: error.code }, { err: error });
      return new Response("query failed", { status: 500 });
    }

    // Deleting a booking empties booking_id on its rows. A message that named
    // one is out of date, so its other rows are left alone too.
    const wording = (r: NoticeRow) => `${r.human_id}|${r.trigger_type}|${r.provider_message_id ?? r.message_text}`;
    const logged = ((rows ?? []) as NoticeRow[]).filter((r) => r.message_text && r.human_id);
    const outOfDate = new Set(logged.filter((r) => !r.booking_id).map(wording));
    const candidates = logged.filter((r) => !outOfDate.has(wording(r)));
    if (candidates.length === 0) {
      return json({ checked: (rows ?? []).length, sms_sent: 0, staff_told: 0 });
    }

    // 2. Sort them by what the evidence says. A failed read stops the run.
    const receipts = await readReceipts(supabase, candidates);
    const delivery = new Map(
      candidates.map((r) => [r.id, classifyNotice(r, receipts.get(r.provider_message_id ?? ""))]),
    );
    const open = candidates.filter((r) => delivery.get(r.id) !== "delivered");

    // 3. Put back together the rows that were one message.
    const dates = new Map<string, string>();
    if (open.length > 0) {
      const { data: bookings, error: bookingsErr } = await supabase
        .from("bookings")
        .select("id, booking_date")
        .in("id", [...new Set(open.map((r) => r.booking_id!))]);
      if (bookingsErr) throw bookingsErr;
      for (const b of (bookings ?? []) as { id: string; booking_date: string }[]) dates.set(b.id, b.booking_date);
    }
    const messages = new Map<string, NoticeRow[]>();
    for (const r of open) {
      const key = smsGroupKey({ ...r, booking_date: dates.get(r.booking_id!) });
      messages.set(key, [...(messages.get(key) ?? []), r]);
    }

    let needsSms = 0;
    let smsSent = 0;
    let skipped = 0;
    let staffTold = 0;

    for (const message of messages.values()) {
      const trigger = message[0].trigger_type; // a key of CHASED_TRIGGERS
      const humanId = message[0].human_id!;
      let claimIds: string[] = [];
      // Nothing was sent, so the claim leaves no record: a failed row would
      // surface on the dashboard as a text that failed. If it cannot be removed
      // the reaper marks it interrupted, which blocks any later text.
      const release = async () => {
        if (claimIds.length === 0) return;
        const { error: releaseErr } = await supabase.from("notification_log").delete().in("id", claimIds);
        if (releaseErr) log.error("claim_release_failed", { code: releaseErr.code }, { err: releaseErr });
      };

      try {
        // 4. Not proven to have failed: never text. Tell staff about the
        //    accepted ones; uncertain 'failed' rows are already on their list.
        if (message.some((r) => delivery.get(r.id) !== "failed")) {
          const overdue = message.every((r) =>
            r.status === "sent" && !r.error_message && Date.parse(r.created_at) < Date.now() - UNCONFIRMED_AFTER_MS
          );
          if (overdue && await tellStaffUnconfirmed(supabase, message)) staffTold++;
          continue;
        }
        needsSms++;

        // One claim per booking: if one notice was logged twice, two identical
        // claims would make the unique index refuse the whole batch. The newest
        // row wins, so the SMS carries the latest wording.
        const newestByBooking = new Map<string, NoticeRow>();
        for (const r of message) {
          const seen = newestByBooking.get(r.booking_id!);
          if (!seen || Date.parse(r.created_at) > Date.parse(seen.created_at)) newestByBooking.set(r.booking_id!, r);
        }
        const notices = [...newestByBooking.values()];

        // 5. Check, claim, then check again. The claim stops a second worker
        //    while this one is sending; the second check catches anything that
        //    changed first, including another worker's text that ended unknown
        //    and so no longer holds the slot.
        if (!(await checkStillDue(supabase, message))) {
          skipped++;
          continue;
        }
        const { data: claimed, error: claimErr } = await supabase
          .from("notification_log")
          .insert(notices.map((r) => ({
            booking_id: r.booking_id,
            human_id: humanId,
            channel: "sms",
            trigger_type: `${trigger}_sms_fallback`,
            ...(trigger === "cancelled" ? { cancellation_event_id: r.cancellation_event_id } : {}),
            status: "pending",
            message_text: r.message_text,
          })))
          .select("id");
        if (claimErr) {
          // 23505: this customer has already been chased for this notice.
          if (claimErr.code !== "23505") {
            log.error("pending_log_insert_failed", { code: claimErr.code, human_id: humanId }, { err: claimErr });
          }
          skipped++;
          continue;
        }
        claimIds = ((claimed ?? []) as { id: string }[]).map((c) => c.id);
        const human = claimIds.length === notices.length ? await checkStillDue(supabase, message, claimIds) : null;
        if (!human) {
          await release();
          skipped++;
          continue;
        }

        // 6. Send once. From here the claim is never released.
        const sending = claimIds;
        claimIds = [];
        const result = await invokeInternal("sms-send", {
          mode: "template",
          to: human.phone,
          text: notices[0].message_text,
          template_name: CHASED_TRIGGERS[trigger] ?? trigger,
          human_id: humanId,
        }, log.requestId);
        const ok = result.ok && result.body.ok === true &&
          (trigger !== "cancelled" || !!result.body.twilio_sid);
        const outcomeUnknown = !ok && failedSendMayHaveGone(result);
        if (ok) {
          smsSent++;
        } else {
          log.error(outcomeUnknown ? "send_outcome_unknown" : "send_failed", { channel: "sms", status: result.status, human_id: humanId });
        }
        const { error: saveErr } = await supabase
          .from("notification_log")
          .update({
            status: ok ? "sent" : "failed",
            sent_at: ok ? new Date().toISOString() : null,
            provider_message_id: ok ? ((result.body.twilio_sid as string | null) ?? null) : null,
            error_message: ok
              ? null
              : outcomeUnknown
              ? unknownOutcomeLogMessage()
              : "SMS fallback failed — check provider logs",
          })
          .in("id", sending);
        // The row stays pending, is marked interrupted, and blocks any repeat.
        if (saveErr) log.error("result_save_failed", { code: saveErr.code, human_id: humanId }, { err: saveErr });
      } catch (err) {
        // Something could not be read, so this message is not sent. The others
        // are still tried, and this one again next hour.
        log.error("eligibility_check_failed", { human_id: humanId }, { err });
        await release();
        skipped++;
      }
    }

    return json({
      checked: candidates.length,
      needs_sms: needsSms,
      sms_sent: smsSent,
      skipped,
      staff_told: staffTold,
    });
  } catch (err) {
    log.error("unhandled_error", {}, { err });
    return new Response("internal error", { status: 500 });
  }
}
