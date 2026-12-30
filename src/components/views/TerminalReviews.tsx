import { useState } from "react";
import { Link } from "react-router-dom";
import { paymentMethodLabel } from "../../constants/salon";
import { money } from "../../engine/dayStack";
import { recordTerminalReview, type TerminalReviews, type TerminalReview } from "../../supabase/hooks/useTerminalReviews";
import { Textarea } from "../ui/Textarea";
import { Button } from "../ui/Button";

function when(stamp: string) {
  return new Date(stamp).toLocaleString("en-GB", {
    dateStyle: "medium", timeStyle: "short", timeZone: "Europe/London",
  });
}

export function terminalAmounts(row: TerminalReview) {
  const other = row.otherPence == null ? "amount unknown" : money(row.otherPence / 100);
  const delta = row.takenPence - row.requestedPence;
  const difference = delta ? ` (${money(Math.abs(delta) / 100)} ${delta > 0 ? "more" : "less"})` : "";
  const original = row.kind === "already_paid"
    ? ` · Earlier payment ${other} (${paymentMethodLabel(row.otherMethod) || "method unknown"})` : "";
  return `Requested ${money(row.requestedPence / 100)} · Card taken ${money(row.takenPence / 100)}${difference}${original}`;
}

function ReviewAction({ row, onReviewed }: { row: TerminalReview; onReviewed: () => void }) {
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const duplicate = row.kind === "already_paid";
  async function confirm() {
    if (saving || !note.trim()) return;
    setSaving(true);
    setFailed(false);
    try {
      await recordTerminalReview(row, note);
    } catch {
      setFailed(true);
    } finally {
      onReviewed();
      setSaving(false);
    }
  }

  return (
    <details>
      <summary className="cursor-pointer py-3 font-bold underline">Review receipts</summary>
      <p>{duplicate
        ? "Check both receipts with Sam or Leam. Record the outcome only once the extra payment has been dealt with."
        : "Check the Square receipt and agree the difference with Sam or Leam before accepting this as the final amount."}
        {" "}No money will be charged or refunded here.</p>
      <label className="mt-2 block font-semibold">
        What did you check and agree? Leave out customer and banking details.
        <Textarea className="mt-1 block"
          maxLength={500} value={note} disabled={saving} onChange={event => setNote(event.target.value)} />
      </label>
      <Button className="mt-2 min-h-11" disabled={saving || !note.trim()} onClick={confirm}>
        {duplicate ? "Record as reconciled" : `Accept ${money(row.takenPence / 100)} as final payment`}
      </Button>
      {failed && <p role="alert">Couldn’t confirm the review. Check the refreshed history before trying again.</p>}
    </details>
  );
}

type Props = { feed: TerminalReviews; onReviewed?: () => void };

/** The queue links to Booking Detail. Only the appointment's full history
 * lets staff sign off an exception, after seeing every receipt together. */
export function TerminalReviewList({ feed, onReviewed }: Props) {
  if (feed.rows === undefined) return <p role="status">Checking Terminal payments…</p>;
  if (feed.rows === null) return (
    <div role="alert" className="rounded-tile bg-feedback-warning-tint p-3 text-sm text-feedback-warning-ink">
      Terminal checks unavailable. Do not take another payment.{" "}
      <Button variant="link" onClick={feed.refresh}>Retry Terminal checks</Button>
    </div>
  );
  if (!feed.rows.length) return null;
  return (
    <section className="mb-3 space-y-2" aria-label="Terminal payment history">
      {feed.rows.map(row => (
        <article key={row.checkoutId} className="rounded-tile bg-feedback-warning-tint p-3 text-sm text-feedback-warning-ink">
          <h3 className="font-bold">{row.outcome ? "Reviewed" : "Urgent · awaiting review"} · {row.kind === "already_paid" ? "Two payments" : "Terminal amount differs"}</h3>
          <p>Appointment {row.bookingDate} · {row.slot} · Booking {row.bookingId.slice(0, 8)}</p>
          <p className="font-semibold tabular-nums">{terminalAmounts(row)}</p>
          <p>Card receipt · {when(row.receivedAt)}</p>
          {row.outcome && row.reviewedAt
            ? <p className="break-words">
                {row.outcome === "reconciled" ? "Reconciled" : "Actual amount accepted"} · {row.reviewedByName || "Staff"} · {when(row.reviewedAt)} · {row.reason}
              </p>
            : onReviewed
              ? <ReviewAction row={row} onReviewed={onReviewed} />
              : <Link className="inline-flex min-h-11 items-center font-bold underline"
                  to={`/today?booking=${encodeURIComponent(row.bookingId)}&date=${row.bookingDate}`}>Open booking to review</Link>}
        </article>
      ))}
    </section>
  );
}
