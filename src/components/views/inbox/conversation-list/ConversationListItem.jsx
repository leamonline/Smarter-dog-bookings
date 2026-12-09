// ============================================================
// src/components/views/inbox/conversation-list/ConversationListItem.jsx
//
// Compact conversation row. Competing operational signals collapse into one
// winning status; the WhatsApp reply-window constraint stays separate because
// it describes how staff may reply rather than what state the conversation is in.
// ============================================================

import { conversationWhatsappStop } from "../../../../engine/whatsappReenable";
import {
  displayName,
  formatWhen,
  inboxWindowBadge,
} from "../helpers.js";
import { getConversationPresentation } from "../workspace/inboxWorkspaceModel.js";
import { previewMessageText } from "../thread/messageContent";
import { channelMarkerLabel } from "../../../../supabase/appInbox";

const STATUS_TONES = {
  danger: "border-rose-200 bg-rose-50 text-rose-800",
  warning: "border-brand-mustard-tint bg-feedback-warning-tint text-feedback-warning-ink",
  success: "border-emerald-200 bg-emerald-50 text-emerald-800",
  info: "border-brand-ink/20 bg-brand-ink/5 text-brand-ink",
  neutral: "border-slate-200 bg-slate-100 text-slate-700",
};

export function ConversationListItem({
  conv,
  waitingLabel = null,
  isSelected,
  onSelect,
  openButtonRef,
  onOpenKeyDown,
  isChecked = false,
  showCompactCheckbox = false,
  onToggleSelect,
  onShowFailed,
}) {
  const unread = conv.unread_count > 0;
  const isClosed = !!conv.closed_at;
  const presentation = getConversationPresentation(conv);
  const rowStatus = presentation.workflow;
  const stopped = conversationWhatsappStop(conv).kind !== "none";
  const windowBadge = conv.reply_channel === "app" ? null : inboxWindowBadge(conv);
  const channelMarker = channelMarkerLabel(conv.channels);

  // Preview the last message in EITHER direction (first line only). Falls
  // back to last_customer_text so a pre-migration front-end still works.
  const lastText = conv.last_message_text ?? conv.last_customer_text;
  const lastDirection =
    conv.last_message_direction ??
    // Fallback text (last_customer_text) is always the customer's, so pin
    // it inbound; only infer from timestamps when we actually have the
    // either-direction last_message_text.
    (conv.last_message_text == null
      ? "inbound"
      : conv.last_outbound_at &&
          (!conv.last_inbound_at || conv.last_outbound_at > conv.last_inbound_at)
        ? "outbound"
        : "inbound");
  const isOurs = lastDirection === "outbound";
  const failedAt = conv.latest_failed_message?.sent_at;
  const latestAt = conv.last_message_at ?? conv.last_inbound_at;
  const showFailedPreview = presentation.failed && (!failedAt || !latestAt || Date.parse(failedAt) >= Date.parse(latestAt));
  const preview = showFailedPreview ? "Last message not sent" : previewMessageText(lastText).split("\n")[0];
  const lastAt = isClosed
    ? conv.closed_at
    : conv.last_message_at ?? conv.last_inbound_at;
  const absoluteWhen = lastAt ? new Date(lastAt).toLocaleString("en-GB") : "";

  return (
    <div
      className={`inbox-conversation-row relative flex min-h-16 items-stretch border-b border-slate-100 ${
        isChecked ? "bg-brand-yellow/30" : ""
      }`}
    >
      {onToggleSelect && (
        <label className={`${showCompactCheckbox ? "" : "inbox-row-check-inactive"} flex min-h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center`}>
          <input
            type="checkbox"
            checked={isChecked}
            onChange={() => onToggleSelect(conv.id)}
            aria-label={`Select conversation with ${displayName(conv)}`}
            className="h-4 w-4 cursor-pointer accent-brand-ink"
          />
        </label>
      )}

      <button
        type="button"
        ref={openButtonRef}
        onClick={() => presentation.failed && onShowFailed ? onShowFailed(conv) : onSelect(conv.id)}
        onKeyDown={onOpenKeyDown}
        aria-current={isSelected ? "true" : undefined}
        className={`inbox-row-open relative min-w-0 flex-1 cursor-pointer border-l-[3px] px-3 py-2 text-left font-[inherit] transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-ink ${
          isSelected
            ? "border-l-brand-yellow bg-brand-yellow/45 shadow-[inset_0_0_0_1px_rgba(31,31,31,0.18)]"
            : isClosed
              ? "border-l-transparent bg-sd-cloud-tint opacity-75 hover:bg-slate-100"
              : unread
                ? "border-l-transparent bg-brand-yellow/15 hover:bg-brand-yellow/25"
                : "border-l-transparent bg-white hover:bg-slate-50"
        }`}
      >
        <div className="flex min-w-0 items-start justify-between gap-2">
          <span
            className={`truncate text-body ${
              isSelected || unread
                ? "font-bold text-brand-ink"
                : isClosed
                  ? "font-semibold text-brand-ink/70"
                  : "font-semibold text-brand-ink"
            }`}
          >
            {displayName(conv)}
          </span>
          {lastAt && (
            <span
              className="shrink-0 tabular-nums text-xs font-semibold text-ink-muted"
              data-inbox-timestamp
              title={absoluteWhen}
              aria-label={absoluteWhen}
            >
              {formatWhen(lastAt)}
            </span>
          )}
        </div>

        {waitingLabel && <p className={`inbox-row-extra mt-1 text-xs font-semibold ${waitingLabel === "Waiting time unavailable" ? "text-ink-muted" : "text-feedback-warning-ink"}`}>{waitingLabel}</p>}

        <div className="inbox-row-preview mt-1 flex min-w-0 flex-col items-start gap-1">
          {preview ? (
            <span
              className={`inbox-row-excerpt block w-full min-w-0 truncate text-xs ${
                isOurs ? "text-left" : "text-right"
              } ${unread ? "text-slate-700" : "text-slate-600"}`}
            >
              {preview}
            </span>
          ) : (
            <span className="min-w-0 flex-1" />
          )}

          <div className="flex max-w-full flex-wrap items-center gap-1">
            {channelMarker && (
              <span
                className="inbox-row-extra inline-flex h-5 items-center whitespace-nowrap rounded-full border border-brand-ink/20 bg-brand-yellow/40 px-1.5 text-xs font-semibold text-brand-ink"
                title={channelMarker === "App"
                  ? "This conversation is in the app"
                  : "This customer has messages on WhatsApp and in the app"}
              >
                {channelMarker}
              </span>
            )}
            {presentation.failed && (
              <span className={`inline-flex min-h-5 items-center rounded-full border px-1.5 text-xs font-semibold ${STATUS_TONES.danger}`}>
                Not sent
              </span>
            )}
            {rowStatus && (
              <span
                className={`inbox-row-workflow inline-flex h-5 items-center whitespace-nowrap rounded-full border px-1.5 text-xs font-semibold ${
                  STATUS_TONES[rowStatus.tone] ?? STATUS_TONES.neutral
                }`}
                title={rowStatus.title}
                aria-label={rowStatus.ariaLabel}
              >
                {rowStatus.label}
              </span>
            )}
            {presentation.unread && (
              <span
                className={`inbox-row-unread inline-flex h-5 items-center whitespace-nowrap rounded-full border px-1.5 text-xs font-semibold ${STATUS_TONES.info}`}
                aria-label={presentation.unread.ariaLabel}
              >
                <span className="inbox-row-unread-label">{presentation.unread.label}</span>
              </span>
            )}
            {presentation.booking && (
              <span
                className={`inbox-row-extra inline-flex h-5 items-center whitespace-nowrap rounded-full border px-1.5 text-xs font-semibold ${STATUS_TONES.success}`}
                title={presentation.booking.title}
                aria-label={presentation.booking.ariaLabel}
              >
                {presentation.booking.label}
              </span>
            )}
            {stopped && (
              <span
                className={`inline-flex min-h-5 items-center rounded-full border px-1.5 text-xs font-semibold ${STATUS_TONES.neutral}`}
                title="No WhatsApp messages can be sent until the customer opts back in."
              >
                Stopped
              </span>
            )}
            {windowBadge && (
              <span
                className={`inbox-row-extra inline-flex h-5 items-center whitespace-nowrap rounded-full border px-1.5 text-xs font-semibold ${
                  windowBadge.kind === "closing_soon"
                    ? "border-brand-mustard-tint bg-feedback-warning-tint text-feedback-warning-ink"
                    : "border-slate-200 bg-slate-100 text-slate-700"
                }`}
                title={windowBadge.title}
                aria-label={windowBadge.title}
              >
                {windowBadge.label}
              </span>
            )}
          </div>
        </div>
      </button>
    </div>
  );
}
