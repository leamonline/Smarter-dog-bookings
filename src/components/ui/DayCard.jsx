import { useRef } from "react";
import { Flag, Car, Clock, PhoneOff, X, Check } from "lucide-react";
import { BookingStatusBadge } from "./BookingStatusBadge";
import { Button } from "./Button.jsx";
import "./dayCard.css";

/** Left-rule weight, in pixels. The only thing urgency changes about colour. */
const RULE_CALM = 7;
const RULE_URGENT = 10;
const RULE_OVERDUE = 14;

/**
 * @typedef {{ kind: "due" | "paid" | "unknown", text?: string } | null} DayCardBalance
 *   `text` is the amount, already formatted ("£38"), for kind "due".
 */

function balanceWords(balance) {
  if (balance?.kind === "due") return `${balance.text} due`;
  if (balance?.kind === "paid") return "Paid";
  if (balance?.kind === "unknown") return "Payment not known";
  return null;
}

/**
 * @typedef {{
 *   state: "notHere" | "inSalon" | "ready" | "collected" | "off";
 *   text?: string;
 *   label?: string;
 *   onPress?: () => void;
 *   busy?: boolean;
 * }} DayCardMark
 *   Where the dog is and what happens next. `state` draws the circle at the
 *   start of the strip, which is a picture only: the strip already says the
 *   status in words. With `text`, `label` and `onPress` the strip also gets a
 *   button on the right that takes the dog's next step. `text` is what it
 *   shows; `label` is its full name and must contain `text` as written.
 */

/** The checklist circle. Shape carries the state, so colour is never alone. */
function DayCardMark({ mark, tone }) {
  const { state, busy = false } = mark;
  const filled = state === "ready" || state === "collected" || state === "inSalon";
  return (
    <span
      aria-hidden="true"
      data-day-mark={state}
      className="wallet-mark flex size-[26px] items-center justify-center rounded-full"
      style={{
        backgroundColor: filled ? tone.edge : "rgb(255 255 255 / 70%)",
        border: `2px solid ${state === "notHere" ? tone.meta : tone.edge}`,
        color: state === "off" ? tone.ink : "white",
        opacity: busy ? 0.5 : 1,
      }}
    >
      {state === "ready" || state === "collected" ? <Check size={16} strokeWidth={3} /> : null}
      {state === "inSalon" ? <span className="size-2 rounded-full bg-white" /> : null}
      {state === "off" ? <X size={14} strokeWidth={3} /> : null}
    </span>
  );
}

/** The next step, in words, on a card that is not open. */
function DayCardStep({ mark, tone }) {
  const { text, label, onPress, busy = false } = mark;
  return (
    <Button
      variant="unstyled"
      data-day-step
      aria-label={label}
      disabled={busy}
      aria-busy={busy || undefined}
      onClick={(event) => {
        event.stopPropagation();
        onPress();
      }}
      className="wallet-step rounded-md px-1 text-[13.5px] font-semibold outline-none transition-transform active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
      style={{ backgroundColor: tone.ink, color: tone.tint, outlineColor: tone.ink }}
    >
      {text}
    </Button>
  );
}

/**
 * @param {{
 *   id: string;
 *   tone: { key: string; label: string; tint: string; edge: string; ink: string; meta: string; needsAttention?: boolean };
 *   status?: string;
 *   cancelReason?: string | null;
 *   confirmation?: "unconfirmed" | "reminderFailed" | "confirmed" | null;
 *   flag?: string | null;
 *   time?: string;
 *   spokenTime?: string;
 *   dogName: string;
 *   ownerName?: string;
 *   ownerSurname?: string;
 *   subtitle?: string;
 *   timing?: string | null;
 *   countdown?: boolean;
 *   urgent?: boolean;
 *   readyOverdue?: boolean;
 *   onTheWay?: boolean;
 *   balance?: DayCardBalance;
 *   safetyFacts?: string[];
 *   undelivered?: { chip: string; detail: string } | null;
 *   summary?: import("react").ReactNode;
 *   dateLabel?: string;
 *   dimmed?: boolean;
 *   lifted?: boolean;
 *   inPile?: boolean;
 *   clip?: number | null;
 *   stackStyle?: import("react").CSSProperties;
 *   onToggle: () => void;
 *   onClose?: () => void;
 *   headRef?: import("react").Ref<HTMLButtonElement>;
 *   detailsRef?: import("react").Ref<HTMLElement>;
 *   mark?: DayCardMark | null;
 *   children?: import("react").ReactNode;
 * }} props
 */
export function DayCard({
  id,
  tone,
  status,
  cancelReason,
  confirmation = null,
  flag = null,
  time,
  spokenTime = time,
  dogName,
  ownerName = "",
  ownerSurname = "",
  subtitle,
  timing,
  countdown = false,
  urgent = false,
  readyOverdue = false,
  onTheWay = false,
  balance = null,
  safetyFacts = [],
  undelivered = null,
  summary = null,
  dateLabel: _dateLabel,
  dimmed = false,
  lifted = false,
  inPile = false,
  clip = null,
  stackStyle,
  onToggle,
  onClose,
  headRef,
  detailsRef,
  mark = null,
  children,
}) {
  const gesture = useRef(null);
  const ignoreClick = useRef(false);
  const startSwipe = (event) => {
    ignoreClick.current = false;
    if (!onClose || !lifted || event.pointerType !== "touch" || !event.isPrimary) return;
    gesture.current = { x: event.clientX, y: event.clientY, pointer: event.pointerId };
    if (event.isTrusted) event.currentTarget.setPointerCapture?.(event.pointerId);
  };
  const dragSwipe = (event) => {
    const start = gesture.current;
    if (start?.pointer !== event.pointerId) return;
    const distance = event.clientY - start.y;
    const horizontal = Math.abs(event.clientX - start.x);
    event.currentTarget.closest("[data-stack-card]").style.setProperty(
      "--wallet-drag", distance > horizontal ? `${Math.min(100, distance * 0.55)}px` : "0px",
    );
  };
  const endSwipe = (event) => {
    const start = gesture.current;
    if (start?.pointer !== event.pointerId) return;
    gesture.current = null;
    event.currentTarget.closest("[data-stack-card]").style.removeProperty("--wallet-drag");
    const distance = event.clientY - start.y;
    const horizontal = Math.abs(event.clientX - start.x);
    ignoreClick.current = event.type === "pointercancel" || Math.abs(distance) > 10 || horizontal > 10;
    if (event.type === "pointerup" && distance >= 65 && distance > horizontal * 1.25) onClose?.();
  };

  const step = !lifted && mark?.text && mark.onPress ? mark : null;
  const ruleWidth = readyOverdue ? RULE_OVERDUE : urgent ? RULE_URGENT : RULE_CALM;
  const drawerId = `stack-drawer-${id}`;
  const money = balanceWords(balance);
  const moreSafety = safetyFacts.length > 1 ? ` +${safetyFacts.length - 1}` : "";
  const meta = [subtitle, ownerSurname].filter(Boolean).join(" · ");

  // Speak the strip's visible words first, exactly and in the order they
  // appear, so a voice-control user who says what they see matches the button
  // (WCAG 2.5.3, label in name). Nothing may be inserted among them: axe
  // checks that the visible text appears as one run inside the name, and a
  // "Safety note:" prefix in front of the warning broke that run. Extra spoken
  // context follows: every safety note in full, the appointment time when it is
  // shown otherwise, and the owner's whole name.
  const spoken = [
    time || "--:--",
    dogName,
    money,
    flag || (status ? tone.label : null),
    !lifted && safetyFacts.length ? `${safetyFacts[0]}${moreSafety}` : null,
    undelivered ? undelivered.chip : null,
    meta,
    timing,
    onTheWay ? "On the way" : null,
    !lifted && safetyFacts.length ? `Safety note: ${safetyFacts.join(". ")}` : null,
    spokenTime && spokenTime !== time ? `Appointment time ${spokenTime}` : null,
    ownerName && ownerName !== ownerSurname ? `owner ${ownerName}` : null,
  ]
    .filter(Boolean)
    .join(". ");

  return (
    <li
      data-stack-card
      data-booking-id={id}
      data-status-key={tone.key}
      data-urgent={urgent ? "true" : "false"}
      data-lifted={lifted ? "true" : "false"}
      data-has-mark={mark ? "true" : undefined}
      data-has-step={step ? "true" : undefined}
      data-in-pile={inPile ? "true" : "false"}
      inert={inPile}
      className={`wallet-appointment overflow-hidden rounded-card ${
        dimmed && !lifted ? "opacity-50" : "opacity-100"
      }`}
      style={{
        ...stackStyle,
        "--wallet-peek": clip == null ? undefined : `${clip}px`,
        backgroundColor: "var(--queue-card-bg, var(--card-tint))",
        borderLeftStyle: "solid",
        borderLeftColor: tone.edge,
        borderLeftWidth: `${ruleWidth}px`,
        // Consumed by the rows below so the ink stays with the tint.
        "--card-tint": tone.tint,
        "--card-edge": tone.edge,
        "--card-ink": tone.ink,
        "--card-meta": tone.meta,
        color: tone.ink,
      }}
    >
      {mark ? <DayCardMark mark={mark} tone={tone} /> : null}
      {step ? <DayCardStep mark={step} tone={tone} /> : null}
      <button
        ref={headRef}
        type="button"
        data-stack-head
        aria-label={summary ? undefined : spoken}
        aria-expanded={lifted}
        aria-controls={drawerId}
        onPointerDown={startSwipe}
        onPointerMove={dragSwipe}
        onPointerUp={endSwipe}
        onPointerCancel={endSwipe}
        onClick={() => {
          if (!ignoreClick.current) onToggle();
          ignoreClick.current = false;
        }}
        className="wallet-strip relative w-full text-left outline-none focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-[3px]"
        style={{ outlineColor: tone.ink }}
      >
        {/* A grabber, as on an iPhone sheet: the open card can be pulled down
            to put it away. Picture only; Close and Escape say the same. */}
        {lifted && onClose ? (
          <span
            aria-hidden="true"
            data-stack-grabber
            className="absolute left-1/2 top-1.5 h-1 w-9 -translate-x-1/2 rounded-full"
            style={{ backgroundColor: "var(--card-meta)", opacity: 0.45 }}
          />
        ) : null}
        <span className="wallet-line wallet-line-1">
          <span className="wallet-time text-[19px] font-bold tabular-nums tracking-[-0.01em]">
            {time || "--:--"}
          </span>{" "}
          <span className="wallet-name min-w-0 break-words text-[17px] font-medium">{dogName}</span>{" "}
          {money ? (
            <span
              data-stack-balance
              className={`shrink-0 text-xs tabular-nums ${balance?.kind === "due" ? "font-bold" : ""}`}
              style={balance?.kind === "due" ? undefined : { color: "var(--card-meta)" }}
            >
              {money}
            </span>
          ) : null}{" "}
          {flag ? (
            // A flag outranks the booking's own status: the salon is closed, so
            // "Reconfirmed" is no longer the news. Inverted like any state that
            // needs chasing, so it reads as a job and not another calm label.
            <span
              data-stack-flag
              aria-hidden="true"
              className="inline-flex shrink-0 items-center whitespace-nowrap rounded-full border px-2 py-1 text-xs font-bold leading-none"
              style={{ backgroundColor: tone.ink, color: tone.tint, borderColor: tone.ink }}
            >
              {flag}
            </span>
          ) : status ? (
            <BookingStatusBadge
              status={status}
              cancelReason={cancelReason}
              confirmation={confirmation}
              variant="pill"
              className="max-w-full"
            />
          ) : null}
        </span>{" "}
        {summary || (meta || timing || onTheWay || undelivered || (!lifted && safetyFacts.length) ? <span className="wallet-line wallet-line-2 text-xs" style={{ color: "var(--card-meta)" }}>
          <span data-stack-meta className="min-w-0 flex-1 break-words">
            {[
              !lifted && safetyFacts.length ? (
                <span key="safety" data-stack-safety className="font-bold" style={{ color: "var(--card-ink)" }}>
                  <Flag size={14} fill="currentColor" aria-hidden="true" className="mr-1 inline align-[-2px] text-brand-coral-text" />
                  {safetyFacts[0]}{moreSafety}
                </span>
              ) : null,
              undelivered ? (
                <span key="undelivered" data-undelivered className="font-semibold" style={{ color: "var(--card-ink)" }}>
                  <PhoneOff size={12} aria-hidden="true" className="mr-1 inline align-[-1px]" />
                  {undelivered.chip}
                </span>
              ) : null,
              meta ? <span key="meta" data-stack-subtitle>{meta}</span> : null,
            ]
              .filter(Boolean)
              .flatMap((piece, index) => (index === 0 ? [piece] : [" · ", piece]))}
          </span>{" "}
          {timing || onTheWay ? (
            <span
              data-stack-timing
              data-countdown={countdown ? "true" : undefined}
              className={`shrink-0 tabular-nums ${urgent || countdown ? "font-bold" : ""}`}
              style={urgent || countdown ? { color: "var(--card-ink)" } : undefined}
            >
              {readyOverdue && <Clock size={12} aria-hidden="true" className="mr-1 inline align-[-1px]" />}
              {timing}
              {timing && onTheWay ? " · " : ""}
              {onTheWay && (
                <span data-stack-on-the-way>
                  <Car size={12} aria-hidden="true" className="mr-1 inline align-[-1px]" />On the way
                </span>
              )}
            </span>
          ) : null}
        </span> : null)}
      </button>

      <div
        id={drawerId}
        className="wallet-drawer grid"
        style={{ gridTemplateRows: lifted ? "1fr" : "0fr" }}
      >
        <div className="overflow-hidden" inert={!lifted}>
          <section
            ref={detailsRef}
            data-stack-details
            aria-label={`${dogName} — details`}
            tabIndex={-1}
            className="wallet-details flex flex-col border-t border-black/[0.09] outline-none"
          >
            {/* The strip above already says the time, the dog and its status,
                and the page header says the date, so the open card repeats
                none of them: only Close. Beside the queue (no onClose) the
                drawer names the dog instead of offering Close. */}
            {onClose ? (
              <div
                className="wallet-details-head flex shrink-0 items-center justify-end gap-2 px-3.5 pt-2"
                onPointerDown={startSwipe}
                onPointerMove={dragSwipe}
                onPointerUp={endSwipe}
                onPointerCancel={endSwipe}
              >
                <button
                  type="button"
                  data-stack-close
                  aria-label={`Close ${dogName}`}
                  onClick={() => {
                    if (!ignoreClick.current) onClose();
                    ignoreClick.current = false;
                  }}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-black/[0.07] px-4 text-[13.5px] font-semibold outline-none hover:bg-black/[0.11] focus-visible:outline focus-visible:outline-2"
                  style={{ color: "var(--card-ink)", outlineColor: tone.ink }}
                >
                  <X size={16} aria-hidden="true" />
                  Close
                </button>
              </div>
            ) : (
              // Beside the queue every card is tinted by its status, so the
              // tint cannot also say which one is open. Name it here, as one
              // string so it never duplicates the strip's own text nodes.
              <p
                data-stack-details-title
                aria-hidden="true"
                className="m-0 shrink-0 px-3.5 pt-3 text-[17px] font-bold tabular-nums"
                style={{ color: "var(--card-ink)" }}
              >
                {`${time || "--:--"} · ${dogName}`}
              </p>
            )}
            <div className="wallet-details-scroll px-3.5">{children}</div>
          </section>
        </div>
      </div>
    </li>
  );
}
