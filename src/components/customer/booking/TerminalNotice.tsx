import type { ReactNode, Ref } from "react";
import { Clipboard } from "lucide-react";
import { ScribbleUnderline } from "../../ui/ScribbleUnderline.jsx";
import { BackToDashboardButton, SuccessShell } from "./SuccessShell";

interface TerminalNoticeProps {
  title: ReactNode;
  headingRef: Ref<HTMLHeadingElement>;
  onComplete: () => void;
  children: ReactNode;
}

// The clipboard-polaroid layout shared by "Request sent" and the waitlist
// screen: a heading that takes focus, one sentence, one way back.
export function TerminalNotice({ title, headingRef, onComplete, children }: TerminalNoticeProps) {
  return (
    <SuccessShell>
      <div className="booking-success booking-success--waitlist">
        <div className="booking-success-polaroid" aria-hidden="true">
          <div className="booking-success-polaroid-photo">
            <Clipboard size={48} />
          </div>
        </div>
        <h1 ref={headingRef} tabIndex={-1} className="booking-success-title">
          {title}
          <ScribbleUnderline color="var(--color-brand-coral)" />
        </h1>
        <p className="booking-success-subtitle">{children}</p>
        <div className="booking-success-actions">
          <BackToDashboardButton onClick={onComplete} />
        </div>
      </div>
    </SuccessShell>
  );
}
