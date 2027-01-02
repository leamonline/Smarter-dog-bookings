import { useStaffDogCare } from "../../../../supabase/hooks/useStaffDogCare";
import { CareReview } from "../thread/CareReview.jsx";
import { suggestCare } from "../thread/careSuggestion";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { ArrowDown, ChevronDown, ChevronLeft, Ellipsis } from "lucide-react";
import { groupThreadReactions } from "../thread/groupThreadReactions";
import { scheduleSettled } from "../../../../hooks/viewportSettle";
import { londonDateStr } from "../../../../engine/londonTime";
import { AppointmentSummary, AppointmentSummaryLine } from "../appointment/AppointmentSummary.jsx";
import { nextAppointment } from "../appointment/appointmentDate";
import { Button } from "../../../ui/Button.jsx";
import { IconButton } from "../../../ui/IconButton.jsx";
import { MenuItem } from "../../../ui/MenuItem.jsx";
import { StatusPill } from "../../../ui/StatusPill.jsx";
import { ThreadSkeleton } from "../../../ui/Skeleton.jsx";
import { displayName } from "../helpers.js";
import { threadDayLabel } from "./inboxListGrouping";
import { InitialsAvatar } from "../InitialsAvatar.jsx";
import { MarkCompleteButton } from "../MarkCompleteButton.jsx";
import { BookingActionPanel } from "../thread/BookingActionPanel.jsx";
import { BookingCreatedCard } from "../thread/BookingCreatedCard.jsx";
import { ComposePanel } from "../thread/ComposePanel.jsx";
import { DraftPanel } from "../thread/DraftPanel.jsx";
import { FlowBookingCard } from "../thread/FlowBookingCard.jsx";
import { StaffReplyHoldCard } from "../thread/StaffReplyHoldCard.jsx";
import { StaffBookedNote } from "../thread/StaffBookedNote.jsx";
import { staffBookingNotes } from "../thread/staffBookingNotes";
import { flowSummariesForThread } from "../../../../engine/flowSessionSummary";
import { MessageBubble } from "../thread/MessageBubble.jsx";
import { NumberStoppedBanner, isThreadWhatsappStopped } from "../thread/NumberStoppedBanner.jsx";
import { WindowClosedBanner } from "../thread/WindowClosedBanner.jsx";
import { useWhatsAppFlowSessions } from "../../../../supabase/hooks/useWhatsAppFlowSessions";

const BOTTOM_ANCHOR_PX = 80;

function ReviewWarning({ draft }) {
  return (
    <>
      {draft?.risk_level === "high" && <span className="text-red-800">High risk · </span>}
      {draft?.handoff_required && <span className="text-red-800">Human review · </span>}
    </>
  );
}

export function ThreadPane({
  selectedId,
  hasConversations,
  // "loading" | "error" | "ready": only a finished, empty list may say so.
  listState = "ready",
  conversation,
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
  careDogs = [],
  upcomingBookings = [],
  onOpenUpcomingBooking,
  onRescheduleBooking,
  todayStr = londonDateStr(),
  dogSizeById = {},
  onNewBooking,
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
  alternateSms = false,
  onChooseReplyChannel,
  smsChoiceAvailable,
  replyNote = null,
  // Replies whose outcome is unclear, from useStaffReplyHolds (#1694).
  replyHolds = null,
  isOwner = false,
  onHoldAction,
}) {
  const threadScrollRef = useRef(null);
  const composeRef = useRef(null);
  const [templateRequest, setTemplateRequest] = useState(null);
  const templatesRequested = templateRequest?.id === selectedId;
  useEffect(() => {
    if (!templatesRequested) return;
    composeRef.current?.querySelector('select[aria-label="Template"]')?.focus();
  }, [templateRequest, templatesRequested]);
  // Booking-form sessions for this number, re-read as the thread grows (the
  // form's completion reply arrives as a message just after the booking).
  const flowSessions = useWhatsAppFlowSessions(
    selectedId ? conversation?.phone_e164 : null,
    `${selectedId}:${messages.length}`,
  );
  const actionsButtonRef = useRef(null);
  const actionsMenuId = useId();
  const [actionsOpen, setActionsOpen] = useState(false);
  useEffect(() => { setActionsOpen(false); }, [selectedId]);
  const [showJump, setShowJump] = useState(false);
  const [expandedReviewId, setExpandedReviewId] = useState(null);
  const reviewPanelId = useId();
  const pendingBookingActions = bookingActions.filter((action) => action.state === "pending");
  const reviewCount = pendingBookingActions.length + Number(Boolean(draft));
  const reviewIsOpen = expandedReviewId === selectedId;
  const { visibleMessages, reactionsByTarget } = useMemo(() => groupThreadReactions(messages), [messages]);
  const care = useStaffDogCare(careDogs.map(dog => dog.id));
  const nextVisit = useMemo(() => nextAppointment(upcomingBookings), [upcomingBookings]);
  const channelLabel = replyInApp ? "App" : ({ whatsapp: "WhatsApp", sms: "SMS", app: "App", email: "Email" }[conversation?.channel] ?? "WhatsApp");
  const isNearBottomRef = useRef(true);
  const lastConversationIdRef = useRef(null);

  const lastScrollTopRef = useRef(null);
  // WebKit can deliver the scroll event from our own write after the
  // keyboard has resized the log. Remember the actual (clamped) offset now
  // so that delayed event cannot be mistaken for scrolling into history.
  const pinToLatest = useCallback((element) => {
    element.scrollTop = element.scrollHeight;
    lastScrollTopRef.current = element.scrollTop;
  }, []);

  const handleThreadScroll = useCallback(() => {
    const element = threadScrollRef.current;
    if (!element) return;
    // A scroll event can arrive a frame late, after the log has changed
    // height (the appointment summary loading above it, a keyboard opening)
    // but with the reader's position unchanged. That is a layout change, not
    // the reader scrolling away, so it must not unpin the newest message.
    if (element.scrollTop === lastScrollTopRef.current) return;
    lastScrollTopRef.current = element.scrollTop;
    isNearBottomRef.current =
      element.scrollHeight - element.scrollTop - element.clientHeight <= BOTTOM_ANCHOR_PX;
    setShowJump(!isNearBottomRef.current);
  }, []);

  useEffect(() => {
    if (!selectedId || loadingDetail || detailError) return;
    const element = threadScrollRef.current;
    if (!element) return;
    const isFreshConversation = lastConversationIdRef.current !== selectedId;
    if (isFreshConversation || isNearBottomRef.current) {
      pinToLatest(element);
      isNearBottomRef.current = true;
      setShowJump(false);
    }
    lastConversationIdRef.current = selectedId;
    // A staff booking note arriving (Book from Inbox) grows the log too.
  }, [selectedId, loadingDetail, detailError, messages.length, bookingActions.length, linkedBookings.length, pinToLatest]);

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

  // WebKit may pan the log again after ResizeObserver has run. Preserve
  // the reader's position from before keyboard animation, and relinquish
  // control immediately if they interact with the log or leave the field.
  useEffect(() => {
    const log = threadScrollRef.current;
    const pane = log?.parentElement;
    const viewport = window.visualViewport;
    if (!pane || !viewport || !selectedId) return undefined;

    let cancel;
    const stop = () => {
      cancel?.();
      cancel = undefined;
    };
    const settle = () => {
      if (!pane.querySelector(".compose-reply textarea:focus")) return;
      if (!cancel && !isNearBottomRef.current) return;
      stop();
      cancel = scheduleSettled(() => {
        if (!document.documentElement.hasAttribute("data-keyboard-open")) return;
        pinToLatest(log);
        isNearBottomRef.current = true;
        setShowJump(false);
      });
    };
    pane.addEventListener("focusin", settle);
    pane.addEventListener("focusout", stop);
    viewport.addEventListener("resize", settle);
    const interactions = ["pointerdown", "wheel", "keydown", "touchstart"];
    for (const event of interactions) log.addEventListener(event, stop, { passive: true });
    return () => {
      stop();
      pane.removeEventListener("focusin", settle);
      pane.removeEventListener("focusout", stop);
      viewport.removeEventListener("resize", settle);
      for (const event of interactions) log.removeEventListener(event, stop);
    };
  }, [selectedId, pinToLatest]);

  // Re-pin to the newest message when the log itself changes height — a
  // phone keyboard opening takes half of it — so the message being replied
  // to stays above the composer instead of the log keeping its old scroll
  // offset and showing empty space. Only while the reader was already at
  // the bottom: someone scrolled back through history keeps their place.
  useEffect(() => {
    const element = threadScrollRef.current;
    if (!element || typeof ResizeObserver === "undefined") return undefined;
    const observer = new ResizeObserver(() => {
      if (isNearBottomRef.current) pinToLatest(element);
    });
    observer.observe(element);
    if (element.firstElementChild) observer.observe(element.firstElementChild);
    return () => observer.disconnect();
  }, [selectedId, pinToLatest]);

  if (!selectedId) {
    // The list beside this pane says "Loading messages…" or shows the error
    // with its Try again, so this side stays quiet instead of guessing.
    const listLoading = listState === "loading";
    return (
      <div className="flex h-full min-h-0 min-w-0 flex-1 flex-col" aria-busy={listLoading || undefined}>
        <div className="flex flex-1 items-center justify-center px-6 text-center text-sm text-ink-muted">
          {listLoading
            ? null
            : listState === "error"
            ? "Messages didn’t load."
            : !hasConversations
            ? "Nothing here yet — when a customer messages your WhatsApp number, the thread will open here."
            : "Pick a conversation to see the thread."}
        </div>
      </div>
    );
  }

  const items = [
    ...visibleMessages.map((message) => ({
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

  const latestInbound = visibleMessages.findLast(message => message.direction === "inbound");
  const chronology = [];
  let lastDayKey = null;
  for (const item of items) {
    const dayKey = item.at ? londonDateStr(new Date(item.at)) : "";
    if (dayKey && dayKey !== lastDayKey) {
      lastDayKey = dayKey;
      chronology.push(
        <div key={`day-${dayKey}`} className="my-3 flex justify-center">
          <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-xs font-semibold text-brand-ink">
            {threadDayLabel(item.at)}
          </span>
        </div>,
      );
    }
    chronology.push(
      item.kind === "message" ? (
        <MessageBubble
          key={item.key}
          message={item.data}
          reactions={reactionsByTarget.get(item.data.meta_message_id)}
          conversation={conversation}
          onRetry={item.data?.retry_elsewhere ? undefined : onRetryMessage}
          onOpenTemplates={onSendTemplate && !alternateSms && !replyInApp && (conversation?.channel ?? "whatsapp") === "whatsapp"
            ? () => setTemplateRequest({ id: selectedId })
            : undefined}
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
    const message = item.data;
    if (item.kind === "message" && message.direction === "inbound" && message.id
      && careDogs.length && typeof message.content === "string" && message.content.trim()
      && (!message.conversation_id || message.conversation_id === selectedId)) {
      const suggestions = suggestCare(message.content);
      for (const suggestion of suggestions.length ? suggestions : [null]) {
        chronology.push(
          <CareReview key={selectedId + item.key + (suggestion?.kind ?? "manual")}
            message={message} latest={message === latestInbound} suggestion={suggestion} dogs={careDogs}
            onReview={() => { isNearBottomRef.current = false; }} mixed={suggestions.length > 1}
            bookings={upcomingBookings} care={care} todayStr={todayStr} />,
        );
      }
    }
  }

  return (
    <div className="thread-layout flex h-full min-h-0 min-w-0 flex-1 flex-col">
      <header className="thread-header relative z-10 shrink-0 border-b border-slate-200 bg-white px-1 py-1.5 md:px-4 md:py-2">
        <div className="flex min-w-0 items-center gap-2">
          <IconButton
            label="Back to inbox"
            onClick={onBack}
            className="thread-back md:hidden"
          >
            <ChevronLeft size={20} aria-hidden="true" />
          </IconButton>
          {reviewCount > 0 && (
            <button type="button" aria-controls={reviewPanelId} aria-expanded={reviewIsOpen}
              // Preserve focus until click so the keyboard cannot remove the target mid-tap.
              onPointerDown={(event) => event.preventDefault()}
              className="typing-review hidden order-1 min-h-11 rounded-tile px-2 text-xs font-bold bg-brand-paper"
              onClick={() => {
                setExpandedReviewId(selectedId);
                textareaRef?.current?.blur();
              }}>
              <ReviewWarning draft={draft} />
              {draft ? "Review AI draft" : "Review actions"}
            </button>
          )}
          <InitialsAvatar
            name={displayName(conversation)}
            seed={conversation?.human_id || conversation?.phone_e164 || selectedId}
            size={36}
          />
          <div className="min-w-0 flex-1">
            <h2 className="truncate font-display text-base font-bold leading-tight text-brand-ink" title={displayName(conversation)}>
              {displayName(conversation)}
            </h2>
            <p className="mt-0.5 flex items-center gap-1.5 text-caption font-semibold text-ink-muted">
              {channelLabel}
              <StatusPill state={conversation?.closed_at ? "closed" : conversation?.state} size="xs" />
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            type="button"
            onClick={(event) => { if (contextTriggerRef) contextTriggerRef.current = event.currentTarget; onOpenCustomer?.(); }}
            className="thread-toolbar-context shrink-0"
          >
            Customer details
          </Button>
          <div
            className="relative shrink-0"
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) setActionsOpen(false);
            }}
            onKeyDown={(event) => {
              if (event.key !== "Escape" || !actionsOpen) return;
              event.stopPropagation();
              setActionsOpen(false);
              actionsButtonRef.current?.focus();
            }}
          >
            <IconButton
              ref={actionsButtonRef}
              label={bookingSuggested ? "More actions (appointment suggested)" : "More actions"}
              variant="ghost"
              className="relative"
              aria-haspopup="menu"
              aria-expanded={actionsOpen}
              aria-controls={actionsMenuId}
              onClick={(event) => {
                // Safari and iPad do not focus a button on click or tap, so
                // the wrapper's Escape and blur handlers would never fire
                // (#1453). Focus it so the menu closes the same everywhere.
                event.currentTarget.focus();
                setActionsOpen((open) => !open);
              }}
            >
              <Ellipsis size={18} aria-hidden="true" />
              {bookingSuggested && <span aria-hidden="true" className="absolute right-1 top-1 size-2 rounded-full bg-brand-coral" />}
            </IconButton>
            {/* Kept in the DOM while closed so the E shortcut (Mark as done /
                Reopen) still reaches its row. */}
            <div
              id={actionsMenuId}
              role="menu"
              aria-label="More actions"
              hidden={!actionsOpen}
              // Keep focus inside the menu wrapper until click. Safari otherwise
              // blurs the trigger with no relatedTarget and hides the pressed row.
              onMouseDown={(event) => {
                if (event.button === 0) event.preventDefault();
              }}
              className="absolute right-0 top-full z-20 mt-1 grid min-w-52 rounded-tile border border-slate-200 bg-white py-1 shadow-elevated"
            >
              <MarkCompleteButton
                asMenuItem
                conversation={conversation}
                onResolve={onResolve}
                onReopen={onReopen}
                disabled={actionInFlight}
                onAfterAction={() => setActionsOpen(false)}
              />
              {[
                ["Customer details", onOpenCustomer],
                [bookingSuggested ? "Appointments (suggested)" : "Appointments", onOpenBooking],
                ["New booking", onNewBooking],
              ].filter(([, action]) => typeof action === "function").map(([label, action]) => (
                <MenuItem
                  key={label}
                  onClick={() => {
                    if (contextTriggerRef) contextTriggerRef.current = actionsButtonRef.current;
                    setActionsOpen(false);
                    action();
                  }}
                >
                  {label}
                </MenuItem>
              ))}
            </div>
          </div>
        </div>
      </header>

      {nextVisit.length > 0 && (
        <div className="thread-appointment-strip shrink-0 border-b border-brand-paper-line bg-white px-2 py-2 md:px-4">
          <AppointmentSummary
            className="thread-optional-compact thread-appointment-card"
            visit={nextVisit}
            todayStr={todayStr}
            dogSizeById={dogSizeById}
            onView={onOpenUpcomingBooking}
            onReschedule={onRescheduleBooking}
          />
          <AppointmentSummaryLine onView={onOpenUpcomingBooking} className="thread-keyboard-line thread-appointment-line" visit={nextVisit} todayStr={todayStr} />
        </div>
      )}

      <NumberStoppedBanner
        key={conversation?.id ?? "none"}
        conversation={conversation}
        onReenabled={onWhatsappReenabled}
        onOpenHuman={onOpenHuman}
      />
      {/* A refused number needs permission, not a template: no 24-hour banner.
          SMS has no Meta window either, so the banner would point staff at a
          WhatsApp template they must not send. */}
      {!replyInApp && !alternateSms && conversation?.channel !== "sms" && !isThreadWhatsappStopped(conversation) && <WindowClosedBanner conversation={conversation} />}

      <div
        ref={threadScrollRef}
        onScroll={handleThreadScroll}
        role="log"
        tabIndex={0}
        aria-label="Conversation messages"
        aria-live="polite"
        className="min-h-0 min-w-0 grow shrink basis-20 overflow-y-auto bg-sd-cloud-tint overscroll-contain focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-ink"
      >
        <div className="mx-auto w-full max-w-4xl px-2 py-2 md:px-4">
          {loadingDetail ? (
            <ThreadSkeleton bubbles={5} />
          ) : detailError ? (
            <div className="py-8 text-center text-body text-slate-600">
              Couldn&apos;t load the thread.
              <Button variant="link" onClick={onRetryLoad} className="ml-2 font-semibold">
                Retry
              </Button>
            </div>
          ) : messages.length === 0 ? (
            <div className="py-8 text-center text-body text-slate-500">No messages yet.</div>
          ) : chronology}
        </div>
      </div>

      {showJump && (
        <Button variant="quiet" size="sm" type="button" className="thread-optional-compact thread-jump flex min-h-11 shrink-0 items-center gap-1 self-center rounded-full px-3 text-caption font-semibold text-brand-ink hover:bg-brand-paper"
          onClick={() => {
            const log = threadScrollRef.current;
            if (log) pinToLatest(log);
            isNearBottomRef.current = true;
            setShowJump(false);
          }}
        >
          <ArrowDown size={14} aria-hidden="true" /> Latest messages
        </Button>
      )}

      {(replyHolds?.holds.length > 0 || replyHolds?.loadFailed) && (
        // Not in the group that hides while typing: this is why a reply may be refused.
        <div className="thread-holds max-h-[45%] min-h-0 shrink overflow-y-auto overscroll-contain">
          {replyHolds.holds.map((hold) => (
            <StaffReplyHoldCard
              key={hold.attemptId}
              hold={hold}
              messages={messages}
              isOwner={isOwner}
              busy={replyHolds.busy}
              onAction={onHoldAction}
            />
          ))}
          {replyHolds.loadFailed && (
            <p role="status" className="border-t border-slate-200 bg-white px-4 py-2 text-sm text-brand-ink">
              We couldn’t check whether an earlier reply is still unclear.
              <Button variant="link" size="sm" onClick={() => void replyHolds.refresh()}>Check again</Button>
            </p>
          )}
        </div>
      )}

      {reviewCount > 0 && (
        <Button variant="quiet" size="sm" type="button" aria-expanded={reviewIsOpen} aria-controls={reviewPanelId}
          className="review-toggle thread-optional-compact min-h-11 shrink-0 justify-start rounded-none border-t border-brand-paper-line bg-brand-mustard-tint! px-2 text-left text-caption font-bold text-brand-ink md:hidden"
          onClick={() => setExpandedReviewId(reviewIsOpen ? null : selectedId)}
        >
          <ReviewWarning draft={draft} />
          <span className="shrink-0">
            {reviewIsOpen ? "Hide" : "Review"} {reviewCount === 1 && draft ? "AI draft" : `${reviewCount} pending items`}
          </span>
          {!reviewIsOpen && draft?.proposed_text ? (
            <span data-draft-preview className="min-w-0 truncate font-normal">{draft.proposed_text}</span>
          ) : null}
          <ChevronDown size={16} aria-hidden="true" className={`ml-auto shrink-0 ${reviewIsOpen ? "rotate-180" : ""}`} />
        </Button>
      )}
      <div data-review-open={reviewIsOpen} id={reviewPanelId} className={`thread-optional-compact ${reviewIsOpen ? "flex" : "hidden md:flex"} max-h-[45%] min-h-0 shrink flex-col overflow-y-auto`}>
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
          actions={pendingBookingActions}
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
        forceTemplate={templatesRequested && !alternateSms && !replyInApp}
        onDismissTemplate={() => setTemplateRequest(null)}
        templatePanelRef={composeRef}
        hideTemplateBanner
        autoFocusSignal={autoFocusSignal}
        textareaRef={textareaRef}
        forceFreeText={replyInApp || alternateSms || conversation?.channel === "sms"}
        replyNote={
          // A mixed app+SMS thread can hand down "This reply goes on
          // WhatsApp." for a reply that is not going in the app. The open
          // row is still SMS, and that is where the text is sent.
          !replyInApp && (alternateSms || conversation?.channel === "sms")
            ? "This reply goes by text message."
            : replyNote
        }
        channelLabel={alternateSms ? "SMS" : channelLabel}
        onChooseChannel={onChooseReplyChannel}
        smsChoiceAvailable={smsChoiceAvailable}
        allowGenerate={!replyInApp && !alternateSms}
      />
    </div>
  );
}
