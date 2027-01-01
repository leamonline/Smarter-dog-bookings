import { paymentMethodLabel } from "../constants/salon";

export interface CheckoutReceipt {
  bookingId: string;
  day: string | null;
  kind: "deposit" | "balance" | "terminal";
  checkoutId?: string;
  amount: number | null;
  method: string | null;
  evidence: "recorded" | "verified" | "review";
}

/** Refuse a partial or contradictory response instead of silently understating the till. */
export function readReceipts(data: unknown, start: string, end: string): CheckoutReceipt[] {
  if (!Array.isArray(data)) throw new Error("Missing receipt report");
  const seen = new Set<string>();
  return data.map((item) => {
    const terminal = item?.kind === "terminal";
    const key = terminal ? "terminal/" + item.checkoutId : item && [item.bookingId, item.kind].join("/");
    if (!item || typeof item.bookingId !== "string" || !item.bookingId || seen.has(key)
      || !["balance", "deposit", "terminal"].includes(item.kind)
      || (terminal && (item.method !== "card" || item.evidence !== "verified"
        || typeof item.checkoutId !== "string" || !item.checkoutId))
      || !["verified", "recorded", "review"].includes(item.evidence)
      || (item.method !== null && !paymentMethodLabel(item.method))
      || (item.day !== null && (typeof item.day !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(item.day)
        || item.day < start || item.day > end))
      || (item.amount !== null && !Number.isFinite(item.amount))
      || (item.evidence !== "review" && (item.day === null || !(item.amount > 0)))) {
      throw new Error("Invalid receipt report");
    }
    seen.add(key);
    return item as CheckoutReceipt;
  });
}

export function receiptTotals(rows: CheckoutReceipt[]) {
  const methods = new Map<string, number>();
  let total = 0;
  let review = 0;
  for (const row of rows) {
    if (row.evidence === "review" || row.amount === null || row.day === null) {
      review++;
      continue;
    }
    const pence = Math.round(row.amount * 100);
    const label = paymentMethodLabel(row.method) || "Method unknown";
    methods.set(label, (methods.get(label) ?? 0) + pence);
    total += pence;
  }
  return {
    total: total / 100, review,
    byMethod: Array.from(methods, ([label, pence]) => ({ label, amount: pence / 100 })),
  };
}
