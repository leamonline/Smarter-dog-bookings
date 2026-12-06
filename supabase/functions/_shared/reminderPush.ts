// ============================================================
// supabase/functions/_shared/reminderPush.ts
//
// How a reminder function talks to apns-send, and how it reads the answer.
//
// fallback means Apple definitely did not deliver: the request never left,
// or Apple refused it for a reason that is not a dead device token (a bad
// key, a wrong topic). WhatsApp, then SMS, then email, is safe.
// outcomeUnknown means a push might already be on its way, so the same
// request must not also text or WhatsApp the customer.
// ============================================================

export interface PushAttempt {
  sent: boolean;
  providerId: string | null;
  outcomeUnknown: boolean;
  fallback: boolean;
}

export function interpretApnsSend(args: {
  networkError: boolean;
  body: Record<string, unknown> | null;
}): PushAttempt {
  if (args.networkError || args.body == null) {
    return { sent: false, providerId: null, outcomeUnknown: true, fallback: false };
  }
  const sentCount = typeof args.body.sent === "number" ? args.body.sent : 0;
  const providerId = typeof args.body.apns_id === "string" ? args.body.apns_id : null;
  if (sentCount > 0) {
    return { sent: true, providerId, outcomeUnknown: false, fallback: false };
  }
  if (args.body.outcome_unknown === true) {
    return { sent: false, providerId: null, outcomeUnknown: true, fallback: false };
  }
  if (args.body.fallback === true) {
    return { sent: false, providerId: null, outcomeUnknown: false, fallback: true };
  }
  // These refusals happen before any request to Apple. A reminder must not
  // go silent just because the token list was too long or badly shaped.
  if (args.body.error === "invalid_tokens" || args.body.error === "invalid_body") {
    return { sent: false, providerId: null, outcomeUnknown: false, fallback: true };
  }
  // A reply we do not understand might have been accepted. Do not double-send.
  return { sent: false, providerId: null, outcomeUnknown: true, fallback: false };
}

export interface ApnsSendToken {
  id: string;
  apns_token: string;
  environment: "sandbox" | "production";
  bundle_id: string;
}

export const REMINDER_PUSH_TITLE = "Smarter Dog Grooming";

/** APNs category for a customer reminder. Staff alerts do not use this. */
export const BOOKING_REMINDER_CATEGORY = "BOOKING_REMINDER";

const BOOKING_ID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * The booking a customer-day reminder names. Earliest slot, then id, so a
 * grouped reminder still carries one stable booking id.
 */
export function reminderPushBookingId(
  bookings: ReadonlyArray<{ id: string; slot?: string | null }>,
): string | null {
  const usable = bookings.filter((row) => BOOKING_ID_RE.test(row.id));
  usable.sort((a, b) => {
    const bySlot = (a.slot ?? "").localeCompare(b.slot ?? "");
    return bySlot !== 0 ? bySlot : a.id.localeCompare(b.id);
  });
  return usable[0]?.id ?? null;
}

/** Statuses confirm_customer_booking accepts as its target; any other is SDK01. */
const CONFIRMABLE_STATUSES: ReadonlySet<string> = new Set(["Booked", "Reconfirmed"]);

/**
 * The booking the reminder's Confirm action may confirm, or null when the
 * push must go out without one. confirm_customer_booking confirms ONE visit,
 * so the action is offered only when every booking the reminder covers is in
 * the same visit (or there is a single booking). A customer who booked two
 * visits for the same day separately gets the reminder without a Confirm
 * action and confirms in the app, instead of a quiet half-confirm. The
 * target is the earliest Booked or Reconfirmed booking: confirming any of
 * them confirms the visit, while an Arrived or Completed one would be
 * refused. With none, there is no action.
 */
export function reminderPushConfirmTarget(
  bookings: ReadonlyArray<{ id: string; slot?: string | null; visit_id?: string | null; status: string | null }>,
): string | null {
  if (bookings.length === 0) return null;
  if (bookings.length > 1) {
    const visit = bookings[0].visit_id ?? null;
    if (!visit || bookings.some((row) => (row.visit_id ?? null) !== visit)) return null;
  }
  return reminderPushBookingId(
    bookings.filter((row) => row.status !== null && CONFIRMABLE_STATUSES.has(row.status)),
  );
}

/** The words on the lock screen. Explicit text wins, then a ready-made reminder, then the WhatsApp template's three parameters. */
export function reminderPushBody(input: {
  explicit?: string | null;
  message?: string | null;
  whatsappParams?: string[] | null;
}): string | null {
  const clip = (value: string) => value.trim().slice(0, 2000);
  if (input.explicit?.trim()) return clip(input.explicit);
  if (input.message?.trim()) return clip(input.message);
  const params = (input.whatsappParams ?? []).map((part) => part.trim()).filter(Boolean);
  if (params.length >= 3) {
    return clip(
      `Hi ${params[0]}, a reminder that ${params[1]} is booked in at ${params[2]}. See you at Smarter Dog Grooming.`,
    );
  }
  return null;
}

export async function postApnsSend(
  args: {
    supabaseUrl: string;
    serviceRoleKey: string;
    internalSecret: string;
    tokens: ApnsSendToken[];
    body: string;
    collapseId: string;
    /**
     * Booking the Confirm action confirms. null sends a plain reminder: no
     * category (so no Confirm button) and no booking id.
     */
    bookingId: string | null;
  },
  fetchImpl: typeof fetch = fetch,
): Promise<PushAttempt> {
  try {
    const res = await fetchImpl(`${args.supabaseUrl}/functions/v1/apns-send`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-internal-secret": args.internalSecret,
        Authorization: `Bearer ${args.serviceRoleKey}`,
      },
      body: JSON.stringify({
        tokens: args.tokens,
        title: REMINDER_PUSH_TITLE,
        body: args.body,
        collapse_id: args.collapseId,
        ...(args.bookingId
          ? { category: BOOKING_REMINDER_CATEGORY, booking_id: args.bookingId }
          : {}),
      }),
    });
    let parsed: Record<string, unknown> | null = null;
    try {
      parsed = await res.json();
    } catch {
      parsed = null;
    }
    return interpretApnsSend({ networkError: false, body: parsed });
  } catch (err) {
    console.error("apns-send call failed:", err instanceof Error ? err.message : String(err));
    return interpretApnsSend({ networkError: true, body: null });
  }
}
