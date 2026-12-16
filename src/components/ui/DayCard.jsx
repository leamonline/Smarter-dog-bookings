import { useRef } from "react";
import { Flag, Car, Clock, PhoneOff, X } from "lucide-react";
import { BookingStatusBadge } from "./BookingStatusBadge";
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
  dateLabel,
  dimmed = false,
  lifted = false,
  inPile = false,
  clip = null,
  stackStyle,
  onToggle,
  onClose,
  headRef,
  detailsRef,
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
        className="wallet-strip w-full text-left outline-none focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-[3px]"
        style={{ outlineColor: tone.ink }}
      >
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
            <div className="flex shrink-0 items-center justify-between gap-2 px-3.5">
              <span className="text-caption font-medium" style={{ color: "var(--card-meta)" }}>{dateLabel}</span>
              {!onClose ? (
                <strong className="min-w-0 break-words py-3">{time} {dogName}</strong>
              ) : (
              <button
                type="button"
                data-stack-close
                aria-label={`Close ${dogName}`}
                onClick={onClose}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-md px-3 text-[13.5px] font-semibold outline-none focus-visible:outline focus-visible:outline-2"
                style={{ color: "var(--card-ink)", outlineColor: tone.ink }}
              >
                <X size={16} aria-hidden="true" />
                Close
              </button>
              )}
            </div>
            <div className="wallet-details-scroll px-3.5 pb-3.5">{children}</div>
          </section>
        </div>
      </div>
    </li>
  );
}
