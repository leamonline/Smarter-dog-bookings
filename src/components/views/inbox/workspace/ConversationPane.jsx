import { useEffect, useMemo, useRef } from "react";
import { useInboxWaitingTimes } from "../../../../supabase/hooks/useInboxWaitingTimes";
import { MenuItem } from "../../../ui/MenuItem.jsx";
import { InboxMenu } from "./InboxMenu.jsx";
import { Check, ListFilter, SquarePen, X } from "lucide-react";
import { Button, IconButton, Input, PageHeaderSegmented } from "../../../ui/index.js";
import { LoadingSpinner } from "../../../ui/LoadingSpinner.jsx";
import { ConversationListItem } from "../conversation-list/ConversationListItem.jsx";
import { SectionLabel } from "../../../ui/SectionLabel.jsx";
import { conversationActivityAt, groupConversationsByDay, rowTimeLabel } from "./inboxListGrouping";
import { INBOX_FILTER_LABELS, OPEN_MODES } from "./inboxListModel";
import { selectedHeading, selectionActionLabel } from "./selectionModel";

const EMPTY_SET = new Set();

export function ConversationPane({
  conversations,
  displayedConversations,
  loadingList,
  listError,
  refreshList,
  searchQuery,
  onSearchQueryChange,
  onClearSearch,
  isSearching,
  searchingMessages = false,
  searchFailed = false,
  trimmedQuery,
  listFilter,
  filterCounts,
  openMode = "all",
  modeCounts,
  onChooseMode,
  onRowAction,
  selectionClosed,
  onFilterChange,
  conversationSummary,
  selectedId,
  onSelectConversation,
  onNewMessage,
  onShowFailed,
  // Select several (long-press a chat, or "Select chats").
  selecting = false,
  selectedIds = EMPTY_SET,
  onStartSelecting,
  onToggleSelect,
  onCancelSelecting,
  onBulkAction,
  bulkBusy = false,
}) {
  const { labels: waitingTimes, scheduleUnavailable } = useInboxWaitingTimes(conversations);
  const openButtonRefs = useRef([]);
  const searchRef = useRef(null);
  const priority = !isSearching && openMode === "needs";
  const dayGroups = useMemo(() => priority
    ? [{ key: "priority", label: "In priority order", kind: "earlier", items: displayedConversations }]
    : groupConversationsByDay(displayedConversations), [priority, displayedConversations]);
  const failedAlert = modeCounts?.failed > 0 && (
    <Button variant="quiet" size="sm" className="inbox-failures"
      aria-label={`Not sent · ${modeCounts.failed} open ${modeCounts.failed === 1 ? "chat" : "chats"}`}
      onClick={() => onChooseMode("failed")}>
      Not sent {modeCounts.failed}
    </Button>
  );
  const rowIndex = useMemo(
    () => new Map(dayGroups.flatMap((group) => group.items).map((conversation, index) => [conversation.id, index])),
    [dayGroups],
  );
  const countKnown = !loadingList && !listError;
  const selectedCount = selectedIds.size;
  const selectedIndex = displayedConversations.findIndex(
    (conversation) => conversation.id === selectedId,
  );

  useEffect(() => {
    openButtonRefs.current[selectedIndex]?.scrollIntoView?.({ block: "nearest" });
  }, [selectedId, selectedIndex]);

  function handleOpenKeyDown(event, index) {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;

    event.preventDefault();
    const offset = event.key === "ArrowDown" ? 1 : -1;
    openButtonRefs.current[index + offset]?.focus();
  }

  return (
    <div
      className="flex h-full min-h-0 min-w-0 flex-col bg-white"
      onKeyDown={(event) => {
        // The thread's E shortcut must never act behind a different row's menu.
        if (event.key.toLowerCase() === "e") event.stopPropagation();
        if (!selecting || event.key !== "Escape") return;
        event.stopPropagation();
        onCancelSelecting?.();
      }}
    >
      <div className="inbox-list-controls shrink-0 space-y-2 max-md:space-y-1.5 border-b border-slate-200 px-3 py-3">
        {selecting ? (
          <div data-testid="page-header">
            <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
              <h1 className="font-display text-xl font-bold text-brand-ink" aria-live="polite">
                {selectedHeading(selectedCount)}
              </h1>
              {failedAlert}
              <Button variant="quiet" size="sm" type="button" onClick={onCancelSelecting}>
                Cancel
              </Button>
            </div>
            <p className="mt-1 text-xs text-ink-muted">{isSearching ? "Select open or closed chats separately." : "Tap chats to add or remove them."}</p>
          </div>
        ) : (
          <>
            <div data-testid="page-header" className="flex min-w-0 flex-wrap items-center justify-between gap-2">
              <h1 className="font-display text-xl font-bold text-brand-ink">Inbox</h1>
              <PageHeaderSegmented
                ariaLabel="Inbox views"
                className="[&>button]:px-2"
                value={listFilter}
                onChange={onFilterChange}
                options={[
                  { value: "all", label: countKnown ? `Open ${filterCounts.all ?? 0}` : "Open" },
                  { value: "awaiting", label: countKnown ? `Awaiting reply ${filterCounts.awaiting ?? 0}` : "Awaiting reply" },
                  { value: "done", label: "Done" },
                ]}
              />
            </div>
            <div className="inbox-search-actions flex items-center gap-1">
              <div className="relative min-w-0 flex-1">
                <Input
                  ref={searchRef}
                  type="search"
                  value={searchQuery}
                  onChange={(event) => onSearchQueryChange(event.target.value)}
                  placeholder="Search"
                  aria-label="Search all messages"
                  autoComplete="off"
                  enterKeyHint="search"
                  className={`inbox-list-search w-full rounded-control min-h-11 pl-2 ${searchQuery ? "pr-11" : ""}`}
                />
                {searchQuery && (
                  <IconButton
                    label="Clear search"
                    size="sm"
                    onClick={() => { onClearSearch(); searchRef.current?.focus(); }}
                    className="absolute right-0 top-1/2 min-h-11 min-w-11 -translate-y-1/2"
                  >
                    <X aria-hidden="true" size={16} />
                  </IconButton>
                )}
              </div>
              {failedAlert}
              <InboxMenu label="Filters" active={openMode !== "all"} icon={<ListFilter size={20} aria-hidden="true" />}>
                <p role="presentation" className="px-3 py-1 text-xs font-bold text-ink-muted">Show open chats</p>
                {Object.entries(OPEN_MODES).map(([key, label]) => (
                  <MenuItem key={key} onClick={() => onChooseMode(key)}>
                    {label}
                    {countKnown && <span className="ml-auto">{modeCounts?.[key]}</span>}
                    {listFilter === "all" && key === openMode && <Check size={16} aria-label="Selected" />}
                  </MenuItem>
                ))}
                {onStartSelecting && displayedConversations.length > 0 && (
                  <MenuItem className="border-t border-slate-200" onClick={() => onStartSelecting()}>Select chats</MenuItem>
                )}
              </InboxMenu>
              {onNewMessage && (
                <IconButton label="New message" variant="ghost" className="min-h-11 min-w-11"
                  onClick={onNewMessage} title="New message">
                  <SquarePen size={18} aria-hidden="true" />
                </IconButton>
              )}
            </div>
            {(isSearching || openMode !== "all") && (
              <p className="text-xs font-semibold text-ink-muted">
                {isSearching ? "Searching Open and Done · filters paused" : `Open · ${OPEN_MODES[openMode]}`}
              </p>
            )}
            {onStartSelecting && displayedConversations.length > 0 ? (
              // Long-press is the quick way in; this is the way in for a
              // keyboard or a screen reader. Shown when it has focus.
              <Button
                variant="quiet"
                size="sm"
                type="button"
                onClick={() => onStartSelecting()}
                className="sr-only focus:not-sr-only"
              >
                Select chats
              </Button>
            ) : null}
          </>
        )}
        {scheduleUnavailable && (
          <p role="status" className="mt-1.5 text-xs font-medium text-ink-muted">
            Waiting times unavailable – opening hours didn&apos;t load
          </p>
        )}
        <span className="sr-only" role="status">{countKnown && conversationSummary}</span>
      </div>

      <div data-inbox-list-scroll className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        {loadingList ? (
          <div className="p-4"><LoadingSpinner label="Loading messages…" /></div>
        ) : listError ? (
          <div role="alert" className="m-4 rounded-card border border-brand-mustard-tint bg-feedback-warning-tint p-4">
            <h2 className="text-sm font-bold text-feedback-warning-ink">We can&apos;t load your messages right now</h2>
            <p className="mt-1 text-xs text-feedback-warning-ink">
              The inbox is temporarily unavailable. This usually clears within a minute. If it keeps happening, the dashboard&apos;s WhatsApp widget may still show recent threads.
            </p>
            <button
              type="button"
              onClick={refreshList}
              className="mt-3 inline-flex items-center gap-1 rounded-full bg-feedback-warning-ink px-3 py-1.5 text-xs font-bold text-white hover:bg-brand-ink"
            >
              Try again
            </button>
            {import.meta.env.DEV && (
              <details className="mt-3 text-micro text-feedback-warning-ink">
                <summary>Dev: error details</summary>
                <pre className="mt-1 whitespace-pre-wrap">{String(listError?.message || listError)}</pre>
              </details>
            )}
          </div>
        ) : conversations.length === 0 ? (
          <div className="p-6 text-center text-body text-slate-600">
            <p className="mb-1 font-semibold text-brand-ink">No WhatsApp conversations yet</p>
            <p className="text-xs text-slate-500">
              When a customer messages your WhatsApp number, their thread will appear here.
            </p>
          </div>
        ) : displayedConversations.length === 0 ? (
          <div className="p-6 text-center text-body text-slate-600">
            {isSearching && searchingMessages ? (
              <p>Searching all messages for <span className="font-semibold">“{trimmedQuery}”</span>…</p>
            ) : isSearching ? (
              <>
                <p className="mb-1">
                  {searchFailed ? "Older messages couldn’t be searched. No names or recent messages match " : "No messages match "}
                  <span className="font-semibold">“{trimmedQuery}”</span>.
                </p>
                <button
                  type="button"
                  onClick={() => { onClearSearch(); searchRef.current?.focus(); }}
                  className="font-semibold text-brand-ink underline hover:text-brand-purple-light"
                >
                  Clear search
                </button>
              </>
            ) : (
              <>
                <p className="mb-1">
                  No <span className="font-semibold">{openMode === "all" ? INBOX_FILTER_LABELS[listFilter] : `open chats matching “${OPEN_MODES[openMode]}”`}</span>.
                </p>
                <button
                  type="button"
                  onClick={() => onFilterChange("all")}
                  className="font-semibold text-brand-ink underline hover:text-brand-purple-light"
                >
                  Show all open conversations
                </button>
              </>
            )}
          </div>
        ) : (
          <ul role="list" aria-label="Conversations" className="m-0 list-none p-0 pb-2">
            {dayGroups.map((group) => (
              <li key={group.key}>
                <SectionLabel as="h2" id={`inbox-day-${group.key}`} className="px-4 pb-1 pt-3 max-md:pb-0 max-md:pt-0.5">
                  {group.label}
                </SectionLabel>
                <ul role="list" aria-labelledby={`inbox-day-${group.key}`} className="m-0 list-none p-0">
                  {group.items.map((conversation) => {
                    const index = rowIndex.get(conversation.id);
                    return (
                      <li key={conversation.id}>
                        <ConversationListItem
                          conv={conversation}
                          waitingLabel={waitingTimes[conversation.id]}
                          timeLabel={rowTimeLabel(conversationActivityAt(conversation), group.kind)}
                          isSelected={conversation.id === selectedId}
                          onSelect={onSelectConversation}
                          openButtonRef={(node) => { openButtonRefs.current[index] = node; }}
                          onOpenKeyDown={(event) => handleOpenKeyDown(event, index)}
                          onShowFailed={onShowFailed}
                          selecting={selecting}
                          checked={selectedIds.has(conversation.id)}
                          onToggle={onToggleSelect}
                          onLongPress={onStartSelecting}
                          onRowAction={onRowAction}
                          selectionClosed={selectionClosed}
                          busy={bulkBusy}
                        />
                      </li>
                    );
                  })}
                </ul>
              </li>
            ))}
          </ul>
        )}
      </div>

      {selecting ? (
        <div className="shrink-0 border-t border-slate-200 bg-white px-3 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <Button
            variant="primary"
            type="button"
            className="w-full"
            disabled={selectedCount === 0 || loadingList || !!listError}
            loading={bulkBusy}
            onClick={onBulkAction}
          >
            {selectionActionLabel(selectedCount, (selectionClosed ?? listFilter === "done") ? "done" : "all")}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
