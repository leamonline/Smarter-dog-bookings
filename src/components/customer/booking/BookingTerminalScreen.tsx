import { BookedScreen, type BookedScreenProps } from "./BookedScreen";
import { RequestSentScreen, WaitlistScreen } from "./NoticeScreens";

export type BookingTerminalScreenProps =
  | ({ kind: "booked" } & BookedScreenProps)
  | ({ kind: "waitlisted" | "requestSent" } & Pick<BookedScreenProps, "headingRef" | "summary" | "onComplete">);

// Picks which end-of-flow screen to show. `kind` comes from terminalKind(),
// which owns the precedence (request sent, then waitlist, then booked).
export function BookingTerminalScreen(props: BookingTerminalScreenProps) {
  if (props.kind === "booked") return <BookedScreen {...props} />;
  const { kind, headingRef, summary, onComplete } = props;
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
  return <WaitlistScreen dogNameStr={dogNameStr} dateLabel={dateLabel} headingRef={headingRef} onComplete={onComplete} />;
}
