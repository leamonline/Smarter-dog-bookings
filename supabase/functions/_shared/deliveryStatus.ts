// ============================================================
// supabase/functions/_shared/deliveryStatus.ts
//
// What a Meta "failed" delivery status means for a logged notification.
//
// whatsapp-send logs a customer notification to notification_log as 'sent'
// the moment Meta ACCEPTS it. Meta's verdict on whether it actually reached
// the phone arrives later, as a status webhook, and used to update only the
// whatsapp_messages row. So a reminder Meta could not deliver (131026, most
// often a number that isn't on WhatsApp) stayed 'sent' in notification_log,
// and every staff surface that reads that log — the calendar badge, the
// booking-detail card with its fix-number-and-resend controls, the dashboard
// list — never showed it. 32 confirmations and reminders for real bookings
// failed that way between June and October 2026, all invisible to staff.
//
// Since migration 20261012120000 the database does this reconciliation
// itself (a trigger each way round the race) and backfilled the 32 rows from
// before 7 October 2026. The agent's copy in handleStatus is kept as a
// belt-and-braces duplicate. metaFailureSummary is mirrored by the SQL
// function whatsapp_meta_failure_summary(text); change both together — the
// pgTAP test 242 pins the SQL side to these exact strings.
//
// Pure: no Deno or Supabase imports, so Vitest can exercise it directly.
// ============================================================

export interface MetaStatusError {
  code?: number;
  title?: string;
  message?: string;
  error_data?: { details?: string };
}

/** Meta's code for a message it accepted but could not get to the handset. */
export const META_UNDELIVERABLE = 131026;

/**
 * One readable line for staff, stored in notification_log.error_message and
 * shown on the booking's delivery-failure card. Keeps Meta's code so the
 * cause can still be looked up, but leads with what it means for the salon.
 */
export function metaFailureSummary(errors: readonly MetaStatusError[] | null | undefined): string {
  const first = errors?.[0];
  if (!first) return "WhatsApp could not deliver this message.";
  if (first.code === META_UNDELIVERABLE) {
    return `WhatsApp could not deliver this — the number may not be on WhatsApp (Meta ${META_UNDELIVERABLE}).`;
  }
  const what = (first.title || first.message || "delivery failed").trim();
  return first.code != null
    ? `WhatsApp could not deliver this: ${what} (Meta ${first.code}).`
    : `WhatsApp could not deliver this: ${what}.`;
}

/**
 * The notification_log change a Meta status implies, or null when there is
 * nothing to record. Only 'failed' changes the log: 'delivered' and 'read'
 * already agree with its 'sent', and the SMS fallback job reads delivery
 * receipts straight from whatsapp_messages.
 */
export function notificationLogPatchForStatus(
  status: string | null | undefined,
  errors: readonly MetaStatusError[] | null | undefined,
): { status: "failed"; error_message: string } | null {
  if (status !== "failed") return null;
  return { status: "failed", error_message: metaFailureSummary(errors) };
}

const WHATSAPP_STATUS_RANK: Readonly<Record<string, number>> = {
  pending: 0,
  sent: 1,
  delivered: 2,
  read: 3,
};

/**
 * Enforce forward-only monotonic transitions on outbound WhatsApp status
 * updates so out-of-order Meta webhooks (`delivered` -> `sent`, `read` ->
 * `delivered`, or `failed` -> `sent`) never overwrite a stronger final state.
 */
export function shouldAdvanceWhatsAppStatus(
  current: string | null | undefined,
  incoming: string | null | undefined,
): boolean {
  if (!incoming) return false;
  if (!current) return true;
  if (current === incoming) return false;
  if (current === "failed") return false;
  if (incoming === "failed") {
    return current === "pending" || current === "sent";
  }
  const currentRank = WHATSAPP_STATUS_RANK[current];
  const incomingRank = WHATSAPP_STATUS_RANK[incoming];
  if (currentRank === undefined || incomingRank === undefined) return false;
  return incomingRank > currentRank;
}

/**
 * The stored statuses an incoming one may replace, for the update itself. Two
 * receipts can both have read 'sent', so the rule has to hold in the write too.
 */
export function replaceableWhatsAppStatuses(incoming: string): string[] {
  return ["sent", "delivered", "read"].filter((current) => shouldAdvanceWhatsAppStatus(current, incoming));
}
