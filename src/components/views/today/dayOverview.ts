import { money, type DayStackRow } from "../../../engine/dayStack";
import type { AttentionSummary } from "../../../engine/salonBoard";
import type { PaymentInfo } from "../../../engine/today";
import type { Booking } from "../../../types/index";

// Build counts, balances and tap targets together in appointment order. Keep
// individual booking ids even when multiple dogs share a household card.
export function dayOverview(
  rows: DayStackRow[],
  attention: AttentionSummary,
  paymentOf: (booking: Booking) => PaymentInfo,
  failed: ReadonlyMap<string, unknown>,
  excluded: Booking[] = [],
) {
  const reasons: Record<string, string[]> = {
    booked: [], here: [], ready: [], next: [], unpaid: [], outstanding: [], expected: [], failed: [],
    late: attention.reasons.late,
    waiting: attention.reasons.waiting,
  };
  let nextTime = "—";
  let duePence = 0;
  let unknown = false;
  const due = new Set(attention.reasons.unpaid);
  for (const { id, booking, entry, countdown, time } of rows) {
    if (entry.stage === "noShow") continue;
    reasons.booked.push(id);
    if (entry.stage === "booked") reasons.expected.push(id);
    if (entry.stage === "inSalon" || entry.stage === "ready") reasons.here.push(id);
    if (entry.stage === "ready") reasons.ready.push(id);
    if (countdown) {
      reasons.next.push(id);
      nextTime = time ?? "—";
    }
    if (failed.has(id)) reasons.failed.push(id);
    const { amountDue } = paymentOf(booking);
    if (amountDue === 0) continue;
    reasons.outstanding.push(id);
    // The header shows balances from arrival onwards. Closing checks also
    // include appointments that never recorded an arrival.
    if (!due.has(id)) continue;
    reasons.unpaid.push(id);
    if (amountDue == null) unknown = true;
    else duePence += Math.round(amountDue * 100);
  }
  // Unknown statuses count towards capacity and stay in the recovery alert.
  for (const booking of excluded) reasons.booked.push(String(booking.id));
  const total = money(duePence / 100);
  const dueLabel = unknown ? (duePence ? total + "+" : "Check") : total;
  return { reasons, nextTime, dueLabel };
}
