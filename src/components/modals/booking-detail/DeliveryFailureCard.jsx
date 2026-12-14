import { useState } from "react";
import { AlertTriangle, Send } from "lucide-react";
import { useStaffMessaging } from "../../../supabase/hooks/useStaffMessaging";
import { useToast } from "../../../contexts/ToastContext.jsx";
import { parseSupabaseFunctionError } from "../../../supabase/hooks/inbox/helpers";
import { normaliseUkMobile, formatPhoneForDisplay } from "../../../utils/phone.js";
import { baseTrigger, deliveryIsUncertain, isUnknownOutcomeLogMessage, triggerLabel, uncertainCancellation } from "../../../supabase/hooks/useDeliveryFailures";
import { isHumanPhoneTakenError } from "../../../supabase/hooks/humans/phoneTaken";

function relativeTime(iso) {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleString("en-GB", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

// Shown in the booking detail when a customer notification for this booking
// failed to deliver and hasn't since been resent successfully. Lets staff fix
// the number (reusing the staff updateHuman path, which bypasses the
// phone-edit guard) and resend.
export function DeliveryFailureCard({ booking, failures, primaryHuman, onUpdateHuman }) {
  const toast = useToast();
  const messaging = useStaffMessaging();
  const [editing, setEditing] = useState(false);
  const [phoneDraft, setPhoneDraft] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [savingPhone, setSavingPhone] = useState(false);
  const [resending, setResending] = useState(false);

  if (!failures || failures.length === 0) return null;

  // Distinct trigger types that are currently failed (one resend per type).
  // An SMS fallback row resends as the notice it carried: the resend function
  // accepts only confirmed|reminder|cancelled. A failed "ready" text from before
  // the collection notice replaced it has nothing left to resend (#997).
  const triggers = [...new Set(failures.map((f) => baseTrigger(f.trigger_type)))].filter((t) => t !== "ready");
  // Only retired "ready" failures: nothing can be resent, so don't show the
  // card at all rather than invite staff to fix a number for an obsolete text.
  if (triggers.length === 0) return null;
  const cancellations = failures.filter((f) => baseTrigger(f.trigger_type) === "cancelled");
  // The failed WhatsApp and its SMS fallback are separate dashboard rows,
  // but an uncertain outcome on either reserves this recipient.
  const retryEvent = cancellations.find((failure) =>
    failure.cancellation_event_id && !cancellations.some((other) =>
      other.cancellation_event_id === failure.cancellation_event_id &&
      other.human_id === failure.human_id && uncertainCancellation(other)
    )
  )?.cancellation_event_id;
  const retryTriggers = triggers.filter((trigger) => {
    if (trigger === "cancelled") return Boolean(retryEvent);
    if (trigger !== "confirmed" && trigger !== "reminder") return false;
    return !failures.some((f) =>
      baseTrigger(f.trigger_type) === trigger && isUnknownOutcomeLogMessage(f.error_message)
    );
  });
  const currentPhone = primaryHuman?.phone || "";

  const startEdit = () => {
    setPhoneDraft(formatPhoneForDisplay(currentPhone));
    setPhoneError("");
    setEditing(true);
  };

  const handleSavePhone = async () => {
    const normalised = normaliseUkMobile(phoneDraft);
    if (!normalised) {
      setPhoneError("Enter a valid UK mobile (e.g. 07700 900 123).");
      return;
    }
    if (!primaryHuman || !onUpdateHuman) {
      setPhoneError("Can't update this customer's number here.");
      return;
    }
    setSavingPhone(true);
    try {
      const ownerKey = primaryHuman.fullName || primaryHuman.id;
      const saved = await onUpdateHuman(ownerKey, { phone: normalised });
      if (!saved) {
        toast.show("Couldn't save that number — give it another go", "error");
        return;
      }
      toast.show("Number updated — you can resend now", "success");
      setEditing(false);
    } catch (err) {
      toast.show(
        isHumanPhoneTakenError(err)
          ? "That number is already on another customer's record — open their profile to move it"
          : "Couldn't save that number — give it another go",
        "error",
      );
    } finally {
      setSavingPhone(false);
    }
  };

  const handleResend = async () => {
    if (resending) return;
    setResending(true);
    let anyError = false;
    try {
      for (const trigger of retryTriggers) {
        // One staff-callable function dispatches to the right notify function
        // server-side, so this card never needs
        // the webhook secret.
        const { error: invokeErr, data } = trigger === "cancelled"
          ? await messaging.resendBookingNotification(booking.id, trigger, retryEvent)
          : await messaging.resendBookingNotification(booking.id, trigger);
        if (!invokeErr && trigger === "cancelled" && (!data?.result?.recipients?.length ||
          !data.result.recipients.every((r) => r.sent === true))) {
          anyError = true;
          toast.show("Cancellation resend not confirmed. Check provider records.", "error");
        }
        if (invokeErr) {
          anyError = true;
          const detail = await parseSupabaseFunctionError(invokeErr, "Resend failed");
          toast.show(`${triggerLabel(trigger)} resend failed: ${detail}`, "error");
        }
      }
      if (!anyError) {
        toast.show(
          "Resent. It'll clear here once it's confirmed delivered.",
          "success",
        );
      }
    } catch (err) {
      toast.show(err instanceof Error ? err.message : String(err), "error");
    } finally {
      setResending(false);
    }
  };

  return (
    <div
      role="alert"
      className="mb-3 rounded-tile border border-red-200 bg-red-50 p-3"
    >
      <div className="flex items-start gap-2">
        <AlertTriangle size={16} className="text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <div className="text-body font-bold text-red-800">
            {/* "Didn't reach" is a claim only a reported failure supports. A
                Twilio accept with no receipt is unknown, not failed (#1017). */}
            {failures.every((f) => deliveryIsUncertain(f.error_message) || uncertainCancellation(f)) ||
              (triggers.length === 1 && cancellations.some(uncertainCancellation))
              ? triggers.length === 1
                ? `${triggerLabel(triggers[0])} not confirmed as delivered`
                : "Some messages are not confirmed as delivered"
              : triggers.length === 1
                ? `${triggerLabel(triggers[0])} didn't reach the customer`
                : "Some messages didn't reach the customer"}
          </div>
          <ul className="mt-1 space-y-0.5">
            {failures.map((f, i) => (
              <li key={`${f.trigger_type}-${i}`} className="text-caption text-red-700">
                <span className="font-semibold">{triggerLabel(f.trigger_type)}</span>
                {f.channel ? ` via ${f.channel}` : ""}
                {f.created_at ? ` · ${relativeTime(f.created_at)}` : ""}
                {f.error_message ? (
                  <span className="block text-red-500/90">{f.error_message}</span>
                ) : null}
              </li>
            ))}
          </ul>

          {cancellations.some((f) => uncertainCancellation(f) || !f.cancellation_event_id) && (
            <p>A cancellation may have been sent. Check provider records before contacting the customer.</p>
          )}
          {triggers.includes("day_closure") && (
            <p>Day closure notices can’t be resent from this booking. Check provider records before contacting the customer.</p>
          )}
          {retryTriggers.length > 0 && <>
          {/* Current number + inline fix */}
          <div className="mt-2 text-xs text-slate-700">
            <span className="font-semibold">Number on file:</span>{" "}
            {currentPhone ? formatPhoneForDisplay(currentPhone) : "none"}
          </div>

          {editing ? (
            <div className="mt-1.5">
              <div className="flex gap-2">
                <input
                  type="tel"
                  value={phoneDraft}
                  onChange={(e) => {
                    setPhoneDraft(e.target.value);
                    setPhoneError("");
                  }}
                  placeholder="07700 900 123"
                  aria-label="Correct mobile number"
                  aria-invalid={phoneError ? "true" : "false"}
                  aria-describedby={phoneError ? "delivery-phone-error" : undefined}
                  autoFocus
                  className={`flex-1 min-w-0 px-3 py-2 rounded-lg border text-body outline-none font-inherit text-slate-800 box-border ${
                    phoneError
                      ? "border-red-400 bg-red-50 focus:border-red-500"
                      : "border-slate-300 focus:border-brand-teal"
                  }`}
                />
                <button
                  type="button"
                  onClick={handleSavePhone}
                  disabled={savingPhone}
                  className="shrink-0 px-3 py-2 rounded-lg border-none bg-brand-teal text-white text-xs font-bold cursor-pointer font-inherit disabled:opacity-60"
                >
                  {savingPhone ? "Saving…" : "Save number"}
                </button>
              </div>
              {phoneError && (
                <p id="delivery-phone-error" role="alert" className="mt-1 text-caption text-red-600 font-semibold">
                  {phoneError}
                </p>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={startEdit}
              className="mt-1 text-xs font-bold text-brand-teal underline cursor-pointer bg-transparent border-none p-0 font-inherit"
            >
              Fix the number
            </button>
          )}

          {/* Resend */}
          <div className="mt-2.5">
            <button
              type="button"
              onClick={handleResend}
              disabled={resending}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full border-[1.5px] border-red-300 bg-white text-red-700 text-xs font-bold cursor-pointer font-inherit hover:bg-red-100 transition-colors disabled:opacity-60"
            >
              <Send size={13} className={resending ? "animate-pulse" : ""} aria-hidden="true" />
              {resending
                ? "Resending…"
                : retryTriggers.length < triggers.length
                  ? `Resend ${retryTriggers.map(triggerLabel).join(" and ").toLowerCase()}`
                  : retryTriggers.length === 1
                    ? "Resend message"
                    : "Resend all"}
            </button>
          </div>
          </>}
        </div>
      </div>
    </div>
  );
}
