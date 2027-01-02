import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { createInternalInvoker } from "../_shared/internalInvoker.ts";
import { recoverStaffReschedules } from "../whatsapp-send/staffReschedule.ts";
import { recoverEmergencyInvitations } from "../emergency-rebooking-notify/dispatch.ts";
import { createLogger, resolveRequestId } from "../_shared/log.ts";
import { isAuthorizedWebhook } from "../_shared/webhook-auth.ts";
import { sendEmail } from "../_shared/email.ts";
import { failedSendMayHaveGone, unknownOutcomeLogMessage } from "../_shared/sendOutcome.ts";
import { sanitise, formatDateShort as formatDate, formatTime, joinNames } from "../_shared/format.ts";
import { GREETING_FALLBACK, greetingName } from "../_shared/customerName.ts";
import {
  recipientIdsForBooking,
  fetchHumansByIds,
  bookingConfirmationSkipReason,
  resolveConfirmationChannel,
} from "../_shared/recipients.ts";
import { DEPOSIT_AWAITING_SKIP_REASON, sendDepositRequest } from "./depositRequest.ts";

// ── Environment variables ──────────────────────────────────────────────────
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const WEBHOOK_SECRET = Deno.env.get("WEBHOOK_SECRET");
// Shared secret for the internal calls to whatsapp-send / sms-send. The
// WhatsApp confirmation now goes out as the approved Meta template
// booking_confirmed_v1 (and SMS via sms-send) so it lands in the staff
// inbox with a delivery status — instead of free-text via Twilio, which
// never recorded to /inbox and wouldn't deliver outside the 24h window.
const SEND_INTERNAL_SECRET = Deno.env.get("SEND_INTERNAL_SECRET") ?? "";
// RESEND_API_KEY / EMAIL_FROM are read inside ../_shared/email.ts.

const invokeInternal = createInternalInvoker({
  supabaseUrl: SUPABASE_URL,
  serviceRoleKey: SUPABASE_SERVICE_ROLE_KEY,
  internalSecret: SEND_INTERNAL_SECRET,
});

// ── Main handler ───────────────────────────────────────────────────────────

serve(async (req) => {
  // AE-06: structured, allowlisted logging; the request id is passed on to
  // whatsapp-send / sms-send so one confirmation can be followed across functions.
  const log = createLogger("notify-booking-confirmed", resolveRequestId(req.headers.get("x-request-id")));
  try {
    // 0. Verify webhook secret — MANDATORY
    if (!WEBHOOK_SECRET) {
      log.error("webhook_secret_missing", { step: "auth" });
      return new Response("Server misconfiguration: WEBHOOK_SECRET not set", { status: 500 });
    }
    if (!isAuthorizedWebhook(req.headers.get("Authorization"), WEBHOOK_SECRET)) {
      return new Response("Unauthorized", { status: 401 });
    }

    const payload = await req.json();
    if (payload?.staff_reschedule_recovery === true) {
      const result = await recoverStaffReschedules({
        admin: createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY),
        invokeInternal,
        templateId: Deno.env.get("STAFF_RESCHEDULE_META_TEMPLATE_ID") ?? "",
        route: SEND_INTERNAL_SECRET ? (Deno.env.get("STAFF_RESCHEDULE_NOTIFICATION_ROUTE") ?? "") : "",
      });
      return Response.json(result);
    }
    if (payload?.emergency_rebooking_recovery === true) {
      // Emergency Rebooking invitations left pending (see migration
      // 20261215110000's recovery job). Sends nothing while the feature is off.
      if (Deno.env.get("EMERGENCY_REBOOKING_ENABLED") !== "1") return Response.json({ recovered: 0 });
      const result = await recoverEmergencyInvitations({
        admin: createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY),
        invokeInternal,
        templateId: Deno.env.get("EMERGENCY_REBOOKING_META_TEMPLATE_ID") ?? "",
        route: SEND_INTERNAL_SECRET ? (Deno.env.get("EMERGENCY_REBOOKING_NOTIFICATION_ROUTE") ?? "") : "",
      });
      return Response.json(result);
    }
    const booking = payload?.record;

    if (!booking) {
      return new Response("No record in payload", { status: 400 });
    }

    // 1. Only process active booked appointments. Keep this boundary explicit
    // in the webhook handler as well as the shared confirmation policy.
    if (booking.status !== "Booked") {
      return new Response("Skipped: status is not 'Booked'", { status: 200 });
    }

    // 1b. Only send the ordinary confirmation when it is truthful. Alongside
    // an explicit staff suppression, this keeps a deposit-held appointment
    // from receiving "booked in / see you then" before staff match payment.
    const skipReason = bookingConfirmationSkipReason(booking);
    if (skipReason === DEPOSIT_AWAITING_SKIP_REASON) {
      const result = await sendDepositRequest(booking.id, {
        supabase: createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY),
        invokeInternal,
        sendEmail,
        requestId: log.requestId,
        log,
      });
      return Response.json({ deposit_request: result });
    }
    if (skipReason) {
      return new Response(`Skipped: ${skipReason}`, { status: 200 });
    }

    // 1c. A specific channel forces that method per recipient; everything
    //     else defaults to 'auto' (see resolveConfirmationChannel below).
    const confirmationChoice: string = booking.confirmation_channel ?? "auto";

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    // 2. Look up dog and customer
    const { data: dog, error: dogError } = await supabase
      .from("dogs")
      .select("id, name, human_id")
      .eq("id", booking.dog_id)
      .single();

    if (dogError || !dog) {
      log.error("dog_lookup_failed", { code: dogError?.code }, dogError ? { err: dogError } : {});
      return new Response("Dog lookup failed", { status: 500 });
    }

    // 2b. Marking a deposit received re-fires this function. Wait until every
    //     dog in the visit is paid before saying they are all booked in.
    if (payload?.type === "UPDATE" && booking.group_id) {
      const { data: siblings, error: siblingError } = await supabase
        .from("bookings")
        .select("status, confirmation_channel, deposit_required, deposit_received_at, payment")
        .eq("group_id", booking.group_id);
      if (siblingError) return new Response("Group lookup failed", { status: 500 });
      const unpaid = (siblings ?? []).some((b: Record<string, unknown>) =>
        b.status === "Booked" && bookingConfirmationSkipReason(b) === DEPOSIT_AWAITING_SKIP_REASON
      );
      if (unpaid) return new Response("Skipped: another dog is awaiting deposit", { status: 200 });
    }

    // 3. Resolve dog names + booking IDs (all dogs in the group, or just this one)
    let dogNames: string;
    let bookingIds: string[] = [booking.id];

    if (booking.group_id) {
      const { data: groupBookings } = await supabase
        .from("bookings")
        .select("id, dog_id")
        .eq("group_id", booking.group_id);

      if (groupBookings && groupBookings.length > 0) {
        bookingIds = groupBookings.map((b: { id: string }) => b.id);
        const dogIds = groupBookings.map((b: { dog_id: string }) => b.dog_id);

        const { data: groupDogs } = await supabase
          .from("dogs")
          .select("name")
          .in("id", dogIds);

        dogNames = joinNames((groupDogs ?? []).map((d: { name: string }) => sanitise(d.name)));
      } else {
        dogNames = sanitise(dog.name);
      }
    } else {
      dogNames = sanitise(dog.name);
    }

    // 4. Resolve recipients — the booking's explicit notify_human_ids (owner +
    //    chosen trusted humans) or the dog owner as the default. Each recipient
    //    gets their own channel, personalised message and notification_log row.
    const recipientIds = recipientIdsForBooking(booking.notify_human_ids, dog.human_id);
    const humansById = await fetchHumansByIds(supabase, recipientIds);

    const dateFormatted = formatDate(booking.booking_date);
    const timeFormatted = formatTime(booking.slot);
    const serviceName = booking.service;
    // Feeds the {{appointment_when}} slot of booking_confirmed_v1.
    const appointmentWhen = `${dateFormatted} at ${timeFormatted}`;
    const isPlural = dogNames.includes(" and ");

    const results: Array<{ human_id: string; channel?: string; sent?: boolean; skipped?: string }> = [];

    for (const humanId of recipientIds) {
      const human = humansById.get(humanId);
      if (!human) {
        results.push({ human_id: humanId, skipped: "human not found" });
        continue;
      }

      // Channel: 'auto' picks the best available (WhatsApp → SMS → email); a
      // forced channel is used only if the recipient is reachable on it and
      // hasn't opted out (no silent fallback — explicit choice and opt-out both
      // win). Skip this recipient when there's no usable channel.
      const resolved = resolveConfirmationChannel(confirmationChoice, human);
      if (!resolved.channel) {
        results.push({ human_id: humanId, skipped: resolved.skip });
        continue;
      }
      const channel = resolved.channel;

      // Kept tight — fits a single GSM-7 SMS segment. No emoji/em-dash.
      const firstName = sanitise(greetingName(human.name)) || GREETING_FALLBACK;
      const message =
        `Hi ${firstName}, ${dogNames} ${isPlural ? "are" : "is"} booked in for a ${serviceName} on ${dateFormatted} at ${timeFormatted}. ` +
        `See you then!`;

      // IDEMPOTENCY: one pending row per booking for THIS recipient. The unique
      // index (booking_id, trigger_type, human_id) WHERE status IN
      // ('pending','sent') means a re-fire where this recipient already has a
      // pending/sent row fails with 23505 — we skip them; other recipients keep
      // their own rows and are unaffected.
      const pendingEntries = bookingIds.map((bid) => ({
        booking_id: bid,
        group_id: booking.group_id ?? null,
        human_id: human.id,
        channel,
        trigger_type: "confirmed",
        status: "pending",
        // Stored so reminder-sms-fallback can resend this exact wording over SMS
        // if the WhatsApp confirmation isn't delivered.
        message_text: message,
      }));

      const { data: pendingRows, error: pendingError } = await supabase
        .from("notification_log")
        .insert(pendingEntries)
        .select("id");

      if (pendingError) {
        if (pendingError.code === "23505") {
          results.push({ human_id: humanId, skipped: "already sent" });
          continue;
        }
        log.error("pending_log_insert_failed", { code: pendingError.code, human_id: humanId }, { err: pendingError });
        results.push({ human_id: humanId, skipped: "log insert failed" });
        continue;
      }

      // Send. WhatsApp via the approved Meta template booking_confirmed_v1 and
      // SMS via sms-send — both record to the staff inbox with a delivery
      // status. Email stays direct via Resend (_shared/email.ts).
      let sent = false;
      // May have gone out but was never confirmed: logged with a marker so the
      // hourly SMS chase leaves it alone (_shared/sendOutcome.ts).
      let outcomeUnknown = false;
      let providerMessageId: string | null = null;
      if (channel === "whatsapp") {
        const result = await invokeInternal("whatsapp-send", {
          mode: "template",
          to: human.phone,
          template_name: "booking_confirmed_v1",
          language: "en_GB",
          params: [firstName, dogNames, appointmentWhen, serviceName],
          human_id: human.id,
        }, { requestId: log.requestId });
        providerMessageId = (result.body.meta_message_id as string | null) ?? null;
        // A null meta_message_id means whatsapp-send returned ok but Meta
        // produced no message — treat as a failure, not a silent 'sent'.
        sent = result.ok && result.body.ok === true && providerMessageId != null;
        outcomeUnknown = !sent && failedSendMayHaveGone(result);
        if (!sent) log.error(outcomeUnknown ? "send_outcome_unknown" : "send_failed", { channel: "whatsapp", status: result.status, human_id: humanId });
      } else if (channel === "sms") {
        const result = await invokeInternal("sms-send", {
          mode: "template",
          to: human.phone,
          text: message,
          template_name: "booking_confirmed",
          human_id: human.id,
        }, { requestId: log.requestId });
        sent = result.ok && result.body.ok === true;
        outcomeUnknown = !sent && failedSendMayHaveGone(result);
        providerMessageId = (result.body.twilio_sid as string | null) ?? null;
        if (!sent) log.error(outcomeUnknown ? "send_outcome_unknown" : "send_failed", { channel: "sms", status: result.status, human_id: humanId });
      } else {
        const subject = `Booking confirmed — ${dogNames} at Smarter Dog Grooming`;
        sent = await sendEmail(human.email!, subject, message);
      }

      // Update this recipient's pending rows with the outcome.
      const pendingIds = (pendingRows ?? []).map((r: { id: string }) => r.id);
      await supabase
        .from("notification_log")
        .update({
          status: sent ? "sent" : "failed",
          sent_at: sent ? new Date().toISOString() : null,
          provider_message_id: sent ? providerMessageId : null,
          error_message: sent
            ? null
            : outcomeUnknown
            ? unknownOutcomeLogMessage()
            : "Delivery failed — check provider logs",
        })
        .in("id", pendingIds);

      results.push({ human_id: humanId, channel, sent });
    }

    return new Response(
      JSON.stringify({ dogNames, recipients: results }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      },
    );
  } catch (err) {
    log.error("unhandled_error", {}, { err });
    return new Response(
      JSON.stringify({ error: "internal error" }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }
});
