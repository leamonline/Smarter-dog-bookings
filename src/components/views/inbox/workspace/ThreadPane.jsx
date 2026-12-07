import { useCallback, useEffect, useRef } from "react";
import { formatPhoneForDisplay } from "../../../../utils/phone.js";
import { ThreadSkeleton } from "../../../ui/Skeleton.jsx";
import { displayName, formatDayToken } from "../helpers.js";
import { InitialsAvatar } from "../InitialsAvatar.jsx";
import { MarkCompleteButton } from "../MarkCompleteButton.jsx";
import { BookingActionPanel } from "../thread/BookingActionPanel.jsx";
import { BookingCreatedCard } from "../thread/BookingCreatedCard.jsx";
import { ComposePanel } from "../thread/ComposePanel.jsx";
import { DraftPanel } from "../thread/DraftPanel.jsx";
import { FlowBookingCard } from "../thread/FlowBookingCard.jsx";
import { StaffBookedNote } from "../thread/StaffBookedNote.jsx";
import { staffBookingNotes } from "../thread/staffBookingNotes";
import { flowSummariesForThread } from "../../../../engine/flowSessionSummary";
import { MessageBubble } from "../thread/MessageBubble.jsx";
import { NumberStoppedBanner, isThreadWhatsappStopped } from "../thread/NumberStoppedBanner.jsx";
import { WindowClosedBanner } from "../thread/WindowClosedBanner.jsx";
import { useWhatsAppFlowSessions } from "../../../../supabase/hooks/useWhatsAppFlowSessions";

const BOTTOM_ANCHOR_PX = 80;

export function ThreadPane({
  selectedId,
  hasConversations,
  conversation,
  customerEmail,
  messages,
  draft,
  bookingActions,
  linkedBookings = [],
  attachedActions,
  dogNamesById,
  dogNames,
  loadingDetail,
  detailError,
  actionInFlight,
  draftValue,
  onDraftChange,
  onSend,
  onRetryMessage,
  onSendTemplate,
  onGenerateReply,
  onRetryLoad,
  onBack,
  onResolve,
  onReopen,
  onOpenBooking,
  onOpenCustomer,
  bookingSuggested = false,
  contextTriggerRef,
  onApproveDraft,
  onRejectDraft,
  onApplyBookingAction,
  onRejectBookingAction,
  autoFocusSignal,
  textareaRef,
  focusMessageId,
  onFailedFocusHandled,
  // Optional: without them (the Booking Desk) a stopped thread shows its
  // status with no buttons.
  onWhatsappReenabled,
  onOpenHuman,
  replyInApp = false,
  replyNote = null,
}) {
  const threadScrollRef = useRef(null);
  // Booking-form sessions for this number, re-read as the thread grows (the
  // form's completion reply arrives as a message just after the booking).
  const flowSessions = useWhatsAppFlowSessions(
    selectedId ? conversation?.phone_e164 : null,
    `${selectedId}:${messages.length}`,
  );
  const isNearBottomRef = useRef(true);
  const lastConversationIdRef = useRef(null);

  const handleThreadScroll = useCallback(() => {
    const element = threadScrollRef.current;
    if (!element) return;
    isNearBottomRef.current =
      element.scrollHeight - element.scrollTop - element.clientHeight <= BOTTOM_ANCHOR_PX;
  }, []);

  useEffect(() => {
    if (!selectedId || loadingDetail || detailError) return;
    const element = threadScrollRef.current;
    if (!element) return;
    const isFreshConversation = lastConversationIdRef.current !== selectedId;
    if (isFreshConversation || isNearBottomRef.current) {
      element.scrollTop = element.scrollHeight;
      isNearBottomRef.current = true;
    }
    lastConversationIdRef.current = selectedId;
    // A staff booking note arriving (Book from Inbox) grows the log too.
  }, [selectedId, loadingDetail, detailError, messages.length, bookingActions.length, linkedBookings.length]);

  useEffect(() => {
    // Absent means "leave the thread where it is". An empty string is the
    // explicit request to show the failed message when it has no id. A real
    // id focuses that message. The request is cleared after it lands so a
    // later message does not pull focus back.
    if (typeof focusMessageId !== "string" || loadingDetail) return undefined;
    const root = threadScrollRef.current;
    if (!root) return undefined;
    const target = focusMessageId
      ? root.querySelector(`[data-message-id="${focusMessageId.replace(/"/g, "")}"]`)
      : root.querySelector("[data-delivery-failed='true']");
    if (!(target instanceof HTMLElement)) return undefined;
    target.scrollIntoView({ block: "center" });
    target.focus();
    onFailedFocusHandled?.();
    return undefined;
  }, [focusMessageId, loadingDetail, messages.length, onFailedFocusHandled, selectedId]);

  // Re-pin to the newest message when the log itself changes height — a
  // phone keyboard opening takes half of it — so the message being replied
  // to stays above the composer instead of the log keeping its old scroll
  // offset and showing empty space. Only while the reader was already at
  // the bottom: someone scrolled back through history keeps their place.
  useEffect(() => {
    const element = threadScrollRef.current;
    if (!element || typeof ResizeObserver === "undefined") return undefined;
    const observer = new ResizeObserver(() => {
      if (isNearBottomRef.current) element.scrollTop = element.scrollHeight;
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [selectedId]);

  if (!selectedId) {
    return (
      <div className="flex h-full min-h-0 min-w-0 flex-1 flex-col">
        <div className="flex flex-1 items-center justify-center px-6 text-center text-sm text-slate-500">
          {!hasConversations
            ? "Nothing here yet — when a customer messages your WhatsApp number, the thread will open here."
            : "Pick a conversation to see the thread."}
        </div>
      </div>
    );
  }

  const items = [
    ...messages.map((message) => ({
      kind: "message",
      at: message.sent_at,
      key: `m-${message.id}`,
      data: message,
    })),
    ...bookingActions
      .filter((action) => action.state === "applied" || action.state === "auto_applied")
      .map((action) => ({
        kind: "booking_created",
        at: action.applied_at || action.created_at,
        key: `a-${action.id}`,
        data: action,
      })),
    ...staffBookingNotes(linkedBookings, bookingActions, dogNamesById).map((note) => ({
      kind: "staff_booked",
      at: note.at,
      key: note.key,
      data: note,
    })),
    ...flowSummariesForThread(flowSessions).map((summary) => ({
      kind: "flow_booking",
      at: summary.at,
      key: `f-${summary.key}`,
      data: summary,
    })),
  ].sort((left, right) => String(left.at || "").localeCompare(String(right.at || "")));

  const chronology = [];
  let lastDayKey = null;
  for (const item of items) {
    const dayKey = item.at ? new Date(item.at).toDateString() : "";
    if (dayKey && dayKey !== lastDayKey) {
      lastDayKey = dayKey;
      chronology.push(
        <div key={`day-${dayKey}`} className="my-3 flex justify-center">
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
            {formatDayToken(item.at)}
          </span>
        </div>,
      );
    }
    chronology.push(
      item.kind === "message" ? (
        <MessageBubble
          key={item.key}
          message={item.data}
          onRetry={item.data?.retry_elsewhere ? undefined : onRetryMessage}
        />
      ) : item.kind === "flow_booking" ? (
        <FlowBookingCard key={item.key} summary={item.data} />
      ) : item.kind === "staff_booked" ? (
        <StaffBookedNote key={item.key} note={item.data} />
      ) : (
        <BookingCreatedCard
          key={item.key}
          action={item.data}
          dogNamesById={dogNamesById}
        />
      ),
    );
  }

  return (
    <div className="flex h-full min-h-0 min-w-0 flex-1 flex-col">
      <div className="max-h-[35%] min-h-0 shrink-0 overflow-y-auto flex flex-col gap-1.5 border-b border-slate-100 bg-brand-paper px-2 py-1.5 sm:px-4 sm:py-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <button
              type="button"
              onClick={onBack}
              className="h-11 w-11 shrink-0 rounded-full text-[18px] text-brand-ink transition-colors hover:bg-brand-ink/5 md:hidden"
              aria-label="Back to inbox"
            >
              ←
            </button>
            <InitialsAvatar
              name={displayName(conversation)}
              seed={conversation?.human_id || conversation?.phone_e164 || selectedId}
              size={36}
            />
            <div className="min-w-0">
              <span className="block max-w-[260px] truncate font-display text-sm font-bold leading-tight text-brand-ink">
                {displayName(conversation)}
              </span>
              <div className="truncate text-xs text-slate-600">
                {formatPhoneForDisplay(conversation?.phone_e164)}
                {customerEmail ? ` | ${customerEmail}` : ""}
              </div>
            </div>
          </div>
          <div className="flex w-full flex-wrap items-center gap-1 md:w-auto md:gap-2">
            {conversation?.closed_at && (
              <span
                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500"
                title={`Closed ${new Date(conversation.closed_at).toLocaleString("en-GB")}${
                  conversation.closure_reason && conversation.closure_reason !== "manual"
                    ? ` · auto-reason: ${conversation.closure_reason}`
                    : ""
                }. A new customer message will reopen it automatically.`}
              >
                <span aria-hidden="true">✓</span>
                Closed
              </span>
            )}
            <MarkCompleteButton
              conversation={conversation}
              onResolve={onResolve}
              onReopen={onReopen}
              disabled={actionInFlight}
            />
            <button
              type="button"
              onClick={onOpenBooking}
              aria-label={bookingSuggested ? "Booking (suggested)" : undefined}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2 text-xs font-semibold text-brand-ink transition-colors hover:border-brand-yellow/60 wide:hidden"
            >
              Booking
              {bookingSuggested ? (
                <span aria-hidden="true" className="size-1.5 rounded-full bg-brand-coral" />
              ) : null}
            </button>
            <button
              ref={contextTriggerRef}
              type="button"
              onClick={onOpenCustomer}
              className="inline-flex min-h-11 items-center rounded-full border border-slate-200 bg-white px-2 text-xs font-semibold text-brand-ink transition-colors hover:border-brand-yellow/60 wide:hidden"
            >
              Customer
            </button>
          </div>
        </div>
      </div>

      <NumberStoppedBanner
        key={conversation?.id ?? "none"}
        conversation={conversation}
        onReenabled={onWhatsappReenabled}
        onOpenHuman={onOpenHuman}
      />
      {/* A refused number needs permission, not a template: no 24-hour banner.
          SMS has no Meta window either, so the banner would point staff at a
          WhatsApp template they must not send. */}
      {!replyInApp && conversation?.channel !== "sms" && !isThreadWhatsappStopped(conversation) && <WindowClosedBanner conversation={conversation} />}

      <div
        ref={threadScrollRef}
        onScroll={handleThreadScroll}
        role="log"
        aria-label="Conversation messages"
        aria-live="polite"
        className="min-h-0 min-w-0 grow shrink basis-20 overflow-y-auto bg-brand-paper overscroll-contain"
      >
        <div className="px-4 py-3">
          {loadingDetail ? (
            <ThreadSkeleton bubbles={5} />
          ) : detailError ? (
            <div className="py-8 text-center text-body text-slate-600">
              Couldn&apos;t load the thread.
              <button
                type="button"
                onClick={onRetryLoad}
                className="ml-2 border-none bg-transparent p-0 font-[inherit] font-semibold text-brand-ink underline"
              >
                Retry
              </button>
            </div>
          ) : messages.length === 0 ? (
            <div className="py-8 text-center text-body text-slate-500">No messages yet.</div>
          ) : chronology}
        </div>
      </div>

      <div className="flex max-h-[45%] min-h-0 shrink flex-col overflow-y-auto">
        {draft && (
          <DraftPanel
            draft={draft}
            conversation={conversation}
            attachedActions={attachedActions}
            onApprove={onApproveDraft}
            onReject={onRejectDraft}
            inFlight={actionInFlight}
            sendOnWhatsApp={replyInApp}
          />
        )}
        <BookingActionPanel
          actions={bookingActions.filter((action) => action.state === "pending")}
          onApply={onApplyBookingAction}
          onReject={onRejectBookingAction}
          inFlight={actionInFlight}
        />
      </div>

      <ComposePanel
        conversation={conversation}
        value={draftValue}
        onChange={onDraftChange}
        onSend={onSend}
        onSendTemplate={onSendTemplate}
        dogNames={dogNames}
        inFlight={actionInFlight}
        hasPendingDraft={!!draft}
        hasInbound={messages.some((message) => message.direction === "inbound")}
        onGenerateReply={onGenerateReply}
        hideTemplateBanner
        autoFocusSignal={autoFocusSignal}
        textareaRef={textareaRef}
        forceFreeText={replyInApp || conversation?.channel === "sms"}
        replyNote={
          // A mixed app+SMS thread can hand down "This reply goes on
          // WhatsApp." for a reply that is not going in the app. The open
          // row is still SMS, and that is where the text is sent.
          !replyInApp && conversation?.channel === "sms"
            ? "This reply goes by text message."
            : replyNote
        }
        allowGenerate={!replyInApp}
      />
    </div>
  );
}
