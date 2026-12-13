import { useState } from "react";
import { Button } from "../ui/Button.jsx";
import { Field } from "../ui/Field.jsx";
import { Input } from "../ui/Input.jsx";
import { Textarea } from "../ui/Textarea.jsx";
import { useToast } from "../../contexts/ToastContext.jsx";
import {
  saveStaffRescheduleReview,
  staffRescheduleNotificationsEnabled,
  useStaffRescheduleReviewQueue,
  type StaffRescheduleReview,
} from "../../hooks/useStaffRescheduleReviewQueue";

const attemptTime = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium", timeStyle: "short", timeZone: "Europe/London",
});

function ReviewForm({ review, onSaved }: { review: StaffRescheduleReview; onSaved: () => void }) {
  const toast = useToast() as { show: (message: string, variant: "success") => void };
  const [evidence, setEvidence] = useState("");
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const failedSms = review.state === "unsent" && review.channel === "sms";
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
        <p className="text-slate-600">Attempted {attemptTime.format(new Date(review.attemptedAt))} · {failedSms ? "SMS not sent" : "Delivery unknown"}</p>
        {failedSms && <p>{review.failureCode === "provider_not_configured"
          ? "SMS provider is not configured." : "The provider rejected this SMS."}</p>}
        <p className="break-all text-xs">Attempt {review.attemptId}</p>
        {review.providerMessageId && <p className="break-all text-xs">Provider receipt {review.providerMessageId}</p>}
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <Field label="Provider or Inbox reference">
          <Input maxLength={200} value={evidence} disabled={saving}
            onChange={(event) => setEvidence(event.target.value)} />
        </Field>
        <Field label="Reason">
          <Textarea maxLength={500} rows={2} value={reason} disabled={saving}
            onChange={(event) => setReason(event.target.value)} />
        </Field>
      </div>
      <div className="flex flex-wrap gap-2">
        {!failedSms && (
          <Button variant="ghost" disabled={!canResolve} onClick={() => void resolve("delivered")}>
            Mark delivered
          </Button>
        )}
        <Button variant="ghost" disabled={!canResolve} onClick={() => void resolve("confirmed_unsent")}>
          {failedSms ? "Authorise SMS retry" : "Confirm unsent and authorise retry"}
        </Button>
      </div>
      {failed && <p role="alert" className="text-sm text-red-700">The delivery review could not be saved. Refresh the queue and check the latest status.</p>}
    </li>
  );
}

function ReviewsPanel() {
  const { reviews, unavailable, refresh, remove } = useStaffRescheduleReviewQueue();

  if (!reviews.length && !unavailable) return null;

  return (
    <details className="mb-3 rounded-card border border-slate-200 bg-white p-3">
      <summary className="cursor-pointer font-semibold">Reschedule delivery reviews ({reviews.length})</summary>
      <p className="my-2 text-sm">Check provider evidence before recording delivery or authorising a retry. Leave uncertain attempts on hold.</p>
      <Button variant="link" className="mb-2" onClick={refresh}>Refresh reviews</Button>
      {unavailable && <p role="alert">The review queue could not be refreshed.</p>}
      <ul className="space-y-2">
        {reviews.map((review) => (
          <ReviewForm key={review.attemptId} review={review} onSaved={() => remove(review.attemptId)} />
        ))}
      </ul>
    </details>
  );
}

export function StaffRescheduleReviews() {
  return staffRescheduleNotificationsEnabled() ? <ReviewsPanel /> : null;
}
