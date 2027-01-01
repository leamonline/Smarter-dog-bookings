// ============================================================
// Whether a WhatsApp notice may be texted instead (#1660).
//
// Two questions, kept apart:
//   classifyNotice  did the WhatsApp definitely fail? Time passing, a missing
//                   receipt or an interrupted send is not proof that it did.
//   checkStillDue   is it still right to contact this person about this visit?
//                   Run before the claim and again after it, immediately before
//                   the text goes, because everything can change in between.
//
// A read that fails is never a yes.
// ============================================================

// deno-lint-ignore-file no-explicit-any

import {
  channelAvailableFor,
  HUMAN_CONTACT_COLUMNS,
  recipientIdsForBooking,
  type RecipientHuman,
} from "../_shared/recipients.ts";
import { isUncertainDeliveryLogMessage } from "../_shared/sendOutcome.ts";

export interface NoticeRow {
  id: string;
  booking_id: string | null;
  human_id: string | null;
  cancellation_event_id: string | null;
  message_text: string | null;
  provider_message_id: string | null;
  status: string;
  trigger_type: string;
  created_at: string;
  error_message: string | null;
}

export const NOTICE_COLUMNS =
  "id, booking_id, cancellation_event_id, human_id, message_text, provider_message_id, status, trigger_type, created_at, error_message";

export type Delivery = "delivered" | "failed" | "unconfirmed";

/**
 * What the evidence says about one WhatsApp notice. `receipt` is the status on
 * Meta's own record of the message, when there is one.
 */
export function classifyNotice(row: NoticeRow, receipt: string | undefined): Delivery {
  if (receipt === "delivered" || receipt === "read") return "delivered";
  // A cancellation Meta accepted has already told the customer once, and one
  // with no event cannot be matched to the cancellation it was about.
  if (row.trigger_type === "cancelled" && (row.status === "sent" || !row.cancellation_event_id)) {
    return "unconfirmed";
  }
  if (row.status === "failed") {
    if (isUncertainDeliveryLogMessage(row.error_message)) return "unconfirmed";
    // The log says failed but Meta's record does not: the two disagree.
    if (receipt !== undefined && receipt !== "failed") return "unconfirmed";
    return "failed";
  }
  return receipt === "failed" ? "failed" : "unconfirmed";
}

/** Meta's status for each message id. Throws if it cannot be read. */
export async function readReceipts(supabase: any, rows: readonly NoticeRow[]): Promise<Map<string, string>> {
  const ids = [...new Set(rows.flatMap((r) => r.provider_message_id ? [r.provider_message_id] : []))];
  if (ids.length === 0) return new Map();
  const { data, error } = await supabase
    .from("whatsapp_messages")
    .select("meta_message_id, status")
    .in("meta_message_id", ids)
    .eq("direction", "outbound");
  if (error) throw error;
  return new Map((data ?? []).map((m: any) => [m.meta_message_id, m.status]));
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

/** London wall-clock time as "YYYY-MM-DD HH:MM", comparable with date + slot. */
function londonWallClock(ms: number): string {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Europe/London",
    year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit",
  }).format(new Date(ms));
}

export interface VisitBooking {
  id: string;
  status: string | null;
  booking_date: string;
  slot: string;
  visit_id: string | null;
  cancellation_event_id: string | null;
  notify_human_ids: string[] | null;
  reminder_confirmed_at: string | null;
  dogs: { human_id: string | null } | { human_id: string | null }[] | null;
}

/**
 * Is every booking this message was about still as the message describes it,
 * and is this person still who should hear about it? Returns the bookings, or
 * null if not. One message can name several dogs, so one stale booking makes
 * the whole message stale. Throws if anything cannot be read.
 */
export async function readCurrentVisit(supabase: any, rows: readonly NoticeRow[]): Promise<VisitBooking[] | null> {
  const { trigger_type: trigger, human_id: humanId } = rows[0];
  if (rows.some((r) => !r.booking_id)) return null;
  const ids = [...new Set(rows.map((r) => r.booking_id!))];
  const { data, error } = await supabase
    .from("bookings")
    .select("id, status, booking_date, slot, visit_id, cancellation_event_id, notify_human_ids, reminder_confirmed_at, dogs(human_id)")
    .in("id", ids);
  if (error) throw error;
  const bookings = (data ?? []) as VisitBooking[];
  const byId = new Map(bookings.map((b) => [b.id, b]));
  const now = londonWallClock(Date.now());
  const owners = new Set<string>();

  for (const row of rows) {
    const b = byId.get(row.booking_id!);
    if (!b || !noticeStillRelevant(trigger, b.status)) return null;
    if (trigger === "cancelled" && b.cancellation_event_id !== row.cancellation_event_id) return null;
    if (`${b.booking_date} ${b.slot}` <= now) return null;
    const owner = (Array.isArray(b.dogs) ? b.dogs[0] : b.dogs)?.human_id ?? "";
    owners.add(owner);
    if (!recipientIdsForBooking(b.notify_human_ids, owner).includes(humanId!)) return null;
  }

  // The stored wording carries the old date or time once a booking has moved.
  const since = rows.map((r) => r.created_at).sort()[0];
  const visitIds = [...new Set(bookings.flatMap((b) => b.visit_id ? [b.visit_id] : []))];
  const about = [`booking_id.in.(${ids.join(",")})`];
  if (visitIds.length) about.push(`visit_id.in.(${visitIds.join(",")})`);
  const { data: moves, error: movesErr } = await supabase
    .from("booking_events")
    .select("id")
    .or(about.join(","))
    .eq("event_type", "rescheduled")
    .gte("occurred_at", since)
    .limit(1);
  if (movesErr) throw movesErr;
  if ((moves ?? []).length > 0) return null;

  // One reminder covers all of an owner's dogs that day, and moving a dog to
  // another day deletes its reminder row (reset_reminder_on_reschedule). So also
  // ask whether any of the owner's bookings left this day since.
  if (trigger === "reminder") {
    const { data: left, error: leftErr } = await supabase
      .from("booking_events")
      .select("booking_id")
      .eq("event_type", "rescheduled")
      .in("previous_booking_date", [...new Set(bookings.map((b) => b.booking_date))])
      .gte("occurred_at", since);
    if (leftErr) throw leftErr;
    const leftIds = [...new Set((left ?? []).flatMap((e: any) => e.booking_id ? [e.booking_id] : []))];
    if (leftIds.length > 0) {
      const { data: movedBookings, error: movedErr } = await supabase
        .from("bookings").select("id, dogs(human_id)").in("id", leftIds);
      if (movedErr) throw movedErr;
      const theirs = (b: any) => owners.has((Array.isArray(b.dogs) ? b.dogs[0] : b.dogs)?.human_id);
      if ((movedBookings ?? []).some(theirs)) return null;
    }
  }

  // A closed day moves nothing, so its bookings are still live, but "see you
  // tomorrow" would send the customer to a closed salon. A confirmation or a
  // cancellation notice is still true. Read here rather than through
  // isDayClosed(), which treats a failed read as open.
  if (trigger === "reminder") {
    const { data: closed, error: closedErr } = await supabase
      .from("day_settings")
      .select("setting_date")
      .in("setting_date", [...new Set(bookings.map((b) => b.booking_date))])
      .eq("is_open", false)
      .limit(1);
    if (closedErr) throw closedErr;
    if ((closed ?? []).length > 0) return null;
  }
  return bookings;
}

/**
 * Has anything else already told this customer, or might it have? Looks at the
 * other log rows for the same bookings: texts this job sent before, and later or
 * uncertain attempts at the notice itself. `ownIds` are the rows being chased
 * and this run's claim. Throws if the log cannot be read.
 */
async function otherAttemptStands(supabase: any, rows: readonly NoticeRow[], ownIds: readonly string[]): Promise<boolean> {
  const { trigger_type: trigger, human_id: humanId, cancellation_event_id: eventId } = rows[0];
  const { data, error } = await supabase
    .from("notification_log")
    .select("id, trigger_type, status, error_message, created_at, cancellation_event_id")
    .eq("human_id", humanId)
    .in("trigger_type", [trigger, `${trigger}_sms_fallback`])
    .in("booking_id", [...new Set(rows.map((r) => r.booking_id!))]);
  if (error) throw error;
  const newest = Math.max(...rows.map((r) => Date.parse(r.created_at)));
  return (data ?? []).some((other: any) => {
    if (ownIds.includes(other.id)) return false;
    // A booking cancelled, restored and cancelled again is a separate notice.
    if (trigger === "cancelled" && other.cancellation_event_id !== eventId) return false;
    if (other.status !== "failed" || isUncertainDeliveryLogMessage(other.error_message)) return true;
    // A definite failure leaves the way clear, unless it is a newer attempt at
    // the notice itself: that one is judged in its own right.
    return other.trigger_type === trigger && Date.parse(other.created_at) > newest;
  });
}

/**
 * Every condition for texting, read fresh. Returns the customer to text, or
 * null. Throws if any part of it cannot be read: the caller must not send.
 */
export async function checkStillDue(
  supabase: any,
  rows: readonly NoticeRow[],
  claimIds: readonly string[] = [],
): Promise<RecipientHuman | null> {
  const ids = rows.map((r) => r.id);
  const { data, error } = await supabase.from("notification_log").select(NOTICE_COLUMNS).in("id", ids);
  if (error) throw error;
  // A move deletes its reminder rows, so a missing row means the notice is void.
  const current = (data ?? []) as NoticeRow[];
  if (current.length !== ids.length) return null;
  const receipts = await readReceipts(supabase, current);
  if (current.some((r) => classifyNotice(r, receipts.get(r.provider_message_id ?? "")) !== "failed")) return null;
  if (!(await readCurrentVisit(supabase, current))) return null;
  if (await otherAttemptStands(supabase, current, [...ids, ...claimIds])) return null;

  // Who may be texted is channelPolicy's decision, through recipients.ts: a
  // textable number and no SMS STOP. The optional SMS tickbox is not consulted.
  const { data: human, error: humanErr } = await supabase
    .from("humans")
    .select(HUMAN_CONTACT_COLUMNS)
    .eq("id", rows[0].human_id)
    .maybeSingle();
  if (humanErr) throw humanErr;
  return human && channelAvailableFor(human, "sms") ? human as RecipientHuman : null;
}
