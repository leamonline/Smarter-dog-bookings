// ============================================================
// src/components/views/inbox/thread/MessageBubble.jsx
//
// WhatsApp-style bubble. Inbound: white card with grey border, left-
// aligned. Outbound: a branded tint, right-aligned, with a provider status.
//
// Two "special" message shapes get richer treatment instead of leaking
// their raw placeholder syntax (see messageContent.js):
//   • Template sends — same bubble, with a small "Template" pill + the
//     friendly template name, and the actual message the customer
//     received as the body.
//   • Reactions — not a real message, so rendered as a lightweight
//     muted line (ReactionLine) when the source is not loaded, or as a chip on the source message.
//
// Channel and absolute timestamp are available to assistive technology.
// ============================================================

import { Check, CheckCheck, Clock3, CircleHelp, TriangleAlert, Zap } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { describeSendFailure } from "../describeSendFailure";
import { WINDOW_MS } from "../helpers.js";
import { Button } from "../../../ui/Button.jsx";
import { formatWhen, formatDayToken, formatTime } from "../helpers.js";
import { parseMessageContent, presentTemplate, isReminderConfirm } from "./messageContent";
import { ReactionLine } from "./ReactionLine.jsx";
import { StoredInboundMedia, isShowableMime } from "./StoredInboundMedia.jsx";
import { UnstoredInboundMedia } from "./UnstoredInboundMedia.jsx";

const CHANNEL_LABEL = {
  whatsapp: "WhatsApp",
  sms: "SMS",
  app: "App",
};

const DELIVERY = {
  pending: [Clock3, "Pending"],
  accepted: [Clock3, "Accepted by provider"],
  sent: [Check, "Sent"],
  delivered: [CheckCheck, "Delivered"],
  read: [CheckCheck, "Read"],
  failed: [TriangleAlert, "Failed"],
  ambiguous: [CircleHelp, "Delivery unconfirmed"],
  unknown: [CircleHelp, "Delivery unknown"],
};

function AttachedReactions({ reactions }) {
  if (!reactions.length) return null;
  return (
    <ul aria-label="Message reactions" className="mt-1 flex flex-wrap gap-1">
      {reactions.map((reaction) => {
        const parsed = parseMessageContent(reaction.content);
        const emoji = reaction.reaction_emoji ?? (parsed.kind === "reaction" ? parsed.emoji : null);
        const author = reaction.direction === "inbound" ? "Customer" : "Staff";
        const time = formatWhen(reaction.sent_at);
        return <li key={reaction.id} className="rounded-full border border-brand-paper-line bg-white px-1.5 text-caption text-brand-ink" title={`${author} · ${time}`}>
          <span aria-hidden="true">{emoji || "Reaction"}</span>
          <span className="sr-only">{author} reacted{emoji ? ` with ${emoji}` : ""} · {time}</span>
        </li>;
      })}
    </ul>
  );
}

function sentenceCase(text) {
  if (!text) return "";
  return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
}

/**
 * An automated message (a saved template or an interactive system message)
 * shrinks to one line: "Appointment reminder sent · 15:00 · Read", with Show
 * to read exactly what the customer received. A failed one keeps the full
 * bubble, because its recovery actions live there.
 */
function AutomatedLine({ message, label, body, clock, delivery, reactions, srWhen }) {
  const [expanded, setExpanded] = useState(false);
  const bodyId = `automated-${message.id || message.sent_at}`;
  return (
    <div className="mb-2 flex justify-end" data-message-id={message.id || undefined}>
      <div
        className={`min-w-0 max-w-[90%] border border-slate-200 bg-white px-3 py-1 text-caption text-ink-muted md:max-w-[75%] ${
          expanded ? "rounded-card" : "rounded-full"
        }`}
      >
        <div className="flex flex-wrap items-center gap-x-1.5">
          <Zap size={13} aria-hidden="true" className="shrink-0 text-brand-ink" />
          <span>
            <span className="font-semibold text-brand-ink">{sentenceCase(label)}</span>
            {" sent · "}
            {clock}
            {delivery ? ` · ${delivery[1]}` : ""}
          </span>
          <span className="sr-only">{srWhen}</span>
          <button
            type="button"
            aria-expanded={expanded}
            aria-controls={bodyId}
            onClick={() => setExpanded((open) => !open)}
            className="font-semibold text-brand-ink underline underline-offset-2 pointer-coarse:min-h-11 pointer-coarse:px-2 focus-visible:outline-2 focus-visible:outline-brand-ink"
          >
            {expanded ? "Hide" : "Show"}
            <span className="sr-only"> the {sentenceCase(label).toLowerCase()} message</span>
          </button>
        </div>
        <div id={bodyId} hidden={!expanded} className="mt-1 whitespace-pre-wrap wrap-anywhere pb-1 text-sm text-brand-ink">
          {body}
        </div>
        <AttachedReactions reactions={reactions} />
      </div>
    </div>
  );
}

export function MessageBubble({ message, conversation, onRetry, onOpenTemplates, reactions = [] }) {
  const [retryState, setRetryState] = useState("idle");
  // Set before the "sending" render, so a second click in the same turn
  // cannot start another text. The disabled button covers later clicks.
  const retryLock = useRef(false);
  const parsed = parseMessageContent(message.content);

  const deadline = Date.parse(conversation?.last_inbound_at) + WINDOW_MS;
  const [, refreshWindow] = useState(0);
  useEffect(() => {
    if (message.status !== "failed" || !Number.isFinite(deadline)) return;
    const delay = deadline - Date.now();
    if (delay <= 0) return;
    const timer = window.setTimeout(() => refreshWindow((version) => version + 1), delay);
    return () => window.clearTimeout(timer);
  }, [deadline, message.status]);

  // Reactions aren't real messages — render a lightweight line, not a bubble.
  // Prefer the structured reaction_emoji column (populated at ingestion +
  // backfilled); fall back to the parsed "[reaction…]" string for any rows
  // predating that change.
  const reactionEmoji =
    message.reaction_emoji ?? (parsed.kind === "reaction" ? parsed.emoji : null);
  if (message.reaction_emoji != null || parsed.kind === "reaction") {
    return <ReactionLine message={message} emoji={reactionEmoji} />;
  }

  const isInbound = message.direction === "inbound";
  const channel = message.channel ?? "whatsapp";
  const isSMS = channel === "sms";
  const isApp = channel === "app";
  const isFailed = !isInbound && message.status === "failed";
  const failure = isFailed && channel === "whatsapp"
    ? describeSendFailure(message, conversation, Date.now())
    : null;
  const canRetry = onRetry && (!failure || failure.action === "retry");
  const canChooseTemplate = onOpenTemplates && !message.retry_elsewhere && failure?.action === "template";

  // Reminder confirmation — the customer tapped "Confirm" on the
  // appointment-reminder. Show a celebratory sticker instead of a bare
  // "Confirm" bubble so staff can see at a glance the visit is confirmed.
  if (isInbound && isReminderConfirm(message.content)) {
    return (
      <div className="flex justify-start mb-2">
        <div className="inline-flex items-center gap-2 max-w-[90%] md:max-w-[75%] rounded-card rounded-bl-sm px-3.5 py-2.5 bg-emerald-50 border border-emerald-300 shadow-sm">
          <span aria-hidden="true" className="text-[20px] leading-none">🐾</span>
          <div className="min-w-0">
            <div className="text-sm font-bold text-emerald-900 leading-snug">
              I&apos;ll be there, see you soon!
            </div>
            <div className="text-micro text-emerald-800 font-semibold mt-0.5">
              Confirmed · {formatWhen(message.sent_at)}
            </div>
            <AttachedReactions reactions={reactions} />
          </div>
        </div>
      </div>
    );
  }

  const failedColor = "bg-rose-50 border border-rose-200 text-rose-950 rounded-br-sm";

  // A stored customer photo, video or voice note (downloaded from Meta
  // into the whatsapp-media bucket). When present it replaces the
  // "📷 Photo" / "🎬 Video" / "🎙️ Voice message" chip; any caption the
  // customer typed is the message content and renders below. The stored
  // mime decides which player.
  const storedMedia =
    isInbound && message.media_path && isShowableMime(message.media_mime)
      ? {
          path: message.media_path,
          mime: message.media_mime,
          mediaType: parsed.kind === "media" ? parsed.mediaType : undefined,
        }
      : null;

  const template =
    parsed.kind === "template"
      ? presentTemplate(parsed.templateId, parsed.values, parsed.rawArgs)
      : null;
  // System tags ([flow:…] etc.) are outbound-only, so don't pill-ify a
  // genuine inbound message that happens to start with "[flow]".
  const system = !isInbound && parsed.kind === "system" ? parsed : null;

  const channelLabel = CHANNEL_LABEL[channel] ?? channel.toUpperCase();
  const dayToken = formatDayToken(message.sent_at);
  const clock = formatTime(message.sent_at);
  const absoluteWhen = message.sent_at ? new Date(message.sent_at).toLocaleString("en-GB") : "";
  const isAutomated = Boolean(template || system);
  const delivery = !isInbound && message.status
    ? (message.status === "read" && isSMS ? null : Object.hasOwn(DELIVERY, message.status) ? DELIVERY[message.status] : DELIVERY.unknown)
    : null;
  const DeliveryIcon = delivery?.[0];
  // Staff messages are charcoal with white text (the redesign); app replies
  // included, so who wrote a message reads the same on every channel.
  const outboundColor = isAutomated
    ? "border border-slate-200 bg-white text-brand-ink rounded-br-sm"
    : "bg-brand-ink text-white rounded-br-sm";
  const srWhen = `${channelLabel}${dayToken ? `, ${dayToken}` : ""}${absoluteWhen ? `, ${absoluteWhen}` : ""}${isAutomated ? ", automated" : ""}${isApp ? ", in the app" : ""}`;

  if (isAutomated && !isFailed) {
    const automated = template ?? system;
    return (
      <AutomatedLine
        message={message}
        label={automated.label}
        body={automated.body}
        clock={clock}
        delivery={delivery}
        reactions={reactions}
        srWhen={srWhen}
      />
    );
  }
  const onCharcoal = !isInbound && !isFailed && !isAutomated;

  async function handleConfirmedRetry() {
    if (retryLock.current || !canRetry) return;
    retryLock.current = true;
    setRetryState("sending");
    try {
      const result = await onRetry(message);
      setRetryState(result?.ok ? "succeeded" : "failed");
    } catch {
      setRetryState("failed");
    } finally {
      retryLock.current = false;
    }
  }

  return (
    <div
      className={`flex ${isInbound ? "justify-start" : "justify-end"} mb-2`}
      data-message-id={message.id || undefined}
      data-delivery-failed={isFailed ? "true" : undefined}
      tabIndex={isFailed ? -1 : undefined}
    >
      {/* wrap-anywhere, not break-words: as a flex item the bubble's minimum
          width is its min-content width, and only overflow-wrap:anywhere
          lets an unbroken URL contribute break points to that — break-word
          wraps the text but leaves the box as wide as the URL, which is how
          a 40-character customer link pushed bubbles off a phone screen.
          min-w-0 is the belt to that brace. */}
      <div
        className={`min-w-0 max-w-[90%] md:max-w-[75%] wrap-anywhere rounded-card px-3 py-2 text-sm whitespace-pre-wrap ${
          isInbound
            ? "bg-white border border-slate-200 text-slate-800 rounded-bl-sm"
            : isFailed
              ? failedColor
              : outboundColor
        }`}
      >
        {template ? (
          <>
            <div className="mb-1 flex flex-wrap items-center gap-x-1.5">
              <span
                className="inline-flex items-center gap-1 text-caption font-semibold text-ink-muted"
                title="Automated message sent from a saved template"
              >
                <svg width="9" height="9" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M13 2L3 14h7v8l10-12h-7z" />
                </svg>
                Template
              </span>
              <span className="text-caption font-semibold text-slate-600">
                {template.label}
              </span>
            </div>
            {template.body}
          </>
        ) : system ? (
          <>
            <div className="mb-1 flex flex-wrap items-center gap-x-1.5">
              <span
                className="inline-flex items-center gap-1 px-1 rounded text-[9px] font-bold tracking-wide bg-brand-ink/15 text-brand-ink"
                title="Automated interactive message"
              >
                <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                </svg>
                {system.label}
              </span>
            </div>
            {system.body}
          </>
        ) : storedMedia ? (
          <>
            <StoredInboundMedia
              path={storedMedia.path}
              mime={storedMedia.mime}
              mediaType={storedMedia.mediaType}
            />
            {parsed.kind === "text" && parsed.text ? parsed.text : null}
          </>
        ) : parsed.kind === "media" ? (
          // Not stored yet: the chip, with a Load button while Meta still has it.
          <UnstoredInboundMedia message={message} parsed={parsed} />
        ) : (
          message.content ?? <span className="italic text-slate-500">(non-text message)</span>
        )}
        <div className={`mt-1 text-micro font-medium ${isInbound ? "text-left text-ink-muted" : "text-right"} ${onCharcoal ? "text-white/80" : isInbound ? "" : "text-ink-muted"}`}>
          <span className="sr-only">{srWhen}</span>
          <span aria-hidden="true">{isInbound ? clock : `You · ${clock}`}</span>
          {delivery && !isInbound && (
            <span className={`inline-flex items-center gap-1 align-middle ${isFailed ? "ml-1 font-bold text-rose-700" : ""}`} title={delivery[1]}>
              {isFailed || ["ambiguous", "unknown"].includes(message.status)
                ? <>{DeliveryIcon && <DeliveryIcon size={13} aria-hidden="true" />}<span>{delivery[1]}</span></>
                : <span>{` · ${delivery[1]}`}</span>}
            </span>
          )}
        </div>
        <AttachedReactions reactions={reactions} />
        {isFailed && retryState === "succeeded" && (
          <div
            role="status"
            className="mt-2 rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-1.5 text-caption font-semibold leading-snug text-emerald-800"
          >
            Original send failed · Sent again successfully
          </div>
        )}
        {isFailed && retryState !== "succeeded" && (
          <div
            role="alert"
            className="mt-2 rounded-lg border border-rose-200 bg-white/80 px-2 py-1.5 text-caption leading-snug text-rose-800"
          >
            <div>
              <span className="font-bold">{failure?.headline ?? "Message failed"}</span>
              {failure?.detail && <p>{failure.detail}</p>}
            </div>
            {(failure?.rawDetail || message.error_message) && (
              <details className="mt-1">
                <summary className="cursor-pointer underline">Details</summary>
                <p className="wrap-anywhere">{failure?.rawDetail ?? message.error_message}</p>
              </details>
            )}
            {canRetry && (retryState === "confirm" || retryState === "sending") ? (
              <div className="mt-2">
                <p>This message may already have arrived. Send it again?</p>
                <div className="mt-1.5 flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={retryState === "sending"}
                    onClick={handleConfirmedRetry}
                    className="min-h-9 rounded-full bg-rose-700 px-3 font-bold text-white disabled:opacity-50"
                  >
                    {retryState === "sending" ? "Sending…" : "Send again"}
                  </button>
                  <button
                    type="button"
                    disabled={retryState === "sending"}
                    onClick={() => setRetryState("idle")}
                    className="min-h-9 rounded-full border border-rose-300 bg-white px-3 font-bold text-rose-800 disabled:opacity-50"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : canRetry ? (
              <button
                type="button"
                disabled={retryState === "sending"}
                onClick={() => setRetryState("confirm")}
                className="mt-2 min-h-9 rounded-full border border-rose-300 bg-white px-3 font-bold text-rose-800 disabled:opacity-50"
              >
                {retryState === "sending" ? "Sending…" : "Retry"}
              </button>
            ) : canChooseTemplate ? (
              <Button variant="ghost" size="sm" onClick={onOpenTemplates} className="mt-2">
                Choose a template
              </Button>
            ) : message.retry_elsewhere ? (
              <p className="mt-2">Sent from another of their conversations. Open that one in the list to send it again.</p>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}
