import type { Ref } from "react";
import { BackToDashboardButton, SuccessShell } from "./SuccessShell";
import { TerminalNotice } from "./TerminalNotice";

interface NoticeCommon {
  headingRef: Ref<HTMLHeadingElement>;
  onComplete: () => void;
}

export function RequestSentScreen({
  dogNameStr,
  dateLabel,
  timeLabel,
  headingRef,
  onComplete,
}: NoticeCommon & { dogNameStr: string; dateLabel: string; timeLabel: string }) {
  return (
    <TerminalNotice title="Request sent" headingRef={headingRef} onComplete={onComplete}>
      We&apos;ve sent your preferred time for {dogNameStr} on <strong>{dateLabel}</strong> at{" "}
      <strong>{timeLabel}</strong> to the team. Your original appointment stays booked unless they approve the
      change.
    </TerminalNotice>
  );
}

export function WaitlistScreen({
  dogNameStr,
  dateLabel,
  headingRef,
  onComplete,
}: NoticeCommon & { dogNameStr: string; dateLabel: string }) {
  return (
    <TerminalNotice
      title={<>You&apos;re on the waitlist!</>}
      headingRef={headingRef}
      onComplete={onComplete}
    >
      We&apos;ve added {dogNameStr} to the waitlist for <strong>{dateLabel}</strong>. We&apos;ll be in touch as soon
      as a slot opens up.
    </TerminalNotice>
  );
}

// No heading here on purpose: the alert is the message.
export function InvalidRescheduleScreen({ onComplete }: { onComplete: () => void }) {
  return (
    <SuccessShell>
      <div className="booking-success booking-success--recovery">
        <div role="alert" className="portal-alert portal-alert--error">
          This reschedule link isn’t valid. Please return to your dashboard and choose Reschedule again.
        </div>
        <div className="booking-success-actions">
          <BackToDashboardButton onClick={onComplete} />
        </div>
      </div>
    </SuccessShell>
  );
}
