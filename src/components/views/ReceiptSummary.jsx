import { money } from "../../engine/dayStack";
import { receiptTotals } from "../../engine/checkoutReceipts";
import { paymentMethodLabel } from "../../constants/salon";
import { useCheckoutReceipts } from "../../supabase/hooks/useCheckoutReceipts";

export function ReceiptSummary({ start, end = start, bookingsByDate, nameFor }) {
  const { connected, rows, refresh } = useCheckoutReceipts(start, end, bookingsByDate);
  if (!connected) return <p className="px-4 py-2 text-caption text-ink-muted">Sample data · no receipt feed</p>;
  if (rows === undefined) return <p className="px-4 py-2 text-caption">Checking receipts…</p>;
  if (rows === null) return (
    <div className="px-4 py-2 text-sm" role="alert">
      Receipts unavailable. Check the till before reconciling.{" "}
      <button type="button" className="min-h-11 font-bold underline" onClick={refresh}>Retry receipts</button>
    </div>
  );
  const { total, review, byMethod } = receiptTotals(rows);
  const bookings = new Map(Object.values(bookingsByDate || {}).flat().map(b => [b.id, b]));
  return (
    <section aria-label="Receipts by payment date" className="rounded-tile border border-brand-paper-line px-4 py-3 text-sm text-brand-ink">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-bold">Received {start === end ? "on this date" : "this week"} · {money(total)}</h3>
        <button type="button" className="min-h-11 font-semibold underline" onClick={refresh}>Refresh receipts</button>
      </div>
      <div className="flex flex-wrap gap-x-4 tabular-nums">
        {byMethod.map(({ label, amount }) => <span key={label}>{label} {money(amount)}</span>)}
      </div>
      {review > 0 && <p className="font-semibold text-brand-coral-text">{review} for review · excluded from totals</p>}
      <details className="mt-1">
        <summary className="cursor-pointer py-2 text-caption">Deposits and balances · London dates</summary>
        {rows.length === 0 && <p>No receipts recorded.</p>}
        <ul className="divide-y divide-brand-paper-line">
          {rows.map((row) => {
            const booking = bookings.get(row.bookingId);
            return (
              <li className="flex flex-wrap justify-between gap-2 py-2" key={row.kind === "terminal" ? row.checkoutId : row.bookingId + row.kind}>
                <span>{row.day ?? "Date unknown"} · {booking && nameFor ? nameFor(booking) : "Booking " + row.bookingId.slice(0, 8)} · {row.kind === "terminal" ? "Terminal receipt" : row.kind}</span>
                <span className="tabular-nums">{row.amount == null ? "Amount unknown" : money(row.amount)} · {paymentMethodLabel(row.method) || "Method unknown"} · {row.kind === "terminal" ? "Square confirmed · check payment history" : row.evidence === "verified" ? "Square matched" : row.evidence === "review" ? "Check receipt" : "Staff record"}</span>
              </li>
            );
          })}
        </ul>
        <p className="text-caption text-ink-muted">Staff entries need checking against the till or bank. Refunds are checked separately.</p>
      </details>
    </section>
  );
}
