// ============================================================
// src/components/views/inbox/workspace/InboxWorkspaceController.jsx
//
// The staff customer-comms cockpit (WhatsApp today; SMS / others later).
// Two-pane layout on desktop (list + detail), stacked on mobile.
// Uses the useWhatsAppInbox hook for all data/actions.
//
// Feature set:
//   - Conversations list with unread badges, pending-draft indicator
//   - Thread view showing the full message history
//   - Pending AI draft panel with Approve / Edit & Send / Reject
//   - Pending AI booking-action panel with Apply / Reject
//   - Compose box for free-form staff replies — always visible when a
//     conversation is selected, disabled outside the 24h window
//   - "Take over" toggle — switches the conversation to human_takeover
//     so the AI stops drafting for it
//   - Auto-refreshes via realtime subscriptions in the hook
//
//   - Template picker for messages outside the 24h window
//
// This file orchestrates; the pieces do the work (Debt 10):
//   useInboxListState      — the primary views (`?filter=` in the URL),
//                             search and the bulk selection
//   useInboxActionHandlers — the hook actions wrapped with their toasts
//   useOutboundCompose     — the "New message" composer + land-in-thread
//   useInboxDeepLinks      — ?conversation= / ?human= entry points
//   useInboxWorkspaceState — pane / context-rail / per-conversation drafts
//   SelectionSummary       — the thread pane while chats are selected
// ============================================================
import { useEffect, useMemo, useCallback, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { DAILY_DOG_CAP } from "../../../../constants/salon";
import { useWhatsAppInbox } from "../../../../supabase/hooks/useWhatsAppInbox";
import { useInboxDiaryData } from "../../../../supabase/hooks/useInboxDiaryData";
import { useToast } from "../../../../contexts/ToastContext.jsx";
import { ComposeNewModal } from "../compose-new/ComposeNewModal.jsx";
import { CustomerContextPanel } from "../customer-context/CustomerContextPanel.jsx";
import { useCustomerContext } from "../hooks/useCustomerContext.js";
import { useFillViewportHeight } from "../../../../hooks/useFillViewportHeight.js";
import { useVisualViewportFrame } from "../../../../hooks/useVisualViewportFrame.js";
import { BookingActionsPane } from "../../booking-workspace/BookingActionsPane.jsx";
import {
  buildBookingRequest,
  isActiveAppointmentRequest,
  mergedRequestState,
} from "../../booking-workspace/bookingWorkspaceModel.js";
import { selectUpcomingBookings, structuredRequestDates } from "../../booking-workspace/upcomingBookings";
import { BookingCustomerPane } from "./BookingCustomerPane.jsx";
import { panelSubtitle } from "../customer-context/panelText";
import { displayName } from "../helpers.js";
import { SelectionSummary } from "./SelectionSummary.jsx";
import { ConversationPane } from "./ConversationPane.jsx";
import { OpenReplyHolds } from "./OpenReplyHolds.jsx";
import { InboxWorkspaceShell } from "./InboxWorkspaceShell.jsx";
import { ThreadPane } from "./ThreadPane.jsx";
import { buildDiaryDates } from "./inboxWorkspaceModel.js";
import { isRailDocked } from "./dockedRail";
import { useInboxActionHandlers } from "./useInboxActionHandlers";
import { dispatchSmsRetry } from "./smsRetryDispatch";
import { useInboxDeepLinks } from "./useInboxDeepLinks";
import { useInboxListState } from "./useInboxListState";
import { useInboxWorkspaceState } from "./useInboxWorkspaceState.js";
import { useOutboundCompose } from "./useOutboundCompose";
import { isAppInboxEnabled } from "../../../../lib/appInboxFlag";
import { isAppThreadId } from "../../../../supabase/appInbox";
import { useAppInboxOverlay } from "../../../../supabase/hooks/useAppInboxOverlay";
import { useStaffReplyHolds } from "../../../../supabase/hooks/useStaffReplyHolds";
import { replySentMessage } from "../../../../engine/staffReplyHold";

function toLocalDateStr(date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

export function InboxView({
  onOpenHuman,
  onOpenDog,
  onWhatsappReenabled,
  onNewBooking,
  onShowCalendarDate,
  dailyDogCap: dailyDogCapProp,
  isOwner = false,
} = {}) {
  const inbox = useWhatsAppInbox({ includeBookingWorkspaceData: true });
  const {
    conversations: whatsappConversations,
    loadingList,
    listError,
    selectedId,
    selectedConversation: whatsappSelectedConversation,
    messages: whatsappMessages,
    draft,
    bookingActions,
    linkedBookings,
    attachedActions,
    loadingDetail,
    detailError,
    selectConversation,
    sendTemplate,
    sendOutboundTemplate,
    sendOutboundSMS,
    dogNames,
    dogNamesById,
    actionInFlight,
    setActionInFlight,
    refreshList,
  } = inbox;
  // Off unless VITE_APP_INBOX_ENABLED=1. Then the same list also holds in-app
  // threads, and a reply follows the channel the customer last wrote on.
  const appInbox = useAppInboxOverlay({
    enabled: isAppInboxEnabled(),
    conversations: whatsappConversations,
    messages: whatsappMessages,
    selectedId,
  });
  const conversations = appInbox.conversations;
  const messages = appInbox.messages;
  const selectedConversation = appInbox.selectedConversation ?? whatsappSelectedConversation;
  const toast = useToast();
  const navigate = useNavigate();
  const [failedFocus, setFailedFocus] = useState(null);
  const clearFailedFocus = useCallback(() => setFailedFocus(null), []);
  // The authoritative cap lives in salon_config, which the staff shell has
  // already loaded; fall back to the shared constant only while that loads
  // so the diary never over-offers. Never mount useSalonConfig here: each
  // mount starts its own booking-policy poller.
  const dailyDogCap = dailyDogCapProp ?? DAILY_DOG_CAP;
  const initialDateStr = useMemo(() => toLocalDateStr(new Date()), []);
  const rootRef = useRef(null);
  const list = useInboxListState({ conversations, isAppThreadId });
  const { state: workspaceState, actions: workspaceActions, singleThread } = useInboxWorkspaceState({
    rootRef,
    onPanePop: list.restoreFilter,
    initialConversationId: selectedId,
    initialDateStr,
    onSelectConversation: selectConversation,
  });
  const contextTriggerRef = useRef(null);
  // Safari and iPad do not focus a button on click or tap, so the dialog
  // cannot find its opener by itself; remember it here (#1444).
  const composeOpenerRef = useRef(null);
  const composerTextareaRef = useRef(null);
  const selectedWork = workspaceState.workByConversation[selectedId] ?? {
    draft: "",
    dateStr: initialDateStr,
    slots: [],
  };
  // Own read path for the diary, scoped to whatever date it's currently
  // showing — NOT the staff calendar's loaded week (see useInboxDiaryData
  // for why). selectedWork.dateStr is the same value already driving
  // diaryDates and the BookingActionsPane below.
  const diaryData = useInboxDiaryData(selectedWork.dateStr);

  useEffect(() => {
    workspaceActions.syncSelectedConversation(selectedId);
  }, [selectedId, workspaceActions]);

  // Booking intent is derived from the same model the Booking Desk queue uses,
  // so the two surfaces can never disagree about what counts as an active
  // appointment request. It only ever labels the Booking header — nothing here
  // opens, moves or focuses a panel on the customer's behalf.
  const bookingRequest = useMemo(
    () => (selectedConversation && isActiveAppointmentRequest(selectedConversation)
      ? buildBookingRequest(selectedConversation)
      : null),
    [selectedConversation],
  );
  const diaryDates = useMemo(
    () => buildDiaryDates(selectedWork.dateStr),
    [selectedWork.dateStr],
  );
  const requestedDates = useMemo(
    () => structuredRequestDates([
      bookingRequest?.preferredDay,
      mergedRequestState(selectedConversation || {}).preferredDay,
    ]),
    [bookingRequest, selectedConversation],
  );
  const openRecordedBooking = useCallback((booking, reschedule = false) => {
    if (!booking?.id || !booking.date) return;
    const params = new URLSearchParams({
      booking: String(booking.id),
      date: booking.date,
    });
    if (reschedule) params.set("reschedule", "1");
    navigate(`/today?${params.toString()}`);
  }, [navigate]);

  const handlePickDate = useCallback((date) => {
    if (!selectedId) return;
    workspaceActions.setDate(selectedId, toLocalDateStr(date));
  }, [selectedId, workspaceActions]);

  // Same contract for the Booking pane's composed offer: append, focus, and
  // hand back to the normal send path. Nothing is sent from here, so the
  // WhatsApp 24-hour window and template rules stay with the composer.
  const handleInsertOfferText = useCallback((text) => {
    if (!selectedId || !text) return;
    const existing = selectedWork.draft || "";
    const next = existing.trim() ? `${existing.trimEnd()}\n\n${text}` : text;
    workspaceActions.setDraft(selectedId, next);
    requestAnimationFrame(() => composerTextareaRef.current?.focus());
    // Docked, the rail is a column of its own and can stay put. Narrower it is
    // an overlay covering the thread, so it steps aside to show the reply the
    // times just landed in. See ./dockedRail for the breakpoint.
    if (singleThread || !isRailDocked()) workspaceActions.closeContext();
  }, [selectedId, selectedWork.draft, workspaceActions, singleThread]);

  const customerContext = useCustomerContext(selectedConversation?.human_id ?? null);
  const todayStr = toLocalDateStr(new Date());
  const dogSizeById = useMemo(
    () => Object.fromEntries((customerContext.dogs || []).filter((dog) => dog?.id && dog.size).map((dog) => [dog.id, dog.size])),
    [customerContext.dogs],
  );
  const upcomingBookings = useMemo(
    () => selectedConversation?.human_id && customerContext.human?.id === selectedConversation.human_id
      ? selectUpcomingBookings(customerContext.upcomingBookings || [], todayStr)
      : [],
    [customerContext.human?.id, customerContext.upcomingBookings, selectedConversation?.human_id, todayStr],
  );

  // The conversation row already carries this customer's dogs (id, name,
  // breed, size), so the booking pane can render immediately rather than
  // waiting on the customer-context fetch. The fuller record wins once it
  // lands — it also carries alerts and groom notes.
  //
  // Archived dogs (passed away, moved on) are never offered, from either
  // source. The choice of source is made on the full list, so a customer
  // whose dogs are all archived gets an empty picker rather than falling
  // back to the row's copy of the same dogs.
  const bookingPaneDogs = useMemo(
    () => (customerContext?.dogs?.length
      ? customerContext.dogs.filter((dog) => !dog.archivedAt)
      : (selectedConversation?.humans?.dogs || []).filter((dog) => !dog.archived_at)),
    [customerContext?.dogs, selectedConversation],
  );

  // Book from Inbox: the pane's dogs, services and one drop-off time open the
  // shared New booking drawer already filled in. The drawer owns the real
  // write — capacity gates, deposits, overrides — so nothing is duplicated
  // here. WhatsApp is preselected as the confirmation because the request
  // came in on WhatsApp (owner decision, 3 Dec 2026); staff can change it and
  // the server still applies the contact and STOP rules when sending.
  const [bookedSignal, setBookedSignal] = useState(0);
  const humanId = selectedConversation?.human_id ?? null;
  const handleBookFromInbox = useMemo(() => {
    if (!onNewBooking || !humanId || isAppThreadId(selectedId)) return undefined;
    const conversationId = selectedId;
    const refetch = customerContext.refetch;
    return (handoff) => {
      // On tablet and phone the Booking panel is an overlay with its own
      // focus trap; step it aside so New booking gets focus, and staff land
      // back on the chat when it closes. Selections are kept.
      if (singleThread || !isRailDocked()) workspaceActions.closeContext();
      // New booking reads the staff calendar's week-scoped day settings and
      // bookings. The inbox diary loads its own dates, so move the calendar
      // to the chosen week first — otherwise a date outside the loaded week
      // (an opened Thursday, say) looks closed and its capacity looks empty.
      const [year, month, day] = String(handoff.dateStr).split("-").map(Number);
      onShowCalendarDate?.(new Date(year, month - 1, day));
      onNewBooking({
        dateStr: handoff.dateStr,
        slot: handoff.slot,
        initialHumanId: humanId,
        initialDogs: handoff.dogs.map(({ dog, service }) => ({ dogId: dog.id, service })),
        initialConfirmationChannel: "whatsapp",
        sourceConversationId: conversationId,
        // The chat's customer. Fixed for the session (unlike initialHumanId,
        // which a park/resume can move), so the drawer can check every dog
        // still belongs to this chat before linking it.
        sourceHumanId: humanId,
        onBooked: () => {
          refetch();
          setBookedSignal((count) => count + 1);
        },
      });
    };
  }, [onNewBooking, onShowCalendarDate, humanId, selectedId, customerContext.refetch, workspaceActions, singleThread]);

  // Only offer SMS as an explicit alternate when the matched customer has
  // SMS enabled and an existing SMS thread for the same destination. Retrying
  // never reads this preference; it continues to use the failed row's channel.
  const [replyOverrides, setReplyOverrides] = useState({});
  const smsAlternative = selectedConversation?.channel === "whatsapp"
    && selectedConversation?.phone_e164 && humanId
    && customerContext.human?.id === humanId && customerContext.human.sms === true
    ? conversations.find((candidate) => candidate.channel === "sms"
      && candidate.human_id === humanId && candidate.phone_e164 === selectedConversation.phone_e164)
    : null;

  // The token that vouches for the messages staff are looking at: the app
  // overlay's when it is showing its own thread, otherwise the WhatsApp one.
  const replyToken = appInbox.replyToken === undefined ? inbox.replyToken : appInbox.replyToken;
  const { approveDraft: approveInboxDraft, sendManualReply: sendInboxReply } = inbox;
  const { afterReply } = appInbox;
  const withReplyToken = useCallback((send) => async (opts) => {
    const res = await send({ ...opts, freshnessToken: replyToken });
    await afterReply(res ?? {});
    return res;
  }, [replyToken, afterReply]);
  const inboxWithToken = useMemo(() => ({
    ...inbox,
    approveDraft: withReplyToken(approveInboxDraft),
    sendManualReply: withReplyToken(sendInboxReply),
  }), [inbox, approveInboxDraft, sendInboxReply, withReplyToken]);
  const sendThreadSms = withReplyToken(sendOutboundSMS);

  const completionQueueRef = useRef(null);
  const replyHolds = useStaffReplyHolds({
    humanId,
    conversationId: isAppThreadId(selectedId) ? null : selectedId,
    refreshKey: `${messages.length}|${inbox.repliesTried}|${appInbox.repliesTried}`,
  });
  const { act: actOnHold } = replyHolds;
  const handleHoldAction = useCallback(async (action, hold, words) => {
    const res = await actOnHold(action, hold, words);
    // Staff may have opened another customer while it was saving.
    const moved = completionQueueRef.current?.selectedId !== selectedId;
    const about = moved && hold.customerName ? `${hold.customerName}: ` : "";
    // What did not work is said on the card. Once the card has gone, say it here.
    if (res.ok || res.closed || moved) toast.show(`${about}${res.message}`, res.ok ? "success" : "error");
    // The button that had focus went with the card.
    if (res.closed && !moved) requestAnimationFrame(() => composerTextareaRef.current?.focus());
    return res;
  }, [actOnHold, selectedId, toast]);

  const actions = useInboxActionHandlers({
    inbox: inboxWithToken,
    selectedId,
    selectedConversation,
    toast,
    clearDraft: workspaceActions.clearDraft,
    refetchCustomerContext: customerContext.refetch,
    actionInFlight,
    setActionInFlight,
    sendSmsReply: smsAlternative
      ? ({ text }) => dispatchSmsRetry(smsAlternative, smsAlternative.id, text, sendThreadSms)
      : undefined,
    sendSms: ({ text }) => dispatchSmsRetry(
      selectedConversation,
      selectedId,
      text,
      sendThreadSms,
    ),
  });

  const { replyChannel, replyNote, sendAppReply } = appInbox;
  const canChooseChannel = Boolean(smsAlternative && replyChannel !== "app" && replyChannel !== "pending");
  const alternateSms = replyOverrides[selectedId] === "sms";
  const sendReply = useCallback(async (opts) => {
    if (alternateSms && !canChooseChannel) {
      return { ok: false, reason: "SMS is no longer available for this customer. Choose WhatsApp to send there instead." };
    }
    if (replyChannel === "pending") {
      return { ok: false, reason: replyNote || "Still checking where this reply will go." };
    }
    if (replyChannel === "app") {
      const res = await sendAppReply({ ...opts, freshnessToken: replyToken });
      if (res?.ok) {
        toast.show(replySentMessage(res, "Reply sent"), "success");
        if (selectedId) workspaceActions.clearDraft(selectedId);
      }
      return res;
    }
    // Only an SMS thread leaves whatsapp-send. WhatsApp, app (above), a
    // missing channel and email keep the existing reply. Email is unchanged
    // on purpose: which sender an email thread should use is still open.
    if (selectedConversation?.channel === "sms" || alternateSms) {
      return actions.sendSmsDraft(opts);
    }
    return actions.sendDraft(opts);
  }, [
    actions,
    alternateSms,
    canChooseChannel,
    replyChannel,
    replyNote,
    replyToken,
    selectedConversation,
    sendAppReply,
    selectedId,
    toast,
    workspaceActions,
  ]);

  const compose = useOutboundCompose({
    conversations: whatsappConversations,
    selectConversation,
    sendOutboundTemplate,
    sendOutboundSMS,
    toast,
  });

  // A deep link has no opener button, so focus falls back to the default.
  const { openCompose } = compose;
  const composeForHuman = useCallback((humanId) => {
    composeOpenerRef.current = null;
    openCompose(humanId);
  }, [openCompose]);

  useInboxDeepLinks({
    conversations,
    loadingList: loadingList || !appInbox.listReady,
    selectedId,
    selectConversation,
    onFocusComposer: compose.focusComposer,
    onComposeForHuman: composeForHuman,
  });

  completionQueueRef.current = { selectedId, conversations: list.displayedConversations };

  const handleResolveConversation = useCallback(async () => {
    if (isAppThreadId(selectedId)) {
      toast.show("In-app conversations stay in the inbox. A WhatsApp thread can still be closed on its own.", "info");
      return { ok: false };
    }
    const targetId = selectedId;
    // Capture the visible order before realtime removes the completed row.
    const queue = list.displayedConversations;
    const index = queue.findIndex((conversation) => conversation.id === targetId);
    const nextInOrder = [...queue.slice(index + 1), ...queue.slice(0, index + 1)];
    const res = await actions.resolveConversation();
    const latest = completionQueueRef.current;
    // Staff may have opened another customer while the close was saving.
    if (res?.ok && latest.selectedId === targetId) {
      const openIds = new Set(latest.conversations
        .filter((conversation) => !conversation.closed_at && conversation.id !== targetId)
        .map((conversation) => conversation.id));
      const next = nextInOrder.find((conversation) => openIds.has(conversation.id))
        ?? latest.conversations.find((conversation) => openIds.has(conversation.id));
      workspaceActions.selectConversation(next?.id ?? null);
    }
    return res;
  }, [actions, list.displayedConversations, selectedId, workspaceActions, toast]);

  const { selectedIds, clearSelection } = list;
  const { bulkClose, bulkReopen } = actions;
  const [bulkBusy, setBulkBusy] = useState(false);
  // The footer button of select-several: Mark N as done in Inbox, Reopen N
  // in Done. Both use the existing bulk close / reopen; nothing new is
  // written. App threads cannot be closed, as before.
  const handleBulkAction = useCallback(async () => {
    if (loadingList || listError || actionInFlight || bulkBusy) return;
    const ids = [...selectedIds].filter((id) => !isAppThreadId(id));
    if (ids.length === 0) {
      toast.show("In-app conversations stay in the inbox.", "info");
      return undefined;
    }
    setBulkBusy(true);
    try {
      const res = list.reopening ? await bulkReopen(ids) : await bulkClose(ids);
      if (res?.ok) clearSelection();
      return res;
    } finally {
      setBulkBusy(false);
    }
  }, [bulkClose, bulkReopen, list.reopening, selectedIds, clearSelection, toast, loadingList, listError, actionInFlight, bulkBusy]);

  // Fill from the shell's real top edge to the viewport bottom rather
  // than guessing the top chrome with a magic number — robust to the
  // toolbar wrapping or a banner appearing. The h-[calc(...)] class
  // stays as the first-paint fallback until the hook measures.
  // Pin the frame first (touch only), then measure the shell inside it.
  useVisualViewportFrame();
  const fillHeight = useFillViewportHeight(rootRef, { bottomGapPx: 8 });

  // An in-app list still on its way is loading too: WhatsApp alone being empty
  // does not mean the inbox is.
  const listLoading = loadingList || (conversations.length === 0 && !appInbox.listReady);

  const conversationPane = (
    <ConversationPane
      conversations={conversations}
      displayedConversations={list.displayedConversations}
      loadingList={listLoading}
      searchingMessages={list.searchingMessages}
      searchFailed={list.searchFailed}
      listError={listError}
      refreshList={refreshList}
      notice={(
        <OpenReplyHolds
          conversations={conversations}
          isOwner={isOwner}
          refreshKey={`${inbox.repliesTried}|${appInbox.repliesTried}|${replyHolds.holds.map((hold) => hold.attemptId).join()}`}
          onOpenChat={workspaceActions.selectConversation}
          onSettled={replyHolds.refresh}
        />
      )}
      searchQuery={list.searchQuery}
      onSearchQueryChange={list.setSearchQuery}
      onClearSearch={list.clearSearch}
      isSearching={list.isSearching}
      trimmedQuery={list.trimmedQuery}
      listFilter={list.listFilter}
      filterCounts={list.filterCounts}
      openMode={list.openMode}
      modeCounts={list.modeCounts}
      onChooseMode={list.chooseMode}
      selectionClosed={list.selectionClosed}
      onRowAction={async (id, closed) => {
        const row = list.displayedConversations.find((c) => c.id === id);
        if (!row || isAppThreadId(id) || Boolean(row.closed_at) !== closed || bulkBusy || actionInFlight) return;
        setBulkBusy(true);
        try {
          if (id === selectedId && !closed) return await handleResolveConversation();
          return await (closed ? bulkReopen([id]) : bulkClose([id]));
        } finally {
          setBulkBusy(false);
        }
      }}
      onFilterChange={list.setListFilter}
      conversationSummary={list.conversationSummary}
      selectedId={selectedId}
      onSelectConversation={(conversationId) => {
        setFailedFocus(null);
        workspaceActions.selectConversation(conversationId);
      }}
      selecting={list.selecting}
      selectedIds={list.selectedIds}
      onStartSelecting={list.startSelecting}
      onToggleSelect={list.toggleSelect}
      onCancelSelecting={list.clearSelection}
      onBulkAction={handleBulkAction}
      bulkBusy={bulkBusy || actionInFlight}
      onNewMessage={(event) => {
        composeOpenerRef.current = event?.currentTarget ?? null;
        compose.openCompose();
      }}
      onShowFailed={(conversation) => {
        workspaceActions.selectConversation(conversation.id);
        setFailedFocus({
          conversationId: conversation.id,
          messageId: conversation.latest_failed_message?.id ?? null,
        });
      }}
    />
  );

  // WhatsApp templates are Meta payloads, not SMS copy. Hiding the picker is
  // safer than texting a template body: staff write the SMS themselves, and
  // a leftover picker callback cannot call whatsapp-send.
  const sendThreadTemplate = useCallback((template, paramValues) => {
    if (selectedConversation?.channel === "sms" || alternateSms) return undefined;
    return sendTemplate(template, paramValues);
  }, [alternateSms, selectedConversation, sendTemplate]);

  const selectionSummary = list.selecting && (
    <SelectionSummary
      names={list.displayedConversations.filter((conversation) => list.selectedIds.has(conversation.id)).map(displayName)}
      view={list.reopening ? "done" : "all"}
    />
  );
  const threadPane = (
    <ThreadPane
      selectedId={selectedId}
      hasConversations={conversations.length > 0}
      listState={listLoading ? "loading" : listError ? "error" : "ready"}
      conversation={selectedConversation}
      messages={messages}
      draft={draft}
      replyHolds={replyHolds}
      isOwner={isOwner}
      onHoldAction={handleHoldAction}
      bookingActions={bookingActions}
      linkedBookings={linkedBookings}
      attachedActions={attachedActions}
      dogNamesById={dogNamesById}
      dogNames={dogNames}
      loadingDetail={loadingDetail || appInbox.loadingThread}
      detailError={(isAppThreadId(selectedId) ? null : detailError) || appInbox.threadError}
      actionInFlight={list.selecting || actionInFlight || appInbox.sending || appInbox.replyChannel === "pending"}
      draftValue={selectedWork.draft}
      onDraftChange={(value) => workspaceActions.setDraft(selectedId, value)}
      onSend={sendReply}
      onRetryMessage={actions.retryMessage}
      onSendTemplate={sendThreadTemplate}
      onGenerateReply={actions.generateReply}
      onRetryLoad={() => {
        appInbox.refresh();
        if (!isAppThreadId(selectedId)) selectConversation(selectedId);
      }}
      onBack={workspaceActions.paneBack}
      onResolve={handleResolveConversation}
      onReopen={actions.reopenConversation}
      careDogs={selectedConversation?.id === selectedId && customerContext.human?.id === selectedConversation?.human_id
        && customerContext.human?.id && !customerContext.error
        ? customerContext.dogs?.filter(dog => !dog.archivedAt) : undefined}
      upcomingBookings={upcomingBookings}
      onOpenUpcomingBooking={openRecordedBooking}
      onRescheduleBooking={(booking) => openRecordedBooking(booking, true)}
      todayStr={todayStr}
      dogSizeById={dogSizeById}
      onNewBooking={onNewBooking ? () => onNewBooking({
        dateStr: selectedWork.dateStr,
        slot: "",
        initialHumanId: humanId || undefined,
        onBooked: customerContext.refetch,
      }) : undefined}
      onOpenBooking={() => workspaceActions.openContext("booking")}
      onOpenCustomer={() => workspaceActions.openContext("customer")}
      bookingSuggested={
        !!bookingRequest && !workspaceState.dismissedSuggestionIds[selectedId]
      }
      contextTriggerRef={contextTriggerRef}
      onApproveDraft={actions.approveDraft}
      onRejectDraft={actions.rejectDraft}
      onApplyBookingAction={actions.applyBookingAction}
      onRejectBookingAction={actions.rejectBookingAction}
      autoFocusSignal={compose.composeFocusSignal}
      textareaRef={composerTextareaRef}
      focusMessageId={
        failedFocus?.conversationId === selectedId
          ? (failedFocus.messageId || "")
          : undefined
      }
      onFailedFocusHandled={clearFailedFocus}
      onOpenHuman={onOpenHuman}
      replyInApp={appInbox.replyChannel === "app"}
      alternateSms={alternateSms}
      smsChoiceAvailable={canChooseChannel}
      onChooseReplyChannel={canChooseChannel || alternateSms ? (channel) => {
        setReplyOverrides((previous) => ({ ...previous, [selectedId]: channel }));
      } : undefined}
      replyNote={appInbox.replyNote}
      onWhatsappReenabled={(result) => {
        onWhatsappReenabled?.(result.humanIds);
        // A re-enable that only touched customer records emits no
        // conversation change, so refresh the list rather than wait for one.
        void refreshList();
      }}
    />
  );

  const contextPane = selectedId ? ({ onClose }) => (
    <BookingCustomerPane
      title={selectedConversation ? displayName(selectedConversation) : ""}
      subtitle={panelSubtitle(bookingPaneDogs)}
      onClose={onClose}
      expandedSection={workspaceState.contextSection}
      bookingSuggested={!!bookingRequest}
      suggestionDismissed={!!workspaceState.dismissedSuggestionIds[selectedId]}
      onExpand={workspaceActions.openContext}
      onDismissSuggestion={() => workspaceActions.dismissSuggestion(selectedId)}
      bookingPane={
        <BookingActionsPane
          conversationId={selectedId}
          customerName={customerContext?.human?.fullName || bookingRequest?.customerName || ""}
          dogs={bookingPaneDogs}
          lastServiceByDogId={customerContext?.lastServiceByDogId}
          dates={diaryDates}
          currentDateStr={selectedWork.dateStr}
          daySettings={diaryData.daySettings}
          bookingsByDate={diaryData.bookingsByDate}
          dailyDogCap={dailyDogCap}
          onPickDate={handlePickDate}
          onInsertIntoReply={handleInsertOfferText}
          upcomingBookings={upcomingBookings}
          requestedDates={requestedDates}
          onViewBooking={(booking) => openRecordedBooking(booking, false)}
          onReschedule={(booking) => openRecordedBooking(booking, true)}
          onBookFromInbox={handleBookFromInbox}
          bookedSignal={bookedSignal}
          todayStr={todayStr}
          dogSizeById={dogSizeById}
        />
      }
      customerPane={
        <CustomerContextPanel
          context={customerContext}
          conversation={selectedConversation}
          onOpenHuman={onOpenHuman}
          onOpenDog={onOpenDog}
          onOpenBooking={(booking) => openRecordedBooking(booking, false)}
        />
      }
    />
  ) : null;

  return (
    <div className="inbox-workspace flex min-h-0 flex-col">
      <InboxWorkspaceShell
        rootRef={rootRef}
        singleThread={singleThread}
        fillHeight={fillHeight}
        mobilePane={list.selecting ? "list" : workspaceState.mobilePane}
        contextOpen={workspaceState.contextOpen}
        conversationPane={conversationPane}
        threadPane={(
          <>
            {selectionSummary}
            <div className={list.selecting ? "hidden" : "contents"}>{threadPane}</div>
          </>
        )}
        contextPane={contextPane}
        onPaneBack={workspaceActions.paneBack}
        onDismissContext={workspaceActions.closeContext}
        returnFocusRef={contextTriggerRef}
      />

      {compose.composeOpen && (
        <ComposeNewModal
          onClose={compose.closeCompose}
          returnFocusRef={composeOpenerRef}
          onSent={compose.handleComposeSent}
          onSentSMS={compose.handleComposeSMSSent}
          conversations={conversations}
          initialHumanId={compose.composeInitialHumanId}
          onOpenConversation={compose.openConversationFromCompose}
        />
      )}


    </div>
  );
}
