import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { createInternalInvoker } from "../_shared/internalInvoker.ts";
import { bookedOrNullStatusOr, occupyingStatusOr } from "../_shared/salonConstants.ts";
import { isDayClosed } from "../_shared/closedDay.ts";
import { isAuthorizedWebhook } from "../_shared/webhook-auth.ts";
import { buildAllowedOrigins, buildCorsHeaders } from "../_shared/cors.ts";
import { sendEmail } from "../_shared/email.ts";
import { sanitise, formatDateShort as formatDate, formatTime, joinNames } from "../_shared/format.ts";
import { GREETING_FALLBACK, greetingName } from "../_shared/customerName.ts";
import { recipientIdsForBooking, fetchHumansByIds, pickChannel } from "../_shared/recipients.ts";
import { failedSendMayHaveGone, unknownOutcomeLogMessage } from "../_shared/sendOutcome.ts";
import { iosPushEnabled } from "../_shared/apnsChannel.ts";
import { loadDeviceTokensForHuman, sendableDeviceTokens } from "../_shared/deviceTokens.ts";
import { postApnsSend, reminderPushBody, reminderPushConfirmTarget } from "../_shared/reminderPush.ts";
import { HEARTBEAT_MONITORS, sendHeartbeat } from "../_shared/captureFault.ts";
import { createLogger, resolveRequestId } from "../_shared/log.ts";

// ── Environment variables ──────────────────────────────────────────────────
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
const WEBHOOK_SECRET = Deno.env.get("WEBHOOK_SECRET");
// Shared secret for the internal calls to whatsapp-send / sms-send (the
// same project-wide secret those functions already check). WhatsApp +
// SMS reminders go OUT through those functions now (not Twilio direct)
// so they land in the staff inbox with a delivery status.
const SEND_INTERNAL_SECRET = Deno.env.get("SEND_INTERNAL_SECRET") ?? "";
// RESEND_API_KEY / EMAIL_FROM are read inside ../_shared/email.ts.

// ── Internal-call helper ────────────────────────────────────────────────────
// Mirrors reminder-send: POST to another edge function, authenticating with
// the service-role JWT + the x-internal-secret header that whatsapp-send /
// sms-send accept for trusted server-to-server callers.
const invokeInternal = createInternalInvoker({
  supabaseUrl: SUPABASE_URL,
  serviceRoleKey: SUPABASE_SERVICE_ROLE_KEY,
  internalSecret: SEND_INTERNAL_SECRET,
});

// Current hour (0–23) in Europe/London, used to land the cron's 3pm-UK
// send despite pg_cron being UTC-only (see the at_hour_uk gate below).
function londonHourNow(): number {
  const formatted = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/London",
    hour: "numeric",
    hour12: false,
  }).format(new Date());
  return parseInt(formatted, 10);
}

// CORS — only for the staff-JWT path (the cron call sends no Origin
// header). Same allowlist pattern as whatsapp-send.
const ALLOWED_ORIGINS = buildAllowedOrigins("NOTIFY_REMINDER_ALLOWED_ORIGINS");

const corsFor = (req: Request) => buildCorsHeaders(req, ALLOWED_ORIGINS);

// ── Helpers ────────────────────────────────────────────────────────────────

/** Tomorrow's date as a YYYY-MM-DD string */
function tomorrowDateString(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split("T")[0];
}

// ── Types ──────────────────────────────────────────────────────────────────

// A booking enriched with its dog's name + owner (human_id), resolved via
// the bookings → dogs FK so we can group per customer without a second
// round trip per dog.
interface EnrichedBooking {
  id: string;
  booking_date: string;
  slot: string;
  service: string;
  dog_id: string;
  dog_name: string;
  human_id: string;
  group_id: string | null;
  visit_id: string | null;
  status: string | null;
  notify_human_ids: string[] | null;
}

// Raw shape of a bookings row with an embedded dog select. PostgREST
// returns a to-one embed as an object, but we tolerate the array form too.
interface RawBookingRow {
  id: string;
  booking_date: string;
  slot: string;
  service: string;
  dog_id: string;
  group_id: string | null;
  visit_id?: string | null;
  status?: string | null;
  notify_human_ids: string[] | null;
  dogs: { human_id: string; name: string } | { human_id: string; name: string }[] | null;
}

function toEnriched(rows: RawBookingRow[]): EnrichedBooking[] {
  const out: EnrichedBooking[] = [];
  for (const r of rows) {
    const dog = Array.isArray(r.dogs) ? r.dogs[0] : r.dogs;
    if (!dog?.human_id) continue; // orphaned booking (dog deleted) — can't remind
    out.push({
      id: r.id,
      booking_date: r.booking_date,
      slot: r.slot,
      service: r.service,
      dog_id: r.dog_id,
      dog_name: dog.name,
      human_id: dog.human_id,
      group_id: r.group_id ?? null,
      visit_id: r.visit_id ?? null,
      status: r.status ?? null,
      notify_human_ids: r.notify_human_ids ?? null,
    });
  }
  return out;
}

// ── Group by (human_id, booking_date) — one reminder per customer per day ──

function groupByCustomerDay(rows: EnrichedBooking[]): Map<string, EnrichedBooking[]> {
  const groups = new Map<string, EnrichedBooking[]>();
  for (const r of rows) {
    const key = `${r.human_id}|${r.booking_date}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(r);
  }
  return groups;
}

// Build the reminder wording for a set of a customer's bookings on one day.
// Split out so each recipient (owner + chosen trusted humans) is reminded about
// exactly the bookings that list them. Tight — single GSM-7 segment where
// possible, no emoji/em-dash. appointmentWhen feeds the {{appointment_when}}
// slot of the Meta template appointment_reminder_v1 (must read after "for").
function buildReminder(
  rows: EnrichedBooking[],
  firstName: string,
  bookingDate: string,
): { message: string; appointmentWhen: string; dogNames: string; isPlural: boolean } {
  const dogMap = new Map<string, { name: string; slot: string }>();
  for (const r of rows) {
    const existing = dogMap.get(r.dog_id);
    if (!existing || r.slot < existing.slot) {
      dogMap.set(r.dog_id, { name: r.dog_name, slot: r.slot });
    }
  }
  const uniqueDogs = [...dogMap.values()].sort((a, b) => a.slot.localeCompare(b.slot));
  const dogNames = joinNames(uniqueDogs.map((d) => sanitise(d.name)));
  const isPlural = uniqueDogs.length > 1;
  const dateFormatted = formatDate(bookingDate);
  const slots = [...new Set(rows.map((r) => r.slot))].sort();
  const services = [...new Set(rows.map((r) => r.service))];

  let message: string;
  let appointmentWhen: string;
  if (slots.length === 1 && services.length === 1) {
    // Common case (incl. multi-dog at the same slot).
    const timeFormatted = formatTime(slots[0]);
    message =
      `Hi ${firstName}, just a reminder ${dogNames} ${isPlural ? "are" : "is"} booked in for a ${services[0]} ` +
      `tomorrow (${dateFormatted}) at ${timeFormatted}. See you then!`;
    appointmentWhen = `${dateFormatted} at ${timeFormatted}`;
  } else if (slots.length === 1) {
    // Same time, different services — stay generic so we never name the wrong
    // service for a dog.
    const timeFormatted = formatTime(slots[0]);
    message =
      `Hi ${firstName}, just a reminder ${dogNames} ${isPlural ? "are" : "is"} booked in ` +
      `tomorrow (${dateFormatted}) at ${timeFormatted}. See you then!`;
    appointmentWhen = `${dateFormatted} at ${timeFormatted}`;
  } else {
    // Dogs at different times — list each dog with its own time.
    const perDog = joinNames(
      uniqueDogs.map((d) => `${sanitise(d.name)} at ${formatTime(d.slot)}`),
    );
    message =
      `Hi ${firstName}, just a reminder about your bookings ` +
      `tomorrow (${dateFormatted}): ${perDog}. See you then!`;
    appointmentWhen = `${dateFormatted} (${perDog})`;
  }
  return { message, appointmentWhen, dogNames, isPlural };
}

// ── Main handler ───────────────────────────────────────────────────────────

serve(async (req) => {
  // AE-06: structured, allowlisted logging; the request id is passed on to
  // whatsapp-send / sms-send so one reminder can be followed across functions.
  const log = createLogger("notify-booking-reminder", resolveRequestId(req.headers.get("x-request-id")));
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsFor(req) });
  }

  try {
    // 0. Auth — two paths:
    //    (a) cron / pg_net trigger: Authorization: Bearer <WEBHOOK_SECRET>
    //    (b) staff dashboard: Authorization: Bearer <JWT> + is_staff()
    //
    // Path (b) was added so the dashboard's "Tomorrow's reminders"
    // panel can fire a one-shot reminder for a single booking
    // without needing to share the WEBHOOK_SECRET with the browser.
    let authedAsStaff = false;
    const cronAuthed =
      !!WEBHOOK_SECRET && isAuthorizedWebhook(req.headers.get("Authorization"), WEBHOOK_SECRET);

    if (!cronAuthed) {
      const authHeader = req.headers.get("authorization");
      if (!authHeader) {
        return new Response("Unauthorized", { status: 401, headers: corsFor(req) });
      }
      const userClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
        global: { headers: { Authorization: authHeader } },
      });
      const { data: userRes, error: userErr } = await userClient.auth.getUser();
      if (userErr || !userRes?.user) {
        return new Response("Unauthorized", { status: 401, headers: corsFor(req) });
      }
      const { data: staffCheck } = await userClient.rpc("is_staff");
      if (!staffCheck) {
        return new Response("Forbidden", { status: 403, headers: corsFor(req) });
      }
      authedAsStaff = true;
    }

    // Optional body — staff path can pass { booking_id } to send a
    // reminder for that booking's customer. The function expands it to
    // every dog the customer has booked that day and sends ONE combined
    // reminder. The cron path sends no body.
    let body: { booking_id?: string; at_hour_uk?: number } = {};
    if (req.body) {
      try { body = await req.json(); } catch { body = {}; }
    }
    const singleBookingId = typeof body.booking_id === "string" ? body.booking_id : null;

    // UK-hour gate (cron only). pg_cron is UTC-only, so each pass is
    // scheduled at two UTC hours with the intended Europe/London hour in
    // at_hour_uk; only the invocation that lands on that London hour sends,
    // the other returns here. Two passes run: 15:00 (at_hour_uk=15, fired
    // 14:00 + 15:00 UTC) and a late 19:00 pass (at_hour_uk=19, fired
    // 18:00 + 19:00 UTC) that catches bookings created or rescheduled onto
    // tomorrow after the first run — the dedupe in step 6 skips anyone
    // already reminded. Staff/manual calls never pass at_hour_uk, so
    // they're unaffected (and a single-booking send is never gated).
    if (typeof body.at_hour_uk === "number" && !singleBookingId) {
      const hour = londonHourNow();
      if (hour !== body.at_hour_uk) {
        return new Response(
          `Skipped: London hour ${hour} != scheduled ${body.at_hour_uk}`,
          { status: 200, headers: corsFor(req) },
        );
      }
    }

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    // Daily heartbeat (AE-06 step 4): a scheduled run that reached its work
    // tells Sentry it is alive, so a silent outage is noticed. Cron runs only;
    // dormant unless SENTRY_DSN_EDGE is set; never throws.
    const beat = () =>
      cronAuthed && !singleBookingId
        ? sendHeartbeat(HEARTBEAT_MONITORS.dailyBookingReminder)
        : Promise.resolve("skipped" as const);

    // 1. Build the list of bookings to remind, each enriched with its dog
    //    name + owner (human_id) via the bookings → dogs FK. We group on
    //    (human_id, booking_date) so a customer with several dogs that day
    //    gets ONE combined reminder. group_id is unreliable for this —
    //    dogs booked in separate sessions share no group_id.
    let enriched: EnrichedBooking[] = [];

    if (singleBookingId) {
      // Staff path: resolve the anchor booking, then gather every active
      // booking this customer has on the same day.
      const { data: anchor, error: anchorErr } = await supabase
        .from("bookings")
        .select("id, booking_date, slot, service, group_id, visit_id, status, dog_id, dogs(human_id, name)")
        .eq("id", singleBookingId)
        .maybeSingle();
      if (anchorErr || !anchor) {
        return new Response(
          JSON.stringify({ error: "booking not found" }),
          { status: 404, headers: { ...corsFor(req), "Content-Type": "application/json" } },
        );
      }
      // Both terminal statuses: a no-show must not be reminded either.
      // NULL is Booked (booking_occupies_seat) and is still reminded.
      if (anchor.status === "Cancelled" || anchor.status === "No-show") {
        return new Response(
          JSON.stringify({ error: "booking is cancelled — won't remind" }),
          { status: 422, headers: { ...corsFor(req), "Content-Type": "application/json" } },
        );
      }
      const anchorDog = Array.isArray(anchor.dogs) ? anchor.dogs[0] : anchor.dogs;
      const anchorHumanId = anchorDog?.human_id ?? null;
      if (!anchorHumanId) {
        return new Response(
          JSON.stringify({ error: "booking has no linked customer — can't remind" }),
          { status: 422, headers: { ...corsFor(req), "Content-Type": "application/json" } },
        );
      }
      // Closing a day moves nothing, so the booking is still here. Don't tell
      // the customer to come in on a day the salon is closed.
      if (await isDayClosed(supabase, anchor.booking_date)) {
        return new Response(
          JSON.stringify({ error: "salon is closed that day — reopen the day first if this booking should still be reminded" }),
          { status: 422, headers: { ...corsFor(req), "Content-Type": "application/json" } },
        );
      }
      // Filter on the embedded relationship (dogs!inner) to fetch only this
      // customer's bookings for the day, each row already carrying its dog name.
      const { data: rows, error: gatherErr } = await supabase
        .from("bookings")
        .select("id, booking_date, slot, service, group_id, visit_id, status, notify_human_ids, dog_id, dogs!inner(human_id, name)")
        .eq("booking_date", anchor.booking_date)
        .eq("dogs.human_id", anchorHumanId)
        .or(occupyingStatusOr());
      if (gatherErr) {
        log.error("day_gather_failed", { code: gatherErr.code }, { err: gatherErr });
        return new Response("Bookings query failed", { status: 500, headers: corsFor(req) });
      }
      enriched = toEnriched((rows ?? []) as RawBookingRow[]);
    } else {
      // Cron path: tomorrow's Booked rows, grouped per customer. NULL status
      // is Booked (booking_occupies_seat). Equality drops it; the `or` keeps
      // it and still leaves every other status out.
      const tomorrow = tomorrowDateString();
      // A closed day keeps its bookings until staff rearrange them, so skip
      // the whole pass rather than remind customers to come in.
      if (await isDayClosed(supabase, tomorrow)) {
        console.log(`Skipped: salon is closed on ${tomorrow}, no reminders sent`);
        await beat();
        return new Response(
          `Skipped: salon is closed on ${tomorrow}`,
          { status: 200, headers: corsFor(req) },
        );
      }
      const { data: rows, error: cronErr } = await supabase
        .from("bookings")
        .select("id, booking_date, slot, service, group_id, visit_id, status, notify_human_ids, dog_id, dogs!inner(human_id, name)")
        .eq("booking_date", tomorrow)
        .or(bookedOrNullStatusOr());
      if (cronErr) {
        log.error("bookings_query_failed", { code: cronErr.code }, { err: cronErr });
        return new Response("Bookings query failed", { status: 500, headers: corsFor(req) });
      }
      enriched = toEnriched((rows ?? []) as RawBookingRow[]);
    }

    if (enriched.length === 0) {
      const message = singleBookingId
        ? "Booking not eligible for reminder"
        : "No bookings to remind for tomorrow";
      await beat();
      return new Response(message, { status: 200, headers: corsFor(req) });
    }

    // 2. Group by (human_id, booking_date) — one message per customer per day.
    const groups = groupByCustomerDay(enriched);

    const results: Array<{ groupKey: string; human_id?: string; success: boolean; channel?: string }> = [];

    for (const [groupKey, groupRows] of groups) {
      const ownerId = groupRows[0].human_id;
      const bookingDate = groupRows[0].booking_date;

      // 3. Recipients = union of each booking's notify list (the dog owner is
      //    the default when a booking has no explicit notify_human_ids). Each
      //    recipient is reminded about exactly the bookings that list them.
      const recipientIds = Array.from(
        new Set(groupRows.flatMap((r) => recipientIdsForBooking(r.notify_human_ids, ownerId))),
      );
      const humansById = await fetchHumansByIds(supabase, recipientIds);

      for (const humanId of recipientIds) {
        const human = humansById.get(humanId);
        if (!human) {
          log.error("human_lookup_failed", { human_id: humanId });
          results.push({ groupKey, human_id: humanId, success: false });
          continue;
        }

        const rows = groupRows.filter((r) =>
          recipientIdsForBooking(r.notify_human_ids, ownerId).includes(humanId),
        );
        if (rows.length === 0) continue;

        // 4. Channel preference. With IOS_PUSH_ENABLED on, a customer who has
        //    opened the iPhone app in the last 14 days (and left notifications
        //    on) gets a push instead of WhatsApp. The flag defaults off, and
        //    then this is exactly WhatsApp → SMS → email.
        const pushOn = iosPushEnabled(Deno.env.get("IOS_PUSH_ENABLED"));
        const apnsTokens = pushOn
          ? sendableDeviceTokens(await loadDeviceTokensForHuman(supabase, human.id), new Date())
          : [];
        let channel = apnsTokens.length > 0
          ? pickChannel(human, { apns: true })
          : pickChannel(human);
        if (!channel) {
          console.warn(`No contact method (or all opted out) for human ${humanId} — skipping reminder`);
          results.push({ groupKey, human_id: humanId, success: false });
          continue;
        }

        // 5. Build this recipient's message from their bookings only.
        const firstName = sanitise(greetingName(human.name)) || GREETING_FALLBACK;
        const { message, appointmentWhen, dogNames, isPlural } = buildReminder(
          rows,
          firstName,
          bookingDate,
        );

        // 6. IDEMPOTENCY: one pending row per booking for THIS recipient. The
        //    unique index (booking_id, trigger_type, human_id) WHERE status IN
        //    ('pending','sent') means a re-run where this recipient already has
        //    a pending/sent reminder for these bookings fails with 23505 — we
        //    skip them; other recipients keep their own rows.
        const pendingEntries = rows.map((r) => ({
          booking_id: r.id,
          group_id: r.group_id ?? null,
          human_id: human.id,
          channel,
          trigger_type: "reminder",
          status: "pending",
          // Stored up front so the SMS-fallback job can resend the exact wording
          // even if this WhatsApp send later fails to deliver.
          message_text: message,
        }));

        const { data: pendingRows, error: pendingError } = await supabase
          .from("notification_log")
          .insert(pendingEntries)
          .select("id");

        if (pendingError) {
          if (pendingError.code === "23505") {
            // Already reminded this recipient for these bookings — skip silently.
            results.push({ groupKey, human_id: humanId, success: true, channel: "skipped (duplicate)" });
            continue;
          }
          log.error("pending_log_insert_failed", { code: pendingError.code, human_id: humanId }, { err: pendingError });
          results.push({ groupKey, human_id: humanId, success: false });
          continue;
        }

        const pendingIds = (pendingRows ?? []).map((r: { id: string }) => r.id);

        // 7. Send. WhatsApp via the Meta template (records to the inbox with a
        //    meta_message_id so staff see delivery status, and an undelivered
        //    send can be chased by SMS). SMS via sms-send (also inbox-recorded).
        //    Email stays direct via Resend (_shared/email.ts).
        let sent = false;
        // A send that may have gone out but was never confirmed. Logged with a
        // marker so the hourly SMS chase does not text a customer whose
        // WhatsApp may have arrived (_shared/sendOutcome.ts).
        let outcomeUnknown = false;
        let providerMessageId: string | null = null;
        if (channel === "apns") {
          const pushBody = reminderPushBody({ message });
          // Confirm is offered only to the dog's owner (confirm_customer_booking
          // authorises the owner alone, so a trusted contact's tap could only
          // fail) and only when the reminder covers one visit.
          const bookingId = humanId === ownerId ? reminderPushConfirmTarget(rows) : null;
          const push = pushBody
            ? await postApnsSend({
              supabaseUrl: SUPABASE_URL,
              serviceRoleKey: SUPABASE_SERVICE_ROLE_KEY,
              internalSecret: SEND_INTERNAL_SECRET,
              tokens: apnsTokens.map((row) => ({
                id: row.id,
                apns_token: row.apns_token,
                environment: row.environment === "sandbox" ? "sandbox" : "production",
                bundle_id: row.bundle_id,
              })),
              body: pushBody,
              collapseId: `reminder-${human.id}-${bookingDate}`,
              bookingId,
            })
            : { sent: false, providerId: null, outcomeUnknown: false, fallback: true };
          if (push.sent) {
            sent = true;
            providerMessageId = push.providerId;
          } else if (push.fallback) {
            const fallback = pickChannel(human);
            if (fallback) {
              channel = fallback;
              await supabase.from("notification_log").update({ channel }).in("id", pendingIds);
            }
          } else {
            outcomeUnknown = true;
          }
        }
        if (!sent && channel === "whatsapp") {
          const result = await invokeInternal("whatsapp-send", {
            mode: "template",
            to: human.phone,
            template_name: "appointment_reminder_v1",
            language: "en_GB",
            params: [firstName, dogNames, appointmentWhen],
            human_id: human.id,
          }, { requestId: log.requestId });
          providerMessageId = (result.body.meta_message_id as string | null) ?? null;
          // A null meta_message_id means whatsapp-send returned ok but Meta
          // produced no message — treat as a failure, not a silent 'sent'.
          sent = result.ok && result.body.ok === true && providerMessageId != null;
          outcomeUnknown = !sent && failedSendMayHaveGone(result);
          if (!sent) {
            log.error(outcomeUnknown ? "send_outcome_unknown" : "send_failed", { channel: "whatsapp", status: result.status, human_id: humanId });
          }
        } else if (!sent && channel === "sms") {
          const result = await invokeInternal("sms-send", {
            mode: "template",
            to: human.phone,
            text: message,
            template_name: "appointment_reminder",
            human_id: human.id,
          }, { requestId: log.requestId });
          sent = result.ok && result.body.ok === true;
          outcomeUnknown = !sent && failedSendMayHaveGone(result);
          providerMessageId = (result.body.twilio_sid as string | null) ?? null;
          if (!sent) {
            log.error(outcomeUnknown ? "send_outcome_unknown" : "send_failed", { channel: "sms", status: result.status, human_id: humanId });
          }
        } else if (!sent && channel === "email") {
          const subject = `Reminder — ${dogNames} ${isPlural ? "are" : "is"} booked in tomorrow at Smarter Dog Grooming`;
          // channel==='email' is only chosen when the recipient has an email.
          sent = await sendEmail(human.email!, subject, message);
        }

        // 8. Update the pending rows with the outcome. provider_message_id links
        //    the WhatsApp send to its whatsapp_messages delivery status for the
        //    SMS-fallback job.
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

        results.push({ groupKey, human_id: humanId, success: sent, channel });
      }
    }

    await beat();
    return new Response(
      JSON.stringify({
        mode: singleBookingId ? "single" : "cron",
        booking_id: singleBookingId,
        groups: results.length,
        results,
        authed_as_staff: authedAsStaff,
      }),
      {
        status: 200,
        headers: { ...corsFor(req), "Content-Type": "application/json" },
      },
    );
  } catch (err) {
    log.error("unhandled_error", {}, { err });
    return new Response(
      JSON.stringify({ error: "internal error" }),
      { status: 500, headers: { ...corsFor(req), "Content-Type": "application/json" } },
    );
  }
});
