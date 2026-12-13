import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { sendSms } from "../_shared/twilio.ts";
import { fetchWithTimeout } from "../_shared/http.ts";
import {
  ProviderNotConfiguredError,
  ProviderOutcomeUnknownError,
  failedSendMayHaveGone,
  unknownOutcomeLogMessage,
} from "../_shared/sendOutcome.ts";
import { isRecipientUnsubscribed, recordSmsStop } from "../_shared/smsStop.ts";
import { isAuthorizedWebhook } from "../_shared/webhook-auth.ts";
import { sendEmailDetailed } from "../_shared/email.ts";
import { sanitise, formatDateShort as formatDate, formatTime } from "../_shared/format.ts";
import { GREETING_FALLBACK, greetingName } from "../_shared/customerName.ts";
import {
  recipientIdsForBooking,
  fetchHumansByIds,
  channelAvailableFor,
  bookingCancellationSkipReason,
  reportStaffRescheduleReplacement,
  type NotifyChannel,
  type RecipientHuman,
  type StaffRescheduleLookupResult,
} from "../_shared/recipients.ts";
import { STAFF_RESCHEDULE_CANCEL_REASON } from "../_shared/cancelReasons.ts";

// Cancellation notices. Reschedule skips are unchanged (see
// bookingCancellationSkipReason).
//
// CANCELLATION_WHATSAPP_ENABLED must be the string "true" or this function
// behaves as it does today: SMS, then email. The flag ships off so a deploy
// does not change that. booking_cancelled_v1 is already approved in Meta
// (en_GB, Utility) and its wording apologises, so it is only for a
// cancellation the salon made (bookings.cancellation_cause = 'salon').
// Do not resubmit the template. A customer, reschedule, system, or unknown
// cause stays on SMS then email. Once this function is deployed, the flag
// can be turned on. A Meta rejection still does not send twice: the same
// notice goes out by SMS, then email, on this same notification_log row.
//
// WhatsApp still requires the channel to be switched on, a phone, and no
// opt-out (channelAvailableFor). whatsapp-send enforces the opt-out again.
//
// WhatsApp is always the approved-template send, never free text. A template
// is allowed inside and outside Meta's 24-hour customer-care window, which is
// the usual case for a cancellation. 'sent' is recorded only when the provider
// accepts (for WhatsApp, that includes a meta_message_id). Otherwise the row
// is 'failed' with that provider's error, on the channel actually used.
// A customer gets one notice: a rejected WhatsApp is moved onto SMS or email
// before that send, so reminder-sms-fallback does not see a WhatsApp row and
// text them as well.

export const BOOKING_CANCELLED_TEMPLATE = "booking_cancelled_v1";
export const BOOKING_CANCELLED_TEMPLATE_LANGUAGE = "en_GB";

/**
 * The SMS and email sentence. The approved WhatsApp body is different and
 * lives on the template; this wording stays as it is.
 */
export function cancellationNotice(
  firstName: string,
  dogName: string,
  dateFormatted: string,
): string {
  return `Hi ${firstName}, your appointment for ${dogName} on ${dateFormatted} has been cancelled. Rebook anytime.`;
}

/**
 * {{3}} of booking_cancelled_v1. Long date, and the time when the booking has
 * a slot, in the approved sample's shape ("Monday 16 June at 10:00am"). The
 * time uses the same formatTime as booking_confirmed_v1. No slot means the
 * date alone. SMS keeps the short date and does not use this.
 */
export function cancellationAppointmentWhen(
  dateStr: string,
  slot: string | null | undefined,
): string {
  const date = new Date(`${dateStr}T00:00:00`).toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  const time = typeof slot === "string" && slot.trim() ? formatTime(slot) : "";
  return time ? `${date} at ${time}` : date;
}

export function cancellationWhatsAppEnabled(): boolean {
  return (Deno.env.get("CANCELLATION_WHATSAPP_ENABLED") ?? "").trim().toLowerCase() === "true";
}

/**
 * Who cancelled, from the row the trigger posts as `record` (NEW). A resend
 * posts the current row as `old_record` only, so that is the fallback. Anything
 * other than the exact value "salon" is not the salon, including a missing
 * cause: we do not guess.
 */
export function cancellationCause(payload: {
  record?: { cancellation_cause?: unknown } | null;
  old_record?: { cancellation_cause?: unknown } | null;
}): string | null {
  const raw = payload.record?.cancellation_cause ?? payload.old_record?.cancellation_cause;
  if (typeof raw !== "string") return null;
  const cause = raw.trim();
  return cause.length > 0 ? cause : null;
}

export function isSalonCancellation(cause: string | null): boolean {
  return cause === "salon";
}

// Salon + flag on: WhatsApp, then SMS, then email. Every other cancellation:
// SMS, then email. Never the apology template unless the cause is salon.
function cancellationChannel(human: RecipientHuman, salon: boolean): NotifyChannel | null {
  if (salon && cancellationWhatsAppEnabled() && channelAvailableFor(human, "whatsapp")) {
    return "whatsapp";
  }
  if (channelAvailableFor(human, "sms")) return "sms";
  if (channelAvailableFor(human, "email")) return "email";
  return null;
}

function smsRejection(result: {
  status: number;
  errorCode?: string;
  errorMessage?: string;
}): string {
  const what = (result.errorMessage ?? "").trim();
  const code = result.errorCode ? ` (Twilio ${result.errorCode})` : "";
  return what
    ? `Twilio rejected this SMS: ${what}${code}.`
    : `Twilio rejected this SMS (HTTP ${result.status})${code}.`;
}

function whatsappAccepted(result: {
  ok: boolean;
  body: Record<string, unknown>;
}): string | null {
  const id = result.body.meta_message_id;
  if (result.ok && result.body.ok === true && typeof id === "string" && id.length > 0) {
    return id;
  }
  return null;
}

function whatsappRejection(result: {
  ok: boolean;
  status: number;
  body: Record<string, unknown>;
}): string {
  if (result.ok && result.body.ok === true) {
    return "WhatsApp was not accepted: Meta returned no message id.";
  }
  const error = typeof result.body.error === "string" ? result.body.error.trim() : "";
  const reason = typeof result.body.reason === "string" ? result.body.reason.trim() : "";
  const detail = [error, reason].filter(Boolean).join(" — ");
  return detail
    ? `WhatsApp was not accepted: ${detail} (HTTP ${result.status}).`
    : `WhatsApp was not accepted (HTTP ${result.status}).`;
}

// ── Environment variables ──────────────────────────────────────────────────
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const WEBHOOK_SECRET = Deno.env.get("WEBHOOK_SECRET");
// Twilio creds are read inside ../_shared/twilio.ts.
// SENDGRID_API_KEY / SENDGRID_FROM_EMAIL are read inside ../_shared/email.ts.
// SEND_INTERNAL_SECRET is read per request so a test can set it, and so the
// WhatsApp call uses the same internal credential as notify-booking-confirmed.

async function invokeInternal(
  fn: string,
  payload: unknown,
): Promise<{ ok: boolean; status: number; body: Record<string, unknown> }> {
  let res: Response;
  try {
    res = await fetchWithTimeout(`${SUPABASE_URL}/functions/v1/${fn}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-internal-secret": Deno.env.get("SEND_INTERNAL_SECRET") ?? "",
        Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
      },
      body: JSON.stringify(payload),
    });
  } catch {
    // No answer at all (the call timed out or the connection dropped). The send
    // function may already have handed the message to the provider, so this is
    // reported as status 0, which sendCallMayHaveGone() reads as "may have gone".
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

// ── Main handler ───────────────────────────────────────────────────────────

export async function handleBookingCancelled(req: Request): Promise<Response> {
  try {
    // 0. Verify webhook secret — MANDATORY
    if (!WEBHOOK_SECRET) {
      console.error("WEBHOOK_SECRET is not configured");
      return new Response("Server misconfiguration: WEBHOOK_SECRET not set", { status: 500 });
    }
    if (!isAuthorizedWebhook(req.headers.get("Authorization"), WEBHOOK_SECRET)) {
      return new Response("Unauthorized", { status: 401 });
    }

    const payload = await req.json();
    const booking = payload.old_record;

    if (!booking) {
      return new Response("No old_record in payload", { status: 400 });
    }

    // Use the database's NEW cause for a status transition, or the current
    // row when a manual resend supplies only old_record. Do not use a stale
    // OLD cause to suppress a new genuine cancellation. Keep the legacy
    // reason checks and the staff replacement diagnostic below.
    const rawReason = payload.record?.cancel_reason ?? booking.cancel_reason;
    const cancelReason = typeof rawReason === "string" ? rawReason.trim() : "";
    const skipReason = bookingCancellationSkipReason({
      cancel_reason: cancelReason,
      cancellation_cause: (payload.record ?? booking).cancellation_cause,
    });
    if (skipReason) {
      // Staff reschedule only. The WhatsApp case is live in production and
      // shipped in #584 — it keeps its original zero-query, zero-client fast
      // path and is not perturbed here. Suppression is unconditional: the
      // helper below always resolves, within its own deadline, and never
      // reports failure — so nothing in this block can stop the 200 below
      // from being returned, or delay it indefinitely.
      if (cancelReason === STAFF_RESCHEDULE_CANCEL_REASON) {
        await reportStaffRescheduleReplacement({
          sourceVisitId: booking.visit_id,
          bookingId: booking.id,
          // No lifecycle_state filter: booking_visits has a unique partial
          // index on supersedes_visit_id, so there is at most one immediate
          // replacement. Filtering on lifecycle_state='active' would report
          // a false "replacement missing" when the replacement has itself
          // already been rescheduled before this post-commit webhook ran.
          // Client construction is inside the callback so that a failure to
          // build it is caught by the helper's own guard.
          lookup: async (sourceVisitId, signal) => {
            const { data, error } = await createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)
              .from("booking_visits")
              .select("id, bookings(id), booking_visit_deposits(state)")
              .eq("supersedes_visit_id", sourceVisitId)
              // Honours the helper's deadline so an abandoned diagnostic
              // doesn't leave a PostgREST request running behind the 200.
              .abortSignal(signal)
              .maybeSingle();
            return { data, error } as StaffRescheduleLookupResult;
          },
          warn: (message, detail) => console.warn(message, detail),
        });
      }
      return new Response(`Skipped: ${skipReason}`, { status: 200 });
    }

    // A resend must name the event staff saw. An old dispatcher supplies
    // only old_record and would otherwise adopt a later cancellation.
    const eventId = payload.record
      ? payload.record.cancellation_event_id
      : payload.cancellation_event_id;
    const current = payload.record ?? booking;
    const cancelled = current.status === "Cancelled" ||
      (current.status === "No-show" && current.cancellation_cause === "customer");
    // During the rolling deployment only the old schema omits the key
    // entirely. A present null is an unbound historical cancellation.
    // After migration, the database also refuses any delayed legacy claim.
    const legacySchema = !("cancellation_event_id" in current) && !eventId;
    if ((!eventId && !legacySchema) || !cancelled || (payload.record
      ? payload.record.id !== booking.id
      : eventId !== booking.cancellation_event_id)) {
      return Response.json({ error: "Missing or stale cancellation event" }, { status: 409 });
    }

    const salonCancellation = isSalonCancellation(cancellationCause(payload));
    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    // 1. Look up the dog
    const { data: dog, error: dogError } = await supabase
      .from("dogs")
      .select("id, name, human_id")
      .eq("id", booking.dog_id)
      .single();

    if (dogError || !dog) {
      console.error("Dog lookup failed:", dogError?.message);
      return new Response("Dog lookup failed", { status: 500 });
    }

    // 2. Resolve recipients — explicit notify_human_ids (owner + chosen trusted
    //    humans) or the dog owner. Each gets their own channel + log row.
    const recipientIds = recipientIdsForBooking(booking.notify_human_ids, dog.human_id);
    const humansById = await fetchHumansByIds(supabase, recipientIds);

    // 3. Message bits shared across recipients. Reschedules are filtered out
    //    above. SMS and email keep one short sentence for every cause. The
    //    apology template is added only when cancellation_cause is salon.
    const dogName = sanitise(dog.name);
    const dateFormatted = formatDate(booking.booking_date);

    const results: Array<{ human_id: string; channel?: string; sent?: boolean; uncertain?: boolean; skipped?: string }> = [];

    for (const humanId of recipientIds) {
      const human = humansById.get(humanId);
      if (!human) {
        results.push({ human_id: humanId, skipped: "human not found" });
        continue;
      }

      const channel = cancellationChannel(human, salonCancellation);
      if (!channel) {
        results.push({ human_id: humanId, skipped: "no contact method" });
        continue;
      }

      const firstName = sanitise(greetingName(human.name)) || GREETING_FALLBACK;
      // SMS and email keep this short sentence, including when WhatsApp is
      // rejected and we fall back. The template has its own approved body;
      // only {{3}} carries the longer date and time.
      const message = cancellationNotice(firstName, dogName, dateFormatted);
      const appointmentWhen = cancellationAppointmentWhen(booking.booking_date, booking.slot);

      // The database checks the event against the locked booking and
      // reserves this recipient across webhook, Resend and SMS fallback.
      const { data: pendingRow, error: pendingError } = await supabase
        .from("notification_log")
        .insert({
          booking_id: booking.id,
          group_id: booking.group_id ?? null,
          human_id: human.id,
          channel,
          trigger_type: "cancelled",
          ...(legacySchema ? {} : { cancellation_event_id: eventId }),
          status: "pending",
          // The wording of the notice, kept on the row for staff and for the
          // hourly chase of a WhatsApp row that never reached a fallback.
          message_text: message,
        })
        .select("id")
        .single();

      if (pendingError) {
        if (pendingError.code === "23505") {
          results.push({ human_id: humanId, skipped: "already claimed", uncertain: true });
          continue;
        }
        console.error("Pending log insert failed:", pendingError.message);
        results.push({ human_id: humanId, skipped: "log insert failed" });
        continue;
      }

      // 'sent' only when the provider accepts the message. A rejection is
      // 'failed' with that provider's reason. The channel on the row is the
      // one that was actually used. Moving the row off WhatsApp before an SMS
      // or email means the hourly chase cannot text the same cancellation.
      const subject = `Your ${dogName} appointment has been cancelled`;
      let used: NotifyChannel = channel;
      let sent = false;
      let providerMessageId: string | null = null;
      const failures: string[] = [];
      // Set when a send may have gone out but we cannot tell. From then on no
      // other channel is tried: a second copy of a cancellation notice is worse
      // than one staff chase by hand, and this row is marked so the hourly SMS
      // chase leaves it alone too (UNKNOWN_OUTCOME_PREFIX).
      let outcomeUnknown = false;

      const retarget = async (next: "sms" | "email"): Promise<boolean> => {
        if (used === next) return true;
        const { error } = await supabase
          .from("notification_log")
          .update({ channel: next, status: "pending" })
          .eq("id", pendingRow.id);
        if (error) {
          console.error("Cancellation log retarget failed:", error.message);
          failures.push(
            "The notice could not be moved onto the next channel, so nothing further was sent.",
          );
          return false;
        }
        used = next;
        return true;
      };

      const trySms = async (): Promise<boolean> => {
        if (outcomeUnknown) return false;
        if (!channelAvailableFor(human, "sms") || !human.phone) return false;
        if (!(await retarget("sms"))) return false;
        let sms;
        try {
          sms = await sendSms(human.phone, message);
        } catch (err) {
          if (err instanceof ProviderNotConfiguredError) {
            console.error(`Twilio SMS not configured: ${err.message}`);
            failures.push(err.message);
            return false;
          }
          if (!(err instanceof ProviderOutcomeUnknownError)) throw err;
          outcomeUnknown = true;
          console.error(`Twilio SMS outcome unknown: ${err.message}`);
          failures.push("The text may have been sent: Twilio did not answer.");
          return false;
        }
        if (sms.ok && sms.outcome === "accepted") {
          sent = true;
          providerMessageId = sms.sid ?? null;
          return true;
        }
        if (sms.outcome === "unknown") {
          outcomeUnknown = true;
          console.error(`Twilio SMS outcome unknown (HTTP ${sms.status})`);
          failures.push(`The text may have been sent: Twilio answered HTTP ${sms.status} without confirming it.`);
          return false;
        }
        // A text STOP (21610) is recorded and flagged for staff the same way as in
        // sms-send; this path calls Twilio directly so it must do it itself.
        if (isRecipientUnsubscribed(sms.errorCode)) await recordSmsStop(supabase, human.phone);
        const rejected = smsRejection(sms);
        console.error(`Twilio SMS failed (${sms.status}): ${rejected}`);
        failures.push(rejected);
        return false;
      };

      const tryEmail = async (): Promise<boolean> => {
        if (outcomeUnknown) return false;
        if (!channelAvailableFor(human, "email") || !human.email) return false;
        if (!(await retarget("email"))) return false;
        const email = await sendEmailDetailed(human.email, subject, message);
        if (email.ok) {
          sent = true;
          providerMessageId = null;
          return true;
        }
        if (email.outcome === "unknown") outcomeUnknown = true;
        const emailError = email.errorMessage ?? `SendGrid HTTP ${email.status}`;
        console.error(`Cancellation email failed: ${emailError}`);
        failures.push(
          failures.length > 0 ? `Email fallback failed: ${emailError}` : emailError,
        );
        return false;
      };

      try {
        if (channel === "whatsapp") {
          const result = await invokeInternal("whatsapp-send", {
            mode: "template",
            to: human.phone,
            template_name: BOOKING_CANCELLED_TEMPLATE,
            language: BOOKING_CANCELLED_TEMPLATE_LANGUAGE,
            // {{1}} first name, {{2}} dog name, {{3}} long date and time.
            params: [firstName, dogName, appointmentWhen],
            human_id: human.id,
          });
          const metaId = whatsappAccepted(result);
          if (metaId) {
            sent = true;
            providerMessageId = metaId;
          } else {
            const why = whatsappRejection(result);
            console.error(`cancelled whatsapp-send failed: ${why}`);
            // (This includes a 200 `ok: true` with no message id: Meta may have
            // taken the message and not named it.)
            if (failedSendMayHaveGone(result)) {
              // Meta may have taken it. Texting or emailing now could send the
              // customer the same cancellation twice.
              outcomeUnknown = true;
              failures.push("The WhatsApp notice may have been sent: it was not confirmed, so no other channel was tried.");
            } else {
              failures.push(why);
              if (!(await trySms())) await tryEmail();
            }
          }
        } else if (channel === "sms") {
          if (!(await trySms())) await tryEmail();
        } else {
          await tryEmail();
        }
      } catch (err) {
        outcomeUnknown = true;
        console.error(`notify-booking-cancelled recipient ${humanId} failed:`, err);
        failures.push(err instanceof Error ? err.message : String(err));
      }

      const errorMessage = sent
        ? null
        : outcomeUnknown
        ? unknownOutcomeLogMessage(failures.join(" "))
        : (failures.join(" ") || "Delivery failed");

      const { error: finalError } = await supabase
        .from("notification_log")
        .update({
          channel: used,
          status: sent ? "sent" : "failed",
          sent_at: sent ? new Date().toISOString() : null,
          provider_message_id: sent ? providerMessageId : null,
          error_message: errorMessage,
        })
        .eq("id", pendingRow.id);

      results.push({
        human_id: humanId, channel: used, sent: sent && !finalError,
        uncertain: outcomeUnknown || !!finalError,
      });
    }

    return new Response(
      JSON.stringify({ dogName, recipients: results }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      },
    );
  } catch (err) {
    console.error("notify-booking-cancelled error:", err);
    return new Response(
      JSON.stringify({ error: "internal error" }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }
}
