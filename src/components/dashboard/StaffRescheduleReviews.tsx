import { useCallback, useEffect, useId, useRef, useState } from "react";
import { useToast } from "../../contexts/ToastContext.jsx";
import { staffRescheduleNotificationsEnabled } from "../../supabase/staffRescheduleNotification";
import {
  listStaffRescheduleReviews,
  saveStaffRescheduleReview,
  type StaffRescheduleReview,
} from "../../supabase/staffRescheduleReconciliation";

const attemptTime = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium", timeStyle: "short", timeZone: "Europe/London",
});

function ReviewForm({ review, onSaved }: { review: StaffRescheduleReview; onSaved: () => void }) {
  const id = useId();
  const toast = useToast() as { show: (message: string, variant: "success") => void };
  const [evidence, setEvidence] = useState("");
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const canResolve = Boolean(evidence.trim() && reason.trim()) && !saving;

  async function resolve(outcome: "delivered" | "confirmed_unsent") {
    if (!canResolve) return;
    setSaving(true);
    setFailed(false);
    try {
      const state = await saveStaffRescheduleReview(review, outcome, evidence.trim(), reason.trim());
      toast.show(state === "sent" ? "Delivery recorded." : state === "pending"
        ? "Retry authorised." : "Review recorded. The old update was closed.", "success");
      onSaved();
    } catch {
      setFailed(true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <li className="space-y-3 rounded-card border border-slate-200 p-3">
      <div className="text-sm">
        <p className="font-semibold">{review.dogs || "Appointment"} · {review.kind === "correction" ? "Correction" : "Reschedule update"}</p>
        <p>{review.recipient || "Recipient unavailable"} · {review.channel === "sms" ? "SMS" : review.channel === "whatsapp" ? "WhatsApp" : "Channel unavailable"}</p>
        <p className="text-slate-600">Attempted {attemptTime.format(new Date(review.attemptedAt))} · Delivery unknown</p>
        <p className="break-all text-xs">Attempt {review.attemptId}</p>
        {review.providerMessageId && <p className="break-all text-xs">Provider receipt {review.providerMessageId}</p>}
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-sm" htmlFor={`${id}-reference`}>
          Provider or Inbox reference
          <input id={`${id}-reference`} className="rounded border border-slate-300 p-2" maxLength={200}
            value={evidence} onChange={(event) => setEvidence(event.target.value)} disabled={saving} />
        </label>
        <label className="flex flex-col gap-1 text-sm" htmlFor={`${id}-reason`}>
          Reason
          <textarea id={`${id}-reason`} className="rounded border border-slate-300 p-2" maxLength={500} rows={2}
            value={reason} onChange={(event) => setReason(event.target.value)} disabled={saving} />
        </label>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={!canResolve} onClick={() => void resolve("delivered")}
          className="rounded border border-slate-300 px-3 py-2 text-sm disabled:opacity-50">
          Mark delivered
        </button>
        <button type="button" disabled={!canResolve} onClick={() => void resolve("confirmed_unsent")}
          className="rounded border border-slate-300 px-3 py-2 text-sm disabled:opacity-50">
          Confirm unsent and authorise retry
        </button>
      </div>
      {failed && <p role="alert" className="text-sm text-red-700">The delivery review could not be saved. Refresh the queue and check the latest status.</p>}
    </li>
  );
}

function ReviewsPanel() {
  const [reviews, setReviews] = useState<StaffRescheduleReview[]>([]);
  const [unavailable, setUnavailable] = useState(false);
  const request = useRef(0);

  const refresh = useCallback(async () => {
    const id = ++request.current;
    try {
      const result = await listStaffRescheduleReviews();
      if (request.current === id) {
        setReviews(result);
        setUnavailable(false);
      }
    } catch {
      if (request.current === id) setUnavailable(true);
    }
  }, []);

  useEffect(() => {
    void refresh();
    const timer = setInterval(() => void refresh(), 60_000);
    return () => {
      request.current++;
      clearInterval(timer);
    };
  }, [refresh]);

  if (!reviews.length && !unavailable) return null;

  return (
    <details className="mb-3 rounded-card border border-slate-200 bg-white p-3">
      <summary className="cursor-pointer font-semibold">Reschedule delivery reviews ({reviews.length})</summary>
      <p className="my-2 text-sm">Check provider evidence before recording delivery or authorising a retry. Leave uncertain attempts on hold.</p>
      <button type="button" className="mb-2 text-sm underline" onClick={() => void refresh()}>Refresh reviews</button>
      {unavailable && <p role="alert">The review queue could not be refreshed.</p>}
      <ul className="space-y-2">
        {reviews.map((review) => (
          <ReviewForm key={review.attemptId} review={review} onSaved={() => {
            setReviews((rows) => rows.filter((row) => row.attemptId !== review.attemptId));
            void refresh();
          }} />
        ))}
      </ul>
    </details>
  );
}

export function StaffRescheduleReviews() {
  return staffRescheduleNotificationsEnabled() ? <ReviewsPanel /> : null;
}
