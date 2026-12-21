// The two decline screens inside the signup review drawer: "are you sure, and
// what shall we say?", then what actually happened. The panel's footer holds
// the buttons.
import { ArrowLeft, CircleCheck, MessageSquareOff, MessageSquareWarning, MessageSquareText } from "lucide-react";
import { Button, Field, InlineError, Textarea } from "../../ui";
import { formatPhoneForDisplay } from "../../../utils/phone.js";
import { DECLINE_TEXT_MAX } from "../../../engine/signupDecline";
import type { SignupDecline } from "../../../supabase/hooks/humans/useSignupDecline";

export function DeclineConfirm({ decline }: { decline: SignupDecline }) {
  const busy = Boolean(decline.busy);
  return (
    <div className="space-y-4">
      <Button variant="quiet" className="-ml-3 min-h-11" disabled={busy} onClick={decline.back}>
        <ArrowLeft size={16} aria-hidden="true" /> Back to review
      </Button>
      <div>
        <h3 className="break-words text-lg font-bold text-brand-ink">Decline {decline.name}?</h3>
        <p className="mt-1 text-sm text-ink-muted">They leave this list and can't book online. You can undo it on the next screen.</p>
      </div>
      {decline.blocked ? (
        <p className="rounded-tile border border-slate-200 bg-white p-4 text-sm text-ink">
          <strong>No text can be sent.</strong> {decline.blocked}. You can still decline them.
        </p>
      ) : (
        <Field
          label={`Text message to ${formatPhoneForDisplay(decline.phone)}`}
          hint="Change it however you like. Nothing is sent until you press Decline and send."
        >
          <Textarea rows={5} maxLength={DECLINE_TEXT_MAX} value={decline.message} disabled={busy} onChange={event => decline.setMessage(event.target.value)} />
        </Field>
      )}
      <Field label="Reason (optional)" hint="For your records only. Never sent to them.">
        <Textarea rows={2} value={decline.reason} disabled={busy} onChange={event => decline.setReason(event.target.value)} />
      </Field>
      <InlineError id={undefined} message={decline.error} />
    </div>
  );
}

export function DeclineOutcome({ decline }: { decline: SignupDecline }) {
  const text = decline.textOutcome;
  const TextIcon = !text ? MessageSquareOff : text.status === "accepted" ? MessageSquareText : MessageSquareWarning;
  return (
    <div className="space-y-4">
      <div role="status" className="rounded-card border border-slate-200 bg-white p-5">
        <CircleCheck className="mb-3 text-ink" size={28} aria-hidden="true" />
        <h3 className="break-words font-bold text-brand-ink">{decline.name} is declined</h3>
        <p className="mt-2 text-sm text-ink-muted">They're off the approvals list and can't book online.</p>
        <p className="mt-4 flex items-start gap-2 border-t border-slate-100 pt-4 text-sm text-ink">
          <TextIcon className="mt-0.5 shrink-0" size={16} aria-hidden="true" />
          <span>
            {!text ? "No text was sent."
              : text.status === "accepted" ? `Text accepted by the provider. Delivery is not yet confirmed.${text.recorded ? "" : " It may be missing from the Inbox."}`
              : text.status === "not_sent" ? `The text was not sent. ${text.detail}`
              : "We couldn't confirm whether the text was sent. Check the Inbox before messaging them again."}
          </span>
        </p>
        {text?.status === "not_sent" && (
          <Button variant="ghost" className="mt-3 min-h-11" disabled={Boolean(decline.busy)} onClick={() => void decline.retryText()}>
            {decline.busy === "send" ? "Sending…" : "Try the text again"}
          </Button>
        )}
      </div>
      <p className="text-sm text-ink-muted">
        Undo puts them back on the approvals list. {text && text.status !== "not_sent" ? "It can't take back a text. " : ""}A note that they were declined stays on their history.
      </p>
      <InlineError id={undefined} message={decline.error} />
    </div>
  );
}
