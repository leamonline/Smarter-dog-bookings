// ============================================================
// src/components/views/inbox/conversation-list/ConversationListItem.jsx
//
// Compact conversation row. Competing operational signals collapse into one
// winning status; the WhatsApp reply-window constraint stays separate because
// it describes how staff may reply rather than what state the conversation is in.
//
// The time is always the last message, in or out — never when the chat was
// closed (inboxListGrouping.ts). Open and Done rows look the same: the list
// they sit in already says which they are. A stopped number is shown in the
// thread's banner, not as a row chip (owner, 9 Dec 2026).
// ============================================================

import {
  displayName,
  inboxWindowBadge,
} from "../helpers.js";
import { conversationActivityAt, dayGroupFor, previewPrefix, rowTimeLabel } from "../workspace/inboxListGrouping";
import { getConversationPresentation } from "../workspace/inboxWorkspaceModel.js";
import { previewMessageText } from "../thread/messageContent";
import { channelMarkerLabel, isAppThreadId } from "../../../../supabase/appInbox";
import { MenuItem } from "../../../ui/MenuItem.jsx";
import { InboxMenu } from "../workspace/InboxMenu.jsx";
import { Check, EllipsisVertical } from "lucide-react";
import { useLongPress } from "./useLongPress";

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
  timeLabel,
  isSelected,
  onSelect,
  openButtonRef,
  onOpenKeyDown,
  onShowFailed,
  // Select several: long-press starts it, then a tap adds or removes a chat.
  selecting = false,
  checked = false,
  onToggle,
  onLongPress,
  onRowAction,
  selectionClosed,
  busy,
}) {
  const eligible = !isAppThreadId(conv.id);
  const closed = Boolean(conv.closed_at);
  const { handlers: pressHandlers, consumeLongPress } = useLongPress(
    onLongPress ? () => onLongPress(conv.id) : null,
    { enabled: eligible && !selecting && Boolean(onLongPress) },
  );
  const unread = conv.unread_count > 0;
  const presentation = getConversationPresentation(conv);
  // "Closed" is the Done list itself, so the row does not repeat it.
  const rowStatus = presentation.workflow?.key === "closed" ? null : presentation.workflow;
  const windowBadge = conv.reply_channel === "app" ? null : inboxWindowBadge(conv);
  const channelMarker = channelMarkerLabel(conv.channels);

  // Preview the last message in EITHER direction (first line only). Falls
  // back to last_customer_text so a pre-migration front-end still works.
  const lastText = conv.last_message_text ?? conv.last_customer_text;
  const failedAt = conv.latest_failed_message?.sent_at;
  const lastAt = conversationActivityAt(conv);
  const showFailedPreview = presentation.failed && (!failedAt || !lastAt || Date.parse(failedAt) >= Date.parse(lastAt));
  const firstLine = previewMessageText(lastText).split("\n")[0];
  const preview = showFailedPreview ? "Last message not sent" : firstLine;
  const prefix = showFailedPreview || !firstLine ? "" : previewPrefix(conv);
  const shownTime = timeLabel ?? (lastAt ? rowTimeLabel(lastAt, dayGroupFor(lastAt).kind) : "");
  const absoluteWhen = lastAt
    ? new Date(lastAt).toLocaleString("en-GB", { timeZone: "Europe/London", dateStyle: "medium", timeStyle: "short" })
    : "";

  return (
    <div className="inbox-conversation-row relative flex min-h-16 items-stretch px-2 py-0.5">
      <button
        type="button"
        ref={openButtonRef}
        {...pressHandlers}
        onClick={() => {
          if (consumeLongPress()) return;
          if (selecting) onToggle?.(conv.id);
          else if (presentation.failed && onShowFailed) onShowFailed(conv);
          else onSelect(conv.id);
        }}
        onKeyDown={onOpenKeyDown}
        disabled={selecting && (!eligible || (selectionClosed != null && closed !== selectionClosed))}
        aria-current={!selecting && isSelected ? "true" : undefined}
        aria-pressed={selecting ? checked : undefined}
        className={`inbox-row-open relative flex min-w-0 flex-1 cursor-pointer select-none items-start gap-3 rounded-tile px-3 py-2 text-left font-[inherit] transition-colors [-webkit-touch-callout:none] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-ink ${
          (selecting ? checked : isSelected)
            ? "bg-sd-sky-tint shadow-[inset_0_0_0_1.5px_var(--color-brand-cyan)]"
            : "bg-white hover:bg-slate-50"
        }`}
      >
        {selecting && (
          <span
            aria-hidden="true"
            data-selection-circle={checked ? "checked" : "empty"}
            className={`mt-2 inline-flex size-[22px] shrink-0 items-center justify-center rounded-full border-2 ${
              checked ? "border-brand-cyan bg-brand-cyan text-white" : "border-slate-500 bg-white"
            }`}
          >
            {checked && <Check size={14} strokeWidth={3} />}
          </span>
        )}
        <div className="min-w-0 flex-1">
        <div className="flex min-w-0 items-start justify-between gap-2">
          <span className="flex min-w-0 items-center gap-1.5">
            {unread && <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-brand-ink" />}
            <span className={`truncate text-body ${unread ? "font-bold text-brand-ink" : "font-semibold text-brand-ink"}`}>
              {displayName(conv)}
            </span>
          </span>
          {shownTime && (
            <span
              className={`shrink-0 tabular-nums text-xs ${unread ? "font-bold text-brand-ink" : "font-semibold text-ink-muted"}`}
              data-inbox-timestamp
              title={absoluteWhen}
              aria-label={absoluteWhen}
            >
              {shownTime}
            </span>
          )}
        </div>

        <div className="inbox-row-preview mt-1 flex min-w-0 flex-col items-start gap-1">
          {preview ? (
            <span className={`block w-full min-w-0 truncate text-left text-xs ${unread ? "font-semibold text-brand-ink" : "text-ink-muted"}`}>
              {prefix && <span className="font-bold text-brand-ink">{prefix}</span>}
              {preview}
            </span>
          ) : (
            <span className="min-w-0 flex-1" />
          )}

          <div className="flex max-w-full flex-wrap items-center gap-x-1.5 gap-y-1 empty:hidden">
            {/* Beside the status, not on its own line, so phones have room for it. */}
            {waitingLabel && (
              <span
                className={`whitespace-nowrap text-xs font-semibold ${waitingLabel === "Waiting time unavailable" ? "text-ink-muted" : "text-feedback-warning-ink"}`}
                title={waitingLabel}
              >
                {waitingLabel.replace(/ working time$/, "")}
                {waitingLabel.endsWith(" working time") && <span className="sr-only"> working time</span>}
              </span>
            )}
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
            {presentation.booking && (
              <span
                className={`inbox-row-extra inline-flex h-5 items-center whitespace-nowrap rounded-full border px-1.5 text-xs font-semibold ${STATUS_TONES.success}`}
                title={presentation.booking.title}
                aria-label={presentation.booking.ariaLabel}
              >
                {presentation.booking.label}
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
        {presentation.unread && <span className="sr-only">{presentation.unread.ariaLabel}</span>}
        </div>
      </button>
      {!selecting && eligible && onRowAction && (
        <InboxMenu label="Chat actions" description={displayName(conv)} icon={<EllipsisVertical size={18} aria-hidden="true" />}>
          <MenuItem disabled={busy} onClick={() => onRowAction(conv.id, closed)}>
            {closed ? "Reopen" : "Mark as done"}
          </MenuItem>
          {onLongPress && <MenuItem onClick={() => onLongPress(conv.id)}>Select chat</MenuItem>}
          {presentation.failed && onShowFailed && (
            <MenuItem onClick={() => onShowFailed(conv)}>Show failed message</MenuItem>
          )}
        </InboxMenu>
      )}
    </div>
  );
}
