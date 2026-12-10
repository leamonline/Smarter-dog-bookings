import type { TerminalKind } from "../../../engine/bookingReceipt";
import { BookedScreen, type BookedScreenProps } from "./BookedScreen";
import { RequestSentScreen, WaitlistScreen } from "./NoticeScreens";

export interface BookingTerminalScreenProps extends BookedScreenProps {
  kind: TerminalKind;
}

// Picks which end-of-flow screen to show. `kind` comes from terminalKind(),
// which owns the precedence (request sent, then waitlist, then booked).
export function BookingTerminalScreen({ kind, ...booked }: BookingTerminalScreenProps) {
  const { headingRef, summary, onComplete } = booked;
  const { dogNameStr, dateLabel, timeLabel } = summary;
  if (kind === "requestSent") {
    return (
      <RequestSentScreen
        dogNameStr={dogNameStr}
        dateLabel={dateLabel}
        timeLabel={timeLabel}
        headingRef={headingRef}
        onComplete={onComplete}
      />
    );
  }
  if (kind === "waitlisted") {
    return <WaitlistScreen dogNameStr={dogNameStr} dateLabel={dateLabel} headingRef={headingRef} onComplete={onComplete} />;
  }
  return <BookedScreen {...booked} />;
}
