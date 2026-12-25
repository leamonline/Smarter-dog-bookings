// ============================================================
// src/components/views/inbox/thread/ComposePanel.jsx
//
// Compose box for free-form staff replies. Always visible when a
// conversation is selected. Inside the Meta 24h window, this is a
// plain textarea. Outside the window, this defers to TemplatePicker
// so staff can reopen a WhatsApp conversation with an approved template.
// A number or customer switched off for WhatsApp gets no template picker.
// SMS has no 24-hour window, so an SMS thread is always a free-text box.
//
// Enter = send, Shift+Enter = newline. Matches WhatsApp.
// ============================================================

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { freeRepliesFor, isWindowOpen, windowCountdown } from "../helpers.js";
import { Clock3 } from "lucide-react";
import { Button } from "../../../ui/Button.jsx";
import { Select } from "../../../ui/Select.jsx";
import { Textarea } from "../../../ui/Textarea.jsx";
import { TemplatePicker } from "./TemplatePicker.jsx";
import { isThreadWhatsappStopped } from "./NumberStoppedBanner.jsx";
import { GenerateReplyButton } from "./GenerateReplyButton.jsx";

export function ComposePanel({
  conversation,
  value = "",
  onChange = () => {},
  onSend,
  onSendTemplate,
  dogNames,
  inFlight,
  hasPendingDraft,
  hasInbound,
  onGenerateReply,
  // When true, the "24-hour reply window closed" notice is shown elsewhere
  // (the inbox hoists it above the thread), so the picker drops its own
  // copy to avoid a duplicate banner. Defaults to false so standalone use
  // still explains itself.
  hideTemplateBanner = false,
  // A changing value focuses the reply box — used when staff arrive from a
  // "Message owner" deep-link so they can start typing straight away. Only
  // meaningful inside the open window (there's no textarea to focus when the
  // template picker is shown).
  autoFocusSignal = null,
  textareaRef: externalTextareaRef,
  // An in-app reply has no Meta 24-hour window. The box stays a free-text
  // reply, and replyNote says where it will go.
  forceFreeText = false,
  forceTemplate = false,
  onDismissTemplate,
  templatePanelRef,
  replyNote = null,
  allowGenerate = true,
  channelLabel,
  onChooseChannel,
  smsChoiceAvailable = true,
}) {
  const [error, setError] = useState(null);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const internalTextareaRef = useRef(null);
  const currentDraft = useRef({ value, channelLabel, conversationId: conversation?.id });
  const sendLock = useRef(false);
  useLayoutEffect(() => {
    currentDraft.current = { value, channelLabel, conversationId: conversation?.id };
  }, [value, channelLabel, conversation?.id]);
  const lastInboundAt = conversation?.last_inbound_at;
  const replyFieldId = `inbox-reply-${useId().replace(/:/g, "")}`;

  const setTextareaRef = useCallback((node) => {
    internalTextareaRef.current = node;
    if (typeof externalTextareaRef === "function") externalTextareaRef(node);
    else if (externalTextareaRef) externalTextareaRef.current = node;
  }, [externalTextareaRef]);

  const resizeTextarea = useCallback((textarea) => {
    if (!textarea) return;
    const style = window.getComputedStyle(textarea);
    const pixels = (value) => Number.parseFloat(value) || 0;
    const lineHeight = pixels(style.lineHeight) || 20;
    const padding = pixels(style.paddingTop) + pixels(style.paddingBottom);
    const border = pixels(style.borderTopWidth) + pixels(style.borderBottomWidth);
    const fiveLineHeight = lineHeight * 5 + padding + border;
    textarea.style.height = "auto";
    // scrollHeight includes padding but excludes borders; CSS uses border-box.
    const contentHeight = Math.max(lineHeight + padding, textarea.scrollHeight) + border;
    textarea.style.height = `${Math.min(contentHeight, fiveLineHeight)}px`;
    // CSS can cap the textarea further when the keyboard leaves little room.
    textarea.style.overflowY = "auto";
  }, []);

  useEffect(() => {
    setError(null);
  }, [conversation?.id]);

  useEffect(() => {
    resizeTextarea(internalTextareaRef.current);
  }, [resizeTextarea, value]);

  useEffect(() => {
    setNowMs(Date.now());
    if (!lastInboundAt) return undefined;
    const interval = window.setInterval(() => setNowMs(Date.now()), 60_000);
    return () => window.clearInterval(interval);
  }, [lastInboundAt]);

  // Focus the reply box when arriving from a "Message owner" deep-link. A
  // rAF lets the textarea mount first; if the window is closed the ref is
  // null (TemplatePicker is shown instead), so this safely no-ops.
  useEffect(() => {
    if (!autoFocusSignal) return;
    const raf = requestAnimationFrame(() => {
      const el = internalTextareaRef.current;
      if (el) {
        el.focus();
        el.setSelectionRange(el.value.length, el.value.length);
      }
    });
    return () => cancelAnimationFrame(raf);
  }, [autoFocusSignal]);

  // SMS is not a Meta conversation. A missing or recent last_inbound_at must
  // not swap the box for a WhatsApp template, and must not show the 24-hour
  // countdown.
  const smsThread = conversation?.channel === "sms";
  const freeText = forceFreeText || smsThread;
  const windowOpen = freeText || isWindowOpen(lastInboundAt, nowMs);
  const countdown = !freeText && windowOpen ? windowCountdown(lastInboundAt, nowMs) : null;
  const freeReplies = !freeText && windowOpen ? freeRepliesFor(lastInboundAt, nowMs) : null;

  async function handleSend() {
    const trimmed = value.trim();
    if (!trimmed || inFlight || sendLock.current) return;
    sendLock.current = true;
    setError(null);
    try {
      const res = await onSend({ text: trimmed });
      if (!res?.ok && currentDraft.current.conversationId === conversation?.id) {
        setError(res?.reason ?? "Send failed");
      }
    } finally {
      sendLock.current = false;
    }
  }

  function handleKeyDown(e) {
    // Enter = send, Shift+Enter = newline. Matches WhatsApp.
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      handleSend();
    }
  }

  // Generation is an editable suggestion, never a send. If staff type or
  // switch threads while waiting, leave their work untouched.
  async function handleGenerate() {
    if (value.trim()) return;
    const started = currentDraft.current;
    const res = await onGenerateReply?.();
    if (res?.ok && res.replyText && currentDraft.current === started) {
      onChange(res.replyText);
      requestAnimationFrame(() => {
        const el = internalTextareaRef.current;
        if (el) {
          el.focus();
          el.setSelectionRange(el.value.length, el.value.length);
        }
      });
    }
    return res;
  }

  const channelControl = onChooseChannel ? (
    <label className="inline-flex items-center gap-1 text-caption font-semibold text-ink-muted">
      Reply via
      <Select
        size="sm"
        className="min-h-11 rounded-tile border border-brand-paper-line bg-white px-1.5 text-base text-brand-ink md:text-sm"
        value={channelLabel === "SMS" ? "sms" : "whatsapp"}
        onChange={(event) => onChooseChannel(event.target.value)}
        disabled={inFlight}
      >
        <option value="whatsapp">WhatsApp</option>
        <option value="sms" disabled={!smsChoiceAvailable}>SMS{!smsChoiceAvailable ? " (unavailable)" : ""}</option>
      </Select>
    </label>
  ) : channelLabel ? <span className="text-label text-ink-muted"><span className="channel-prefix">Reply on </span>{channelLabel}</span> : null;

  if (!windowOpen || forceTemplate) {
    // Bound the template picker so its banner + fields + preview can't push
    // the thread off-screen on short viewports — it scrolls internally
    // instead of overflowing the detail pane.
    return (
      <div ref={templatePanelRef} className="compose-fields min-h-0 p-3 bg-white border-t border-slate-200 max-h-[60%] overflow-y-auto">
        {(channelControl || replyNote) && (
          <div className="mb-1 flex flex-wrap items-center justify-between gap-x-2 text-caption font-semibold text-ink-muted">
            {channelControl}
            {replyNote && <span>{replyNote}</span>}
          </div>
        )}
        {forceTemplate && windowOpen && (
          <Button variant="quiet" size="sm" onClick={onDismissTemplate}>Back to reply</Button>
        )}
        {isThreadWhatsappStopped(conversation) ? (
          // whatsapp-send refuses these. The banner above says how to switch back on.
          <p className="m-0 text-sm text-ink-muted">You can’t send templates here while WhatsApp is switched off.</p>
        ) : (
          <TemplatePicker
            conversation={conversation}
            dogNames={dogNames ?? []}
            onSend={onSendTemplate}
            hideBanner={hideTemplateBanner}
          />
        )}
      </div>
    );
  }

  return (
    <div className="compose-fields compose-reply shrink-0 px-2 py-2 md:px-4 md:py-3 bg-white border-t border-slate-200">
      {(channelControl || replyNote || freeReplies) && (
        <div className="compose-channel mb-1.5 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-caption font-semibold text-ink-muted">
          {channelControl}
          {replyNote && <span>{replyNote}</span>}
          {freeReplies && (
            <span
              className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2 py-0.5 text-caption font-semibold text-brand-ink"
              aria-label={`WhatsApp reply window: ${countdown}`}
            >
              <Clock3 size={13} aria-hidden="true" />
              {freeReplies}
            </span>
          )}
        </div>
      )}
      {error && (
        <div role="alert" className="text-xs text-red-700 bg-red-50 border border-red-200 rounded p-2 mb-2">
          {error}
        </div>
      )}
      {/* Safari offers "AutoFill Contact" above the keyboard when a field's
          id, name or label looks like contact details; autoComplete="off"
          and a neutral name keep that bar away. */}
      <Textarea
          ref={setTextareaRef}
          id={replyFieldId}
          name="inbox-reply-body"
          autoComplete="off"
          autoCorrect="on"
          spellCheck
          enterKeyHint="send"
          value={value}
          onChange={(event) => {
            currentDraft.current = { value: event.target.value, channelLabel, conversationId: conversation?.id };
            onChange(event.target.value);
            resizeTextarea(event.target);
          }}
          onKeyDown={handleKeyDown}
          aria-label="Write a reply"
          placeholder="Write a reply…"
          disabled={inFlight}
          rows={1}
          maxLength={2000}
          size="sm"
          className="box-border max-h-[clamp(24px,calc(var(--fill-visible-height,600px)*0.25),138px)] min-h-11 w-full min-w-0 rounded-tile !resize-none"
        />
      <div className="compose-actions mt-2 flex min-h-11 items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          {allowGenerate !== false && (
            <GenerateReplyButton
              hasPendingDraft={hasPendingDraft}
              hasInbound={hasInbound}
              inFlight={inFlight}
              hasManualDraft={Boolean(value.trim())}
              onGenerate={handleGenerate}
            />
          )}
          <p className="compose-enter-hint hidden text-caption text-ink-muted md:block">
            Enter to send · Shift+Enter for new line
          </p>
        </div>
        <Button
          variant="primary"
          size="sm"
          type="button"
          // Keep the touch composer in position until Send receives its click.
          onPointerDown={event => {
            if (event.pointerType === "touch" && internalTextareaRef.current === document.activeElement) {
              event.preventDefault();
            }
          }}
          onClick={handleSend}
          disabled={inFlight || !value.trim()}
          className="min-h-11 shrink-0 px-5 shadow-none"
        >
          Send
        </Button>
      </div>
    </div>
  );
}
