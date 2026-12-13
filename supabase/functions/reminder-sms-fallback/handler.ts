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
// whatsapp_messages row to delivered / read (or failed). An undelivered
// reminder or confirmation is texted after the windows below.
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
// This job runs hourly and, for any such WhatsApp notice that — an hour on —
// either FAILED to send or hasn't been confirmed delivered, sends the same
// wording over SMS instead. One SMS per customer per trigger, idempotent: a
// <trigger>_sms_fallback row (partial-unique on booking_id+trigger_type)
// is claimed before sending so re-runs never double-text.
//
// Cron-only: authenticates with Bearer WEBHOOK_SECRET, exactly like
// notify-booking-reminder's cron path.
// ============================================================

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { isAuthorizedWebhook } from "../_shared/webhook-auth.ts";
import { createLogger, isRequestId, resolveRequestId } from "../_shared/log.ts";
import { isDayClosed } from "../_shared/closedDay.ts";
import { fetchWithTimeout } from "../_shared/http.ts";
import { channelAvailableFor, HUMAN_CONTACT_COLUMNS, type RecipientHuman } from "../_shared/recipients.ts";
import {
  failedSendMayHaveGone,
  isUnknownOutcomeLogMessage,
  UNKNOWN_OUTCOME_PREFIX,
  unknownOutcomeLogMessage,
} from "../_shared/sendOutcome.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const WEBHOOK_SECRET = Deno.env.get("WEBHOOK_SECRET");
const SEND_INTERNAL_SECRET = Deno.env.get("SEND_INTERNAL_SECRET") ?? "";

// A Meta status of delivered/read means the customer got the WhatsApp —
// no SMS needed. Anything else (still 'sent', 'failed', or unknown) is a
// candidate to chase.
const DELIVERED = new Set(["delivered", "read"]);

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
 * How rows share one SMS. Reminders and confirmations for a multi-dog visit
 * carry one combined message, so one SMS per (customer, trigger) covers the
 * group. A cancellation notice is written per booking and names that one dog,
 * so each booking keeps its own SMS: grouping two cancelled dogs would claim
 * both and text only the first dog's name.
 */
export function smsGroupKey(row: {
  human_id: string | null;
  trigger_type: string;
  booking_id: string | null;
  booking_date?: string | null;
}): string {
  return row.trigger_type === "cancelled"
    ? `${row.human_id}|${row.trigger_type}|${row.booking_id}`
    : `${row.human_id}|${row.trigger_type}|${row.booking_date ?? ""}`;
}

/**
 * Whether a notice is still worth chasing given its booking's current state.
 * A reminder or confirmation is moot once the appointment is cancelled, over
 * or missed. A cancellation notice is the opposite: it is only worth sending
 * while the booking IS cancelled — if staff restored it, the customer must not
 * be texted that it was cancelled.
 */
export function noticeStillRelevant(
  triggerType: string,
  bookingStatus: string | null | undefined,
): boolean {
  // undefined: the booking row was not found, so there is nothing to chase.
  // null: the status column is NULL, which booking_occupies_seat treats as Booked.
  if (bookingStatus === undefined) return false;
  const status = bookingStatus ?? "Booked";
  if (!status) return false;
  if (triggerType === "cancelled") return status === "Cancelled";
  return status !== "Cancelled" && status !== "Completed" && status !== "No-show";
}

interface ReminderRow {
  cancellation_event_id: string | null;
  id: string;
  booking_id: string | null;
  human_id: string | null;
  message_text: string | null;
  provider_message_id: string | null;
  status: string;
  trigger_type: string;
  created_at: string;
  error_message: string | null;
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
    // 1. Candidate WhatsApp notices: logged more than an hour ago (Meta
    //    has had time to deliver) but within the last 26h (don't chase
    //    yesterday's forever).
    const olderThan1h = new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString();
    const newerThan26h = new Date(Date.now() - 26 * 60 * 60 * 1000).toISOString();

    const { data: rows, error } = await supabase
      .from("notification_log")
      .select("id, booking_id, cancellation_event_id, human_id, message_text, provider_message_id, status, trigger_type, created_at, error_message")
      .in("trigger_type", Object.keys(CHASED_TRIGGERS))
      .eq("channel", "whatsapp")
      .in("status", ["sent", "failed"])
      .lt("created_at", olderThan1h)
      .gt("created_at", newerThan26h);

    if (error) {
      log.error("candidate_query_failed", { code: error.code }, { err: error });
      return new Response("query failed", { status: 500 });
    }

    const candidates = (rows ?? []) as ReminderRow[];
    if (candidates.length === 0) {
      return json({ checked: 0, sms_sent: 0 });
    }

    // 2. Resolve Meta delivery status by meta_message_id, for 'failed' rows as
    //    well as 'sent' ones: Meta can attach a 131026 to a message it then
    //    delivers, and the log row stays 'failed'. Meta's own record wins.
    const metaIds = candidates
      .filter((r) => r.provider_message_id)
      .map((r) => r.provider_message_id!);
    const deliveryByMetaId = new Map<string, string>();
    if (metaIds.length) {
      const { data: msgs } = await supabase
        .from("whatsapp_messages")
        .select("meta_message_id, status")
        .in("meta_message_id", metaIds)
        .eq("direction", "outbound");
      for (const m of (msgs ?? []) as { meta_message_id: string; status: string }[]) {
        deliveryByMetaId.set(m.meta_message_id, m.status);
      }
    }

    // 3. Drop notices their booking's current state has made moot (see
    //    noticeStillRelevant: a reminder for a cancelled visit, or a
    //    cancellation notice for a visit staff have since restored).
    const bookingIds = [
      ...new Set(candidates.map((r) => r.booking_id).filter(Boolean)),
    ] as string[];
    const bookingStatus = new Map<string, string>();
    const bookingDateById = new Map<string, string | null>();
    if (bookingIds.length) {
      const { data: bks } = await supabase
        .from("bookings")
        .select("id, status, booking_date")
        .in("id", bookingIds);
      for (const b of (bks ?? []) as { id: string; status: string; booking_date?: string | null }[]) {
        bookingStatus.set(b.id, b.status);
        bookingDateById.set(b.id, b.booking_date ?? null);
      }
    }

    // A closed day moves nothing, so its bookings are still live and a failed
    // day-before reminder is still a "see you tomorrow". Texting it would send
    // the customer to a closed salon. Only reminders are held back: a booking
    // confirmation or a cancellation notice is still true and still worth
    // delivering on a closed day.
    const closedDates = new Set<string>();
    for (const date of new Set(bookingDateById.values())) {
      if (date && (await isDayClosed(supabase, date))) closedDates.add(date);
    }

    // 4. Which sends still need an SMS chase? Soften the "not delivered"
    //    signal so we don't double-message someone who already got the
    //    WhatsApp when Meta's delivered/read webhook merely lagged:
    //      • a send-time or Meta-reported FAILURE → chase after the 1h window;
    //      • delivered / read                     → never chase;
    //      • no positive receipt yet ('sent', or a missing/lost webhook) →
    //        wait a longer 6h grace before texting.
    const olderThan6h = Date.now() - 6 * 60 * 60 * 1000;
    const needsSms = candidates.filter((r) => {
      if (!r.message_text) return false; // nothing to resend
      if (!r.booking_id || !noticeStillRelevant(r.trigger_type, bookingStatus.get(r.booking_id))) return false;
      if (r.trigger_type === "reminder" && closedDates.has(bookingDateById.get(r.booking_id) ?? "")) return false;
      // The WhatsApp send may have gone out but was never confirmed. It has no
      // message id, so no delivery receipt can ever clear it, and texting now
      // could be a second copy. Staff see the row as failed and decide.
      if (isUnknownOutcomeLogMessage(r.error_message)) return false;
      // Meta accepted this cancellation. SMS here would be a second notice.
      // Send-time rejection is already SMS or email on a row whose channel
      // is no longer whatsapp, so it never reaches this list.
      if (r.trigger_type === "cancelled" && (r.status === "sent" || !r.cancellation_event_id ||
        r.error_message?.startsWith("reaped:") || r.error_message?.startsWith("Delivery unconfirmed:"))) return false;
      const d = r.provider_message_id ? deliveryByMetaId.get(r.provider_message_id) : undefined;
      if (d && DELIVERED.has(d)) return false; // delivered / read → done, whatever the log says
      if (r.status === "failed") return true; // send-time failure, or Meta failed it too
      // status === 'sent': decide by the Meta delivery receipt.
      if (!r.provider_message_id) return false; // can't verify — assume it landed
      if (d === "failed") return true; // Meta reported the send failed → chase
      // No positive receipt yet → only chase once well past the grace window.
      return new Date(r.created_at).getTime() < olderThan6h;
    });

    if (needsSms.length === 0) {
      return json({ checked: candidates.length, sms_sent: 0 });
    }

    // 5. Group by (customer, original trigger) — one SMS per group. A customer
    //    with both an undelivered reminder AND confirmation gets one of each,
    //    logged under the matching <trigger>_sms_fallback type. Cancellations
    //    stay one SMS per booking (see smsGroupKey).
    const byGroup = new Map<string, ReminderRow[]>();
    for (const r of needsSms) {
      if (!r.human_id) continue;
      const bookingDate = r.booking_id ? (bookingDateById.get(r.booking_id) ?? null) : null;
      const key = smsGroupKey({ ...r, booking_date: bookingDate });
      if (!byGroup.has(key)) byGroup.set(key, []);
      byGroup.get(key)!.push(r);
    }

    // Who may be texted: the same rule as every other SMS the salon sends
    // (recipients.ts channelAvailableFor): the customer has SMS switched on
    // ("SMS reminders"), has a phone, and has not opted out of SMS (PECR).
    // Not opting out is not the same as choosing SMS.
    const humanIds = [...new Set([...byGroup.values()].flat().map((r) => r.human_id!))];
    const { data: humans } = await supabase
      .from("humans")
      .select(HUMAN_CONTACT_COLUMNS)
      .in("id", humanIds);
    const humanById = new Map(
      ((humans ?? []) as RecipientHuman[]).map((h) => [h.id, h]),
    );

    let smsSent = 0;
    let skipped = 0;

    for (const gRows of byGroup.values()) {
      const humanId = gRows[0].human_id!;
      const originalTrigger = gRows[0].trigger_type; // a key of CHASED_TRIGGERS
      const h = humanById.get(humanId);
      if (!h || !channelAvailableFor(h, "sms")) {
        skipped++;
        continue;
      }

      // Claim idempotency BEFORE sending: one <trigger>_sms_fallback row per
      // booking. The partial unique index (booking_id, trigger_type) WHERE
      // status IN ('pending','sent') makes a re-run's insert fail with
      // 23505 — so we never double-text.
      const fallbackTrigger = `${originalTrigger}_sms_fallback`;
      // One claim per booking: a booking cancelled, restored and cancelled
      // again has two failed notices, and two identical claims would make the
      // unique index refuse the whole batch (read as "already chased"). The
      // newest notice wins, so the SMS carries the latest wording.
      const newestByBooking = new Map<string, ReminderRow>();
      for (const r of gRows) {
        if (!r.booking_id) continue;
        const seen = newestByBooking.get(r.booking_id);
        if (!seen || new Date(r.created_at).getTime() > new Date(seen.created_at).getTime()) {
          newestByBooking.set(r.booking_id, r);
        }
      }
      const bookingRows = [...newestByBooking.values()];

      // An earlier SMS chase for one of these bookings whose outcome was never
      // confirmed. A failed claim row normally lets the next run try again;
      // after an unknown outcome that would send the customer a second text.
      const prior = supabase
        .from("notification_log")
        .select("id")
        .eq("human_id", humanId)
        .eq("trigger_type", fallbackTrigger)
        .like("error_message", `${UNKNOWN_OUTCOME_PREFIX}%`)
        .in("booking_id", bookingRows.map((r) => r.booking_id!))
        .limit(1);
      const { data: unconfirmed, error: unconfirmedErr } = await (originalTrigger === "cancelled"
        ? prior.eq("cancellation_event_id", bookingRows[0].cancellation_event_id)
        : prior);
      if (unconfirmedErr) {
        // Cannot rule out a duplicate: do not send this run.
        log.error("unconfirmed_chase_lookup_failed", { code: unconfirmedErr.code }, { err: unconfirmedErr });
        skipped++;
        continue;
      }
      if ((unconfirmed ?? []).length > 0) {
        skipped++;
        continue;
      }
      const pendingEntries = bookingRows.map((r) => ({
        booking_id: r.booking_id,
        human_id: humanId,
        channel: "sms",
        trigger_type: fallbackTrigger,
        ...(originalTrigger === "cancelled" ? { cancellation_event_id: r.cancellation_event_id } : {}),
        status: "pending",
        message_text: r.message_text,
      }));

      const { data: pendingRows, error: insErr } = await supabase
        .from("notification_log")
        .insert(pendingEntries)
        .select("id");

      if (insErr) {
        if (insErr.code === "23505") {
          skipped++; // already chased this customer for this trigger
          continue;
        }
        log.error("pending_log_insert_failed", { code: insErr.code, human_id: humanId }, { err: insErr });
        continue;
      }

      const claimIds = ((pendingRows ?? []) as { id: string }[]).map((p) => p.id);

      // A cancellation is only texted while the booking is still cancelled.
      // The status read above is minutes old by now, so read it again after
      // the claim: a restore since then releases the claim and sends nothing.
      if (originalTrigger === "cancelled") {
        const { data: nowRows, error: nowErr } = await supabase
          .from("bookings")
          .select("id, status, cancellation_event_id")
          .in("id", bookingRows.map((r) => r.booking_id!));
        const stillCancelled = !nowErr && bookingRows.every((r) =>
          nowRows?.some((booking) => booking.id === r.booking_id &&
            booking.cancellation_event_id === r.cancellation_event_id &&
            noticeStillRelevant(originalTrigger, booking.status))
        );
        if (!stillCancelled) {
          // Delete the claim rather than mark it failed: a failed claim row
          // would surface on the dashboard as a cancellation that failed.
          // Nothing was sent, so the claim leaves no record behind.
          if (claimIds.length) {
            await supabase.from("notification_log").delete().in("id", claimIds);
          }
          skipped++;
          continue;
        }
      }

      // A cancellation group is one booking: send its newest notice. Reminder
      // and confirmation groups keep sending the first row's wording.
      const text = originalTrigger === "cancelled" && bookingRows.length
        ? bookingRows[0].message_text!
        : gRows[0].message_text!;
      const result = await invokeInternal("sms-send", {
        mode: "template",
        to: h.phone,
        text,
        template_name: CHASED_TRIGGERS[originalTrigger] ?? originalTrigger,
        human_id: humanId,
      }, log.requestId);
      const ok = result.ok && result.body.ok === true &&
        (originalTrigger !== "cancelled" || !!result.body.twilio_sid);
      const outcomeUnknown = !ok && failedSendMayHaveGone(result);
      const sid = (result.body.twilio_sid as string | null) ?? null;
      if (ok) {
        smsSent++;
      } else {
        log.error(outcomeUnknown ? "send_outcome_unknown" : "send_failed", { channel: "sms", status: result.status, human_id: humanId });
      }

      const ids = (pendingRows ?? []).map((r: { id: string }) => r.id);
      await supabase
        .from("notification_log")
        .update({
          status: ok ? "sent" : "failed",
          sent_at: ok ? new Date().toISOString() : null,
          provider_message_id: ok ? sid : null,
          error_message: ok
            ? null
            : outcomeUnknown
            ? unknownOutcomeLogMessage()
            : "SMS fallback failed — check provider logs",
        })
        .in("id", ids);
    }

    return json({
      checked: candidates.length,
      needs_sms: needsSms.length,
      sms_sent: smsSent,
      skipped,
    });
  } catch (err) {
    log.error("unhandled_error", {}, { err });
    return new Response("internal error", { status: 500 });
  }
}
