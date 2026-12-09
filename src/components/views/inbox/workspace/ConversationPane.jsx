import { useEffect, useMemo, useRef } from "react";
import { useInboxWaitingTimes } from "../../../../supabase/hooks/useInboxWaitingTimes";
import { Search, X } from "lucide-react";
import { Button, IconButton, Input, PageHeaderSegmented } from "../../../ui/index.js";
import { LoadingSpinner } from "../../../ui/LoadingSpinner.jsx";
import { ConversationListItem } from "../conversation-list/ConversationListItem.jsx";
import { SectionLabel } from "../../../ui/SectionLabel.jsx";
import { conversationActivityAt, groupConversationsByDay, rowTimeLabel } from "./inboxListGrouping";

// Inbox (every open chat) and Done (closed chats): the two views since the
// December 2026 redesign. Search covers both.
const EMPTY_LABELS = {
  all: "open conversations",
  done: "closed conversations",
};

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
  trimmedQuery,
  listFilter,
  filterCounts,
  onFilterChange,
  conversationSummary,
  selectedId,
  onSelectConversation,
  onNewMessage,
  onShowFailed,
}) {
  const { labels: waitingTimes, scheduleUnavailable } = useInboxWaitingTimes(conversations);
  const openButtonRefs = useRef([]);
  // Rows arrive newest-first (inboxListModel); headings follow that order, and
  // arrow keys still walk the flat list across headings.
  const dayGroups = useMemo(() => groupConversationsByDay(displayedConversations), [displayedConversations]);
  const rowIndex = useMemo(
    () => new Map(dayGroups.flatMap((group) => group.items).map((conversation, index) => [conversation.id, index])),
    [dayGroups],
  );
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
    <div className="flex h-full min-h-0 min-w-0 flex-col bg-white">
      <div className="inbox-list-controls shrink-0 space-y-2 border-b border-slate-200 px-3 py-3">
        <div data-testid="page-header" className="flex min-w-0 items-center justify-between gap-2">
          <h1 className="font-display text-xl font-bold text-brand-ink">Inbox</h1>
          <PageHeaderSegmented
            ariaLabel="Inbox views"
            value={listFilter}
            onChange={onFilterChange}
            options={[
              { value: "all", label: `Inbox ${filterCounts.all ?? 0}` },
              { value: "done", label: "Done" },
            ]}
          />
        </div>
        <div className="relative min-w-0">
          <Search
            aria-hidden="true"
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted"
          />
          <Input
            type="search"
            value={searchQuery}
            onChange={(event) => onSearchQueryChange(event.target.value)}
            placeholder="Search names or messages"
            aria-label="Search all messages"
            autoComplete="off"
            enterKeyHint="search"
            className={`inbox-list-search w-full rounded-control pl-9 ${searchQuery ? "pr-11" : ""}`}
          />
          {searchQuery && (
            <IconButton
              label="Clear search"
              size="sm"
              onClick={onClearSearch}
              className="absolute right-1 top-1/2 -translate-y-1/2"
            >
              <X aria-hidden="true" size={16} />
            </IconButton>
          )}
        </div>
        {onNewMessage ? (
          <Button
            variant="ghost"
            size="md"
            type="button"
            onClick={onNewMessage}
            title="Start a new WhatsApp thread with a customer. Meta requires an approved template for first contact."
            className="w-full"
          >
            New message
          </Button>
        ) : null}
        {scheduleUnavailable && (
          <p role="status" className="mt-1.5 text-xs font-medium text-ink-muted">
            Waiting times unavailable – opening hours didn&apos;t load
          </p>
        )}
        <span className="sr-only" role="status">{conversationSummary}</span>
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
            {isSearching ? (
              <>
                <p className="mb-1">
                  No messages match <span className="font-semibold">“{trimmedQuery}”</span>.
                </p>
                <button
                  type="button"
                  onClick={onClearSearch}
                  className="font-semibold text-brand-ink underline hover:text-brand-purple-light"
                >
                  Clear search
                </button>
              </>
            ) : (
              <>
                <p className="mb-1">
                  No <span className="font-semibold">{EMPTY_LABELS[listFilter] ?? "conversations"}</span>.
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
                <SectionLabel as="h2" id={`inbox-day-${group.key}`} className="px-4 pb-1 pt-3">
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
    </div>
  );
}
