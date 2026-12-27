// The message a deposit-held booking gets instead of a confirmation: what to
// pay, where, and the reference to use. Sent by SMS (email as the fallback)
// because a WhatsApp business-initiated message needs an approved Meta
// template and there is none for this yet.

// deno-lint-ignore-file no-explicit-any

import { failedSendMayHaveGone, unknownOutcomeLogMessage } from "../_shared/sendOutcome.ts";
import { sanitise, formatDateShort, formatTime, joinNames } from "../_shared/format.ts";
import { GREETING_FALLBACK, greetingName } from "../_shared/customerName.ts";
import {
  bookingConfirmationSkipReason,
  fetchHumansByIds,
  type RecipientHuman,
  resolveConfirmationChannel,
} from "../_shared/recipients.ts";

export const DEPOSIT_AWAITING_SKIP_REASON = "booking is awaiting deposit";
const DEFAULT_DEPOSIT_PENCE = 1000;

const BOOKING_COLUMNS =
  "id, dog_id, group_id, booking_date, slot, status, confirmation_channel, deposit_required, deposit_received_at, payment, deposit_reference, deposit_due_by, deposit_amount";

export interface DepositBooking {
  id: string;
  dog_id: string;
  group_id: string | null;
  booking_date: string;
  slot: string;
  status: string;
  confirmation_channel: string | null;
  deposit_required: boolean | null;
  deposit_received_at: string | null;
  payment: string | null;
  deposit_reference: string | null;
  deposit_due_by: string | null;
  deposit_amount: number | string | null;
}

export interface Bank {
  accountName: string;
  sortCode: string;
  accountNumber: string;
}

export function isStillAwaiting(b: DepositBooking): boolean {
  return b.status === "Booked" &&
    bookingConfirmationSkipReason(b) === DEPOSIT_AWAITING_SKIP_REASON;
}

export function completeBank(value: unknown): Bank | null {
  const bank = value as Partial<Bank> | null | undefined;
  const ok = [bank?.accountName, bank?.sortCode, bank?.accountNumber]
    .every((part) => typeof part === "string" && part.trim() !== "");
  return ok ? (bank as Bank) : null;
}

/** "by Tue 29 Dec at 14:00", in UK time. */
export function dueByPhrase(dueBy: string | null): string {
  if (!dueBy) return "";
  const at = new Date(dueBy);
  if (Number.isNaN(at.getTime())) return "";
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/London",
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(at);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return ` by ${get("weekday")} ${get("day")} ${get("month")} at ${get("hour")}:${get("minute")}`;
}

export function depositRequestMessage(input: {
  firstName: string;
  dogNames: string;
  booking: DepositBooking;
  pence: number;
  bank: Bank;
}): string {
  const { firstName, dogNames, booking, pence, bank } = input;
  const amount = pence % 100 === 0 ? String(pence / 100) : (pence / 100).toFixed(2);
  return `Hi ${firstName}, to hold ${dogNames}'s appointment on ${formatDateShort(booking.booking_date)} at ${formatTime(booking.slot)}, ` +
    `please send a £${amount} deposit to ${bank.accountName}, sort code ${bank.sortCode}, account ${bank.accountNumber}, ` +
    `reference ${booking.deposit_reference}${dueByPhrase(booking.deposit_due_by)}. ` +
    `We'll confirm once it's in. Deposits are non-refundable if you don't show.`;
}

export interface DepositRequestDeps {
  supabase: any;
  invokeInternal: (name: string, body: Record<string, unknown>, options?: any) => Promise<any>;
  sendEmail: (to: string, subject: string, text: string) => Promise<boolean>;
  requestId: string;
  log: { error: (event: string, fields?: any, extra?: any) => void };
  now?: Date;
}

/** Owner only: trusted humans are told about appointments, not asked for money. */
function pickRoute(choice: string, human: RecipientHuman): "sms" | "email" | null {
  const wanted = choice === "email" ? ["email"] : ["sms", "email"];
  for (const channel of wanted) {
    if (resolveConfirmationChannel(channel, human).channel) return channel as "sms" | "email";
  }
  return null;
}

export async function sendDepositRequest(
  bookingId: string,
  deps: DepositRequestDeps,
): Promise<{ sent?: boolean; skipped?: string }> {
  const { supabase, log } = deps;

  // Re-read: the webhook payload is the row as inserted, and a deposit carried
  // over from an earlier booking is recorded after that.
  const { data: booking, error } = await supabase
    .from("bookings").select(BOOKING_COLUMNS).eq("id", bookingId).single();
  if (error || !booking) throw new Error("deposit request: booking lookup failed");
  if (!isStillAwaiting(booking)) return { skipped: "no longer awaiting a deposit" };
  if (!booking.deposit_reference) return { skipped: "no deposit reference" };
  const now = deps.now ?? new Date();
  // Staff sometimes log a visit after the fact; asking then would be nonsense.
  if (booking.deposit_due_by && new Date(booking.deposit_due_by) <= now) {
    return { skipped: "pay-by time already passed" };
  }

  // Everything sharing this reference is one payment (same customer, same day).
  const { data: sameReference, error: sharedError } = await supabase
    .from("bookings").select(BOOKING_COLUMNS).eq("deposit_reference", booking.deposit_reference);
  if (sharedError) throw new Error("deposit request: reference lookup failed");
  const awaiting: DepositBooking[] = (sameReference ?? []).filter(isStillAwaiting);

  const { data: dogs, error: dogError } = await supabase
    .from("dogs").select("id, name, human_id").in("id", awaiting.map((b) => b.dog_id));
  if (dogError || !dogs?.length) throw new Error("deposit request: dog lookup failed");
  const ownerId = dogs[0].human_id;
  const human = (await fetchHumansByIds(supabase, [ownerId])).get(ownerId);
  if (!human) return { skipped: "owner not found" };

  const { data: config } = await supabase.from("salon_config").select("settings").limit(1).single();
  const bank = completeBank(config?.settings?.depositBank);
  const channel = pickRoute(booking.confirmation_channel ?? "auto", human);

  // Claim the rows nobody has asked for yet. A second dog saved a moment later
  // conflicts on the shared rows once, then asks for its own share only.
  let claimed: DepositBooking[] = [];
  let logIds: string[] = [];
  let message = "";
  for (let attempt = 0; attempt < 2 && logIds.length === 0; attempt++) {
    const { data: asked, error: askedError } = await supabase
      .from("notification_log")
      .select("booking_id")
      .eq("trigger_type", "deposit_request")
      .in("status", ["pending", "sent"])
      .in("booking_id", awaiting.map((b) => b.id));
    if (askedError) throw new Error("deposit request: log lookup failed");
    const done = new Set((asked ?? []).map((r: { booking_id: string }) => r.booking_id));
    if (done.has(booking.id)) return { skipped: "already asked" };
    claimed = awaiting.filter((b) => !done.has(b.id));

    const pence = claimed.reduce(
      (sum, b) => sum + (b.deposit_amount == null ? DEFAULT_DEPOSIT_PENCE : Math.round(Number(b.deposit_amount) * 100)),
      0,
    );
    const names = dogs
      .filter((d: { id: string }) => claimed.some((b) => b.dog_id === d.id))
      .map((d: { name: string }) => sanitise(d.name));
    message = bank
      ? depositRequestMessage({
        firstName: sanitise(greetingName(human.name)) || GREETING_FALLBACK,
        dogNames: joinNames(names),
        booking,
        pence,
        bank,
      })
      : "";

    const { data: rows, error: insertError } = await supabase
      .from("notification_log")
      .insert(claimed.map((b) => ({
        booking_id: b.id,
        group_id: b.group_id,
        human_id: human.id,
        channel: channel ?? "sms",
        trigger_type: "deposit_request",
        status: "pending",
        message_text: message || null,
      })))
      .select("id");
    if (insertError && insertError.code !== "23505") {
      throw new Error("deposit request: log insert failed");
    }
    logIds = (rows ?? []).map((r: { id: string }) => r.id);
  }
  if (logIds.length === 0) return { skipped: "already asked" };

  // A request that cannot go is still recorded, so staff see it failed.
  const finish = async (sent: boolean, errorMessage: string | null, providerId: string | null = null) => {
    await supabase.from("notification_log").update({
      status: sent ? "sent" : "failed",
      sent_at: sent ? new Date().toISOString() : null,
      provider_message_id: providerId,
      error_message: errorMessage,
    }).in("id", logIds);
    return { sent };
  };

  if (!bank) return await finish(false, "Deposit request not sent: bank details are missing in Settings");
  if (!channel) return await finish(false, "Deposit request not sent: no usable phone number or email");

  if (channel === "email") {
    const sent = await deps.sendEmail(
      human.email!,
      "Your deposit — Smarter Dog Grooming",
      message,
    );
    return await finish(sent, sent ? null : "Delivery failed — check provider logs");
  }

  const result = await deps.invokeInternal("sms-send", {
    mode: "template",
    to: human.phone,
    text: message,
    template_name: "deposit_request",
    human_id: human.id,
  }, { requestId: deps.requestId });
  const sent = result.ok && result.body.ok === true;
  const unknown = !sent && failedSendMayHaveGone(result);
  if (!sent) log.error(unknown ? "send_outcome_unknown" : "send_failed", { channel: "sms", status: result.status });
  return await finish(
    sent,
    sent ? null : unknown ? unknownOutcomeLogMessage() : "Delivery failed — check provider logs",
    sent ? (result.body.twilio_sid ?? null) : null,
  );
}
