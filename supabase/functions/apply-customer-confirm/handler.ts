// ============================================================
// supabase/functions/apply-customer-confirm/handler.ts
//
// Handles a customer's [Yes] / [No, change] tap on a Meta interactive
// button sent by whatsapp-send (confirm_buttons mode).
//
// Called internally by whatsapp-agent when it detects a button_reply
// event with id matching `<booking_action_id>:yes|no`.
//
// On Yes: re-checks availability (catches races since the agent built
//         context), runs the booking action via apply_whatsapp_booking_action
//         on this function's service-role client. Confirmed state selects
//         the autonomous booking source (whatsapp_ai_auto).
// On No:  transitions to rejected_by_customer, agent re-engages next turn.
//
// Idempotent: re-tapping does nothing destructive.
// TTL:       awaiting_customer_confirm older than 24h transitions to
//            rejected_by_customer with reason='expired'.
// ============================================================

import { createClient, SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2";
import { timingSafeEqualHeader } from "../_shared/webhook-auth.ts";
import { isManageActionBlocked, visitStartInstant } from "../_shared/manageBooking.ts";
import { raiseFollowUpTodo } from "../_shared/staffFollowUp.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const INTERNAL_SECRET = Deno.env.get("APPLY_CONFIRM_INTERNAL_SECRET")!;
const SEND_INTERNAL_SECRET = Deno.env.get("SEND_INTERNAL_SECRET") ?? "";
const WHATSAPP_SEND_URL =
  Deno.env.get("WHATSAPP_SEND_URL") ?? `${SUPABASE_URL}/functions/v1/whatsapp-send`;

const MOVABLE_BOOKING_STATUSES = ["Booked", "Reconfirmed"] as const;

function isMovableBookingStatus(status: unknown): boolean {
  return typeof status === "string" && (MOVABLE_BOOKING_STATUSES as readonly string[]).includes(status);
}

interface ConfirmInput {
  booking_action_id: string;
  choice: "yes" | "no";
  // Required: the conversation the button_reply came from. The action MUST
  // belong to it, so a customer can't craft a button payload with another
  // customer's action id. The sole caller (whatsapp-agent) always sends it.
  caller_conversation_id: string;
}

/** Returns whether whatsapp-send accepted the message (not that it was delivered). */
async function sendAckText(conversation_id: string, text: string): Promise<boolean> {
  if (!SEND_INTERNAL_SECRET) return false;
  try {
    const res = await fetch(WHATSAPP_SEND_URL, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-internal-secret": SEND_INTERNAL_SECRET,
      },
      body: JSON.stringify({
        mode: "manual",
        ai_initiated: true,
        conversation_id,
        text,
      }),
    });
    if (!res.ok) console.warn(`sendAckText: whatsapp-send returned ${res.status}`);
    return res.ok;
  } catch (err) {
    console.warn("sendAckText failed (non-fatal):", err);
    return false;
  }
}

async function fetchDogName(
  supabase: SupabaseClient,
  dogId: string | undefined,
): Promise<string | null> {
  if (!dogId) return null;
  const { data, error } = await supabase
    .from("dogs")
    .select("name")
    .eq("id", dogId)
    .maybeSingle();
  if (error) {
    console.warn(`fetchDogName(${dogId}) failed (non-fatal):`, error.message);
    return null;
  }
  return data?.name ?? null;
}

function formatBookingSummary(
  payload: Record<string, unknown>,
  dogName: string | null,
): string {
  const date = payload.booking_date as string;
  const slot = payload.slot as string;
  const service = payload.service as string;
  const serviceLabel: Record<string, string> = {
    "full-groom": "full groom",
    "bath-and-brush": "bath & brush",
    "bath-and-deshed": "bath & deshed",
    "puppy-groom": "puppy groom",
  };
  const label = serviceLabel[service] ?? service;
  const formattedDate = new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    timeZone: "UTC",
  });
  // "Mon 18 May at 09:30 for Alfie's full groom" when we have a dog name,
  // a generic dash form otherwise.
  if (dogName) {
    return `${formattedDate} at ${slot} for ${dogName}'s ${label}`;
  }
  return `${formattedDate} at ${slot} — ${label}`;
}

// Substrings of the validate_booking_capacity trigger's exception messages
// (migration 20260331083432_capacity_trigger.sql). When the RPC fails with
// one of these, the slot has been taken since the agent built context —
// we surface the "slot just went" UX instead of the generic staff fallback.
const CAPACITY_ERROR_HINTS = [
  "Not enough capacity",
  "fills this slot",
  "share this slot",
  "back-to-back large dogs",
  "13:00 is closed",
  "must be empty",
  "must have 0-1 seats used",
];

const CAPACITY_DETAIL_CODES = new Set([
  "capacity_2_2_1",
  "daily_cap",
  "slot_full",
  "seat_blocked",
  "large_dog_ineligible",
  "customer_slot_blocked",
]);

function isCapacityError(message: string, details?: string | null): boolean {
  const code = (details ?? "").trim();
  if (code && CAPACITY_DETAIL_CODES.has(code)) return true;
  const lower = message.toLowerCase();
  return CAPACITY_ERROR_HINTS.some((hint) => lower.includes(hint.toLowerCase()));
}

// validate_booking_calendar (migration 20260615160000) raises these P0001
// messages when a (re)schedule lands on a closed/blocked/past day or an
// invalid slot; the bookings_one_active_per_dog_slot unique index raises a
// 23505 duplicate-key on a same-dog double-book. Like capacity errors, these
// all mean "that slot isn't bookable" — a graceful customer rejection rather
// than an unhandled 500 that strands the action at state='confirmed'.
const CALENDAR_CONFLICT_HINTS = [
  "salon is closed",
  "time slot is closed",
  "invalid slot",
  "date in the past",
  "duplicate key",
  "bookings_one_active_per_dog_slot",
];

const CALENDAR_DETAIL_CODES = new Set([
  "calendar_closed",
  "past_date",
  "past_cutoff",
  "double_booked",
  "unavailable",
]);

function isCalendarOrConflictError(message: string, details?: string | null): boolean {
  const code = (details ?? "").trim();
  if (code && CALENDAR_DETAIL_CODES.has(code)) return true;
  const lower = message.toLowerCase();
  return CALENDAR_CONFLICT_HINTS.some((hint) => lower.includes(hint));
}

// Defence-in-depth: confirm the booking we're about to mutate belongs to the
// same customer as the action's conversation. The action row's booking id
// comes from the agent's per-customer context, but this is the independent
// backstop in case a row ever carries a foreign booking id. Mirrors the
// equality guard whatsapp-agent applies at propose time — only enforced when
// both owners are known (an unknown owner can't be proven foreign).
async function ownsBooking(
  supabase: SupabaseClient,
  conversationId: string,
  bookingHumanId: string | null,
): Promise<boolean> {
  const { data: convo } = await supabase
    .from("whatsapp_conversations")
    .select("human_id")
    .eq("id", conversationId)
    .maybeSingle();
  const actionHumanId = convo?.human_id ?? null;
  if (actionHumanId && bookingHumanId && actionHumanId !== bookingHumanId) {
    return false;
  }
  return true;
}

// Exported so the auth-gate tests can drive the handler as a function.
// index.ts wraps this in serve() — the whatsapp-agent shim pattern — because
// importing a module that calls serve() starts an HTTP server, which is why
// these handlers were untestable before the split.
export async function handleApplyCustomerConfirm(req: Request): Promise<Response> {
  if (req.method !== "POST") {
    return new Response("method not allowed", { status: 405 });
  }
  if (!timingSafeEqualHeader(req.headers.get("x-internal-secret"), INTERNAL_SECRET)) {
    return new Response("unauthorized", { status: 401 });
  }

  let input: ConfirmInput;
  try {
    input = await req.json();
  } catch {
    return new Response("bad json", { status: 400 });
  }
  if (!input.booking_action_id || (input.choice !== "yes" && input.choice !== "no")) {
    return new Response("missing or invalid fields", { status: 400 });
  }

  const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

  const { data: action, error: actionErr } = await supabase
    .from("whatsapp_booking_actions")
    .select("id, conversation_id, action, payload, state, customer_confirm_expires_at, target_booking_id")
    .eq("id", input.booking_action_id)
    .single();

  if (actionErr || !action) {
    return new Response("action not found", { status: 404 });
  }

  // Ownership check: the caller MUST prove which conversation the button_reply
  // came from, and the action MUST belong to it — stops a customer crafting a
  // button_reply for someone else's action UUID. The sole caller
  // (whatsapp-agent) always sends caller_conversation_id.
  if (input.caller_conversation_id == null) {
    return new Response("missing caller_conversation_id", { status: 400 });
  }
  if (input.caller_conversation_id !== action.conversation_id) {
    console.warn(
      `apply-customer-confirm: caller ${input.caller_conversation_id} does not own action ${action.id} (owner: ${action.conversation_id})`,
    );
    // Return 404 rather than 403 to avoid disclosing that the id exists.
    return new Response("action not found", { status: 404 });
  }

  // Idempotency: only act on actions still awaiting customer confirmation.
  if (action.state !== "awaiting_customer_confirm") {
    return new Response(`already ${action.state}`, { status: 200 });
  }

  // TTL: expire stale awaiting_customer_confirm rows.
  if (action.customer_confirm_expires_at && new Date(action.customer_confirm_expires_at) < new Date()) {
    const { data: expiredRows } = await supabase
      .from("whatsapp_booking_actions")
      .update({ state: "rejected_by_customer", rejection_reason: "expired" })
      .eq("id", action.id)
      .eq("state", "awaiting_customer_confirm")
      .select("id");
    if (!expiredRows || expiredRows.length === 0) {
      // Lost the race: someone else transitioned the row first. Don't
      // double-fire the ack — the winning caller's response covers it.
      console.warn(`apply-customer-confirm: action ${action.id} TTL transition skipped (raced)`);
      return new Response("already_processed", { status: 200 });
    }
    // A late "No" is still a no: the action is expired above and nothing else
    // happens, exactly as for an on-time No (no ack, no staff hand-off).
    if (input.choice === "no") {
      return new Response("expired", { status: 200 });
    }
    // A late "Yes" is a dead end: hand it to the team rather than sending the
    // customer round again, and put it on the staff to-do list so that is true.
    const replied = await sendAckText(
      action.conversation_id,
      "Sorry, that confirmation timed out. I've passed it to the team and they'll sort it with you here. 🎓🐶❤️ X",
    );
    const { data: convo, error: convoErr } = await supabase
      .from("whatsapp_conversations")
      .select("human_id")
      .eq("id", action.conversation_id)
      .maybeSingle();
    if (convoErr) {
      // The customer has just been promised the team will follow up; make a
      // missing to-do visible in the logs rather than skipping it silently.
      console.error(
        `apply-customer-confirm: conversation lookup failed for action ${action.id}; follow-up to-do not created:`,
        convoErr.message,
      );
    }
    await raiseFollowUpTodo(supabase, (convo as { human_id?: string | null } | null)?.human_id, "confirm_expired", {
      reply: replied ? "sent" : "unconfirmed",
    });
    return new Response("expired", { status: 200 });
  }

  if (input.choice === "no") {
    const { data: rejectedRows } = await supabase
      .from("whatsapp_booking_actions")
      .update({ state: "rejected_by_customer", rejection_reason: "customer_no" })
      .eq("id", action.id)
      .eq("state", "awaiting_customer_confirm")
      .select("id");
    if (!rejectedRows || rejectedRows.length === 0) {
      console.warn(`apply-customer-confirm: action ${action.id} No transition skipped (raced)`);
      return new Response("already_processed", { status: 200 });
    }
    // No ack here — the agent will re-engage on the next inbound turn.
    return new Response("rejected by customer", { status: 200 });
  }

  // choice === 'yes' — run the action
  try {
    if (action.action === "create") {
      // Capacity is enforced by validate_booking_capacity (BEFORE INSERT on
      // bookings — migration 20260331083432). We don't pre-check here:
      //   - The trigger is the canonical gate (multi-seat slots via
      //     get_max_seats_for_slot, large-dog rules, back-to-back rules).
      //   - Any pre-check has a TOCTOU race against the actual INSERT.
      // We catch the trigger's exception below and surface a "slot just
      // went" ack on capacity-style failures.
      //
      // Optimistic-lock transition to 'confirmed' so
      // apply_whatsapp_booking_action records the autonomous path
      // (bookings.source = 'whatsapp_ai_auto'). This client is the service
      // role, which is one of the two callers the RPC allows.
      const { data: confirmedRows } = await supabase
        .from("whatsapp_booking_actions")
        .update({ state: "confirmed", decided_at: new Date().toISOString() })
        .eq("id", action.id)
        .eq("state", "awaiting_customer_confirm")
        .select("id");
      if (!confirmedRows || confirmedRows.length === 0) {
        // Lost the race: another caller already moved this past
        // awaiting_customer_confirm. No-op (idempotent).
        console.warn(`apply-customer-confirm: action ${action.id} confirm transition skipped (raced)`);
        return new Response("already_processed", { status: 200 });
      }

      const { error: applyErr } = await supabase.rpc(
        "apply_whatsapp_booking_action",
        { p_action_id: action.id },
      );
      if (applyErr) {
        const msg = applyErr.message;
        // Concurrent-retry case: another caller already applied. The
        // apply_whatsapp_booking_action function raises this when state
        // is no longer pending or confirmed. Idempotent no-op, clean log.
        if (msg.includes("not pending or confirmed")) {
          console.warn(`apply-customer-confirm: action ${action.id} already applied (retry)`);
          return new Response("already_applied", { status: 200 });
        }
        // Capacity gone: slot filled between context-build and apply. Send
        // a "slot just went" ack so the customer gets a coherent UX, not
        // silent staff-queue handoff.
        if (isCapacityError(msg, applyErr.details)) {
          await supabase
            .from("whatsapp_booking_actions")
            .update({
              state: "rejected_by_customer",
              rejection_reason: `capacity_gone: ${msg}`.slice(0, 500),
            })
            .eq("id", action.id)
            .eq("state", "confirmed");
          await sendAckText(
            action.conversation_id,
            "Ah, that slot just went — let me check what else is open. 🎓🐶❤️ X",
          );
          return new Response("slot_gone", { status: 200 });
        }
        // Closed/blocked/past day or a same-dog double-book (the calendar +
        // uniqueness guards). Reject gracefully rather than 500 + stranding
        // the action at 'confirmed'.
        if (isCalendarOrConflictError(msg, applyErr.details)) {
          await supabase
            .from("whatsapp_booking_actions")
            .update({
              state: "rejected_by_customer",
              rejection_reason: `unbookable_slot: ${msg}`.slice(0, 500),
            })
            .eq("id", action.id)
            .eq("state", "confirmed");
          await sendAckText(
            action.conversation_id,
            "Ah, that slot's not available — let me check what else is open. 🎓🐶❤️ X",
          );
          return new Response("slot_unavailable", { status: 200 });
        }
        // Anything else: real failure — fall through to the catch's
        // staff-queue fallback so the lead isn't lost.
        throw new Error(msg);
      }

      const dogName = await fetchDogName(supabase, action.payload?.dog_id as string | undefined);
      const summary = formatBookingSummary(action.payload, dogName);
      await sendAckText(
        action.conversation_id,
        `You're booked in ✓ ${summary}. See you then! 🎓🐶❤️ X`,
      );
      return new Response("auto_applied", { status: 200 });
    }

    if (action.action === "reschedule") {
      const newDate = action.payload.new_date as string | undefined;
      const newSlot = action.payload.new_slot as string | undefined;
      // Action row may carry the booking id either on target_booking_id
      // (the structured column) or on payload.old_booking_id (the
      // round-trip from Claude). Prefer the structured column.
      const oldBookingId =
        (action.target_booking_id as string | null) ??
        (action.payload.old_booking_id as string | undefined) ??
        null;

      if (!oldBookingId || !newDate || !newSlot) {
        throw new Error("reschedule payload missing booking id / new_date / new_slot");
      }

      // Re-fetch the booking — needs to still be in 'Booked' status
      // (post check-in or pick-up the customer cannot move it themselves).
      const { data: existing, error: bookErr } = await supabase
        .from("bookings")
        .select("id, status, booking_date, slot, dog_id, dogs!inner(human_id)")
        .eq("id", oldBookingId)
        .single();
      if (bookErr || !existing) {
        throw new Error(`original booking not found: ${oldBookingId}`);
      }
      // Defence-in-depth: refuse to move a booking that isn't this customer's.
      const reBookingHumanId =
        (existing as { dogs?: { human_id?: string } | null }).dogs?.human_id ?? null;
      if (!(await ownsBooking(supabase, action.conversation_id, reBookingHumanId))) {
        console.error(
          `apply-customer-confirm: reschedule ownership mismatch — action ${action.id} booking ${oldBookingId}`,
        );
        return new Response("action not found", { status: 404 });
      }
      if (!isMovableBookingStatus(existing.status)) {
        const { data: rejectedRows } = await supabase
          .from("whatsapp_booking_actions")
          .update({
            state: "rejected_by_customer",
            rejection_reason: `not_movable_status_${existing.status}`,
          })
          .eq("id", action.id)
          .eq("state", "awaiting_customer_confirm")
          .select("id");
        if (rejectedRows && rejectedRows.length > 0) {
          await sendAckText(
            action.conversation_id,
            "I can't move that booking automatically — one of the team will be in touch shortly. 🎓🐶❤️ X",
          );
        }
        return new Response("not_movable", { status: 200 });
      }

      // Apply-time recency check: even though the AI's propose-time gate
      // requires the ORIGINAL booking to be ≥24h away, the customer can
      // sit on the confirm message for up to 24h before tapping. By then
      // the new slot may be hours away — too tight for staff prep. Block
      // any reschedule whose NEW slot is less than 4 hours from now and
      // hand off to staff instead.
      //
      // Times are stored as local UK clock time (date + "HH:MM"). We
      // interpret them as Europe/London by hardcoding +01:00 (BST). In
      // winter (GMT, +00:00) this treats bookings as 1h earlier than
      // real, which is the conservative direction — we'll reject a few
      // minutes more eagerly, never accept a sub-4h slot incorrectly.
      const APPLY_TIME_MIN_HOURS = 4;
      const newBookingMs = visitStartInstant(newDate, newSlot).getTime();
      const earliestAllowedMs = Date.now() + APPLY_TIME_MIN_HOURS * 60 * 60 * 1000;
      if (Number.isFinite(newBookingMs) && newBookingMs < earliestAllowedMs) {
        const { data: rejectedRows } = await supabase
          .from("whatsapp_booking_actions")
          .update({
            state: "rejected_by_customer",
            rejection_reason: `too_close_at_apply_time_${APPLY_TIME_MIN_HOURS}h`,
          })
          .eq("id", action.id)
          .eq("state", "awaiting_customer_confirm")
          .select("id");
        if (rejectedRows && rejectedRows.length > 0) {
          await sendAckText(
            action.conversation_id,
            "That's getting close to the appointment — one of the team will sort the move shortly. 🎓🐶❤️ X",
          );
        }
        return new Response("too_close", { status: 200 });
      }

      // Optimistic-lock the action transition. From here on, only this
      // caller owns the row.
      const { data: confirmedRows } = await supabase
        .from("whatsapp_booking_actions")
        .update({ state: "confirmed", decided_at: new Date().toISOString() })
        .eq("id", action.id)
        .eq("state", "awaiting_customer_confirm")
        .select("id");
      if (!confirmedRows || confirmedRows.length === 0) {
        console.warn(`apply-customer-confirm: action ${action.id} reschedule confirm transition skipped (raced)`);
        return new Response("already_processed", { status: 200 });
      }

      // Apply the move. The validate_booking_capacity trigger runs on
      // UPDATE and will raise on slot conflicts / capacity rules.
      const { data: updatedRows, error: updateErr } = await supabase
        .from("bookings")
        .update({ booking_date: newDate, slot: newSlot })
        .eq("id", oldBookingId)
        .in("status", [...MOVABLE_BOOKING_STATUSES])
        .select("id");
      if (updateErr) {
        const msg = updateErr.message;
        if (isCapacityError(msg, updateErr.details)) {
          await supabase
            .from("whatsapp_booking_actions")
            .update({
              state: "rejected_by_customer",
              rejection_reason: `capacity_gone: ${msg}`.slice(0, 500),
            })
            .eq("id", action.id)
            .eq("state", "confirmed");
          await sendAckText(
            action.conversation_id,
            "Ah, that new slot just went — let me check what else is open. 🎓🐶❤️ X",
          );
          return new Response("slot_gone", { status: 200 });
        }
        // Closed/blocked/past day or a same-dog double-book (the new calendar
        // + uniqueness guards). Reject gracefully rather than throwing a 500
        // that strands the action at state='confirmed'.
        if (isCalendarOrConflictError(msg, updateErr.details)) {
          await supabase
            .from("whatsapp_booking_actions")
            .update({
              state: "rejected_by_customer",
              rejection_reason: `unbookable_slot: ${msg}`.slice(0, 500),
            })
            .eq("id", action.id)
            .eq("state", "confirmed");
          await sendAckText(
            action.conversation_id,
            "Ah, that slot's not available — let me check what else is open. 🎓🐶❤️ X",
          );
          return new Response("slot_unavailable", { status: 200 });
        }
        throw new Error(msg);
      }
      // Status changed between the fetch and the UPDATE (e.g. groomer
      // checked the dog in on the salon tablet at the same moment the
      // customer tapped Yes). The status='Booked' filter matched zero
      // rows — UPDATE returns no error but didn't apply. Hand off to
      // staff so they can sort it out face-to-face.
      if (!updatedRows || updatedRows.length === 0) {
        await supabase
          .from("whatsapp_booking_actions")
          .update({
            state: "rejected_by_customer",
            rejection_reason: "not_movable_at_apply_time",
          })
          .eq("id", action.id)
          .eq("state", "confirmed");
        await sendAckText(
          action.conversation_id,
          "I can't move that booking automatically — one of the team will be in touch shortly. 🎓🐶❤️ X",
        );
        return new Response("not_movable_at_apply", { status: 200 });
      }

      // Transition the action row to auto_applied. applied_booking_id
      // points at the same booking we moved (no new bookings.id).
      await supabase
        .from("whatsapp_booking_actions")
        .update({
          state: "auto_applied",
          applied_booking_id: oldBookingId,
          applied_at: new Date().toISOString(),
        })
        .eq("id", action.id)
        .eq("state", "confirmed");

      const dogName = await fetchDogName(supabase, existing.dog_id as string | undefined);
      const summary = formatBookingSummary(
        { booking_date: newDate, slot: newSlot, service: "" },
        dogName,
      );
      // formatBookingSummary uses service for the trailing label; when
      // service is empty we strip the dash form and just keep the name.
      // For reschedule we don't change the service — the ack focuses on
      // the new date/slot.
      const cleanedSummary = summary.replace(/ — $/, "").replace(/ for (.+)'s $/, " for $1");
      await sendAckText(
        action.conversation_id,
        `All moved ✓ ${cleanedSummary} (same service as before). 🎓🐶❤️ X`,
      );
      return new Response("rescheduled", { status: 200 });
    }

    if (action.action === "cancel") {
      const oldBookingId =
        (action.target_booking_id as string | null) ??
        (action.payload.old_booking_id as string | undefined) ??
        null;
      // The parser at whatsapp-agent enforces reason >=3 chars at propose
      // time; an empty reason at apply time means the row was authored
      // outside the normal flow. Don't silently fabricate a fallback —
      // throw so it lands in the staff queue for inspection.
      const reason = (action.payload.reason as string | undefined)?.trim();

      if (!oldBookingId) {
        throw new Error("cancel payload missing booking id");
      }
      if (!reason) {
        throw new Error("cancel payload missing reason");
      }

      // Re-fetch the booking. Only 'Booked' status is cancellable
      // autonomously — Checked-in / Ready-for-pick-up bookings are
      // mid-service and need staff to handle (refunds, partial work,
      // etc.).
      const { data: existing, error: bookErr } = await supabase
        .from("bookings")
        .select("id, status, booking_date, slot, dog_id, dogs!inner(human_id)")
        .eq("id", oldBookingId)
        .single();
      if (bookErr || !existing) {
        throw new Error(`original booking not found: ${oldBookingId}`);
      }
      // Defence-in-depth: refuse to cancel a booking that isn't this customer's.
      const caBookingHumanId =
        (existing as { dogs?: { human_id?: string } | null }).dogs?.human_id ?? null;
      if (!(await ownsBooking(supabase, action.conversation_id, caBookingHumanId))) {
        console.error(
          `apply-customer-confirm: cancel ownership mismatch — action ${action.id} booking ${oldBookingId}`,
        );
        return new Response("action not found", { status: 404 });
      }
      if (!isMovableBookingStatus(existing.status)) {
        const { data: rejectedRows } = await supabase
          .from("whatsapp_booking_actions")
          .update({
            state: "rejected_by_customer",
            rejection_reason: `not_cancellable_status_${existing.status}`,
          })
          .eq("id", action.id)
          .eq("state", "awaiting_customer_confirm")
          .select("id");
        if (rejectedRows && rejectedRows.length > 0) {
          await sendAckText(
            action.conversation_id,
            "I can't cancel that one automatically — one of the team will be in touch. 🎓🐶❤️ X",
          );
        }
        return new Response("not_cancellable", { status: 200 });
      }

      // Cancellation is allowed until the visit starts, including old staged actions.
      {
        // Preflight the staged visit start; PostgreSQL checks the current
        // earliest group/date start when applying the cancellation.
        const startIso = action.payload.visit_start_at as string | undefined;
        const start = startIso
          ? new Date(startIso)
          : visitStartInstant(existing.booking_date as string, existing.slot as string);
        if (isManageActionBlocked("cancel", start, new Date())) {
          const { data: blockedRows } = await supabase
            .from("whatsapp_booking_actions")
            .update({ state: "rejected_by_customer", rejection_reason: "appointment_started_at_confirm" })
            .eq("id", action.id)
            .eq("state", "awaiting_customer_confirm")
            .select("id");
          if (blockedRows && blockedRows.length > 0) {
            await sendAckText(
              action.conversation_id,
              "That appointment has already started, so the team needs to check before cancelling it — one of the team will be in touch. 🎓🐶❤️ X",
            );
          }
          return new Response("appointment_started", { status: 200 });
        }
      }

      // Optimistic-lock the action.
      const { data: confirmedRows } = await supabase
        .from("whatsapp_booking_actions")
        .update({ state: "confirmed", decided_at: new Date().toISOString() })
        .eq("id", action.id)
        .eq("state", "awaiting_customer_confirm")
        .select("id");
      if (!confirmedRows || confirmedRows.length === 0) {
        console.warn(`apply-customer-confirm: action ${action.id} cancel confirm transition skipped (raced)`);
        return new Response("already_processed", { status: 200 });
      }

      // Apply the cancellation. For manage-booking (Flow C) this is the WHOLE
      // visit (every booking in the group) via the group-aware RPC; the
      // autonomous path keeps its single-row UPDATE. Both fire the existing
      // notify-booking-cancelled trigger. Filter on status='Booked' to catch
      // the check-in race window.
      let cancelledCount = 0;
      let partialCancel = false;
      if (action.payload.cancel_whole_group) {
        const { data: rpcData, error: rpcErr } = await supabase.rpc("cancel_whatsapp_booking_by_id", {
          p_booking_id: oldBookingId,
          p_human_id: caBookingHumanId,
          p_reason: reason.slice(0, 500),
        });
        if (rpcErr) throw new Error(rpcErr.message);
        const row = (Array.isArray(rpcData) ? rpcData[0] : rpcData) as { cancelled_count?: number } | null;
        cancelledCount = row?.cancelled_count ?? 0;
        const expected = Array.isArray(action.payload.booking_ids)
          ? (action.payload.booking_ids as unknown[]).length
          : 1;
        if (cancelledCount > 0 && cancelledCount < expected) {
          // Partial group cancel — never silent. Staff must clean up the rest,
          // and the customer is told it's not fully done (see ack below).
          partialCancel = true;
          console.error(
            `apply-customer-confirm: PARTIAL group cancel ${cancelledCount}/${expected} for action ${action.id} ` +
              `booking ${oldBookingId}; staff must check the remaining rows.`,
          );
        }
      } else {
        const { data: updatedRows, error: updateErr } = await supabase
          .from("bookings")
          .update({ status: "Cancelled", cancel_reason: reason.slice(0, 500), cancellation_cause: "customer" })
          .eq("id", oldBookingId)
          .in("status", [...MOVABLE_BOOKING_STATUSES])
          .select("id");
        if (updateErr) {
          // Capacity isn't relevant to cancellation — any error here is a real
          // failure. Fall through to staff queue via outer catch.
          throw new Error(updateErr.message);
        }
        cancelledCount = updatedRows?.length ?? 0;
      }
      if (cancelledCount === 0) {
        // Nothing cancelled — status changed between fetch and apply (e.g. the
        // groomer just checked the dog in), or a race. NEVER report success on
        // zero rows: hand off to staff.
        await supabase
          .from("whatsapp_booking_actions")
          .update({
            state: "rejected_by_customer",
            rejection_reason: "not_cancellable_at_apply_time",
          })
          .eq("id", action.id)
          .eq("state", "confirmed");
        await sendAckText(
          action.conversation_id,
          "I can't cancel that one automatically — one of the team will be in touch. 🎓🐶❤️ X",
        );
        return new Response("not_cancellable_at_apply", { status: 200 });
      }

      // Auto-applied transition.
      await supabase
        .from("whatsapp_booking_actions")
        .update({
          state: "auto_applied",
          applied_booking_id: oldBookingId,
          applied_at: new Date().toISOString(),
        })
        .eq("id", action.id)
        .eq("state", "confirmed");

      await sendAckText(
        action.conversation_id,
        partialCancel
          ? "I've cancelled what I could — looks like one's already in with us, so the team will sort the rest. 🎓🐶❤️ X"
          : "All cancelled ✓ Hope to see you another time. 🎓🐶❤️ X",
      );
      return new Response(partialCancel ? "partially_cancelled" : "cancelled", { status: 200 });
    }

    // Defensive: unknown action kind from a future schema bump
    return new Response(`unsupported action kind: ${action.action}`, { status: 501 });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    // Auto-apply failed — fall back to staff queue so the lead isn't
    // lost. Only fall back if we're the caller that owns the row
    // (state='confirmed' from our transition above).
    await supabase
      .from("whatsapp_booking_actions")
      .update({ state: "pending", error_message: `auto_apply_failed: ${message}` })
      .eq("id", action.id)
      .eq("state", "confirmed");
    console.error("apply-customer-confirm failed:", message);
    return new Response("fell back to pending", { status: 200 });
  }
}
