import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useInboxWaitingTimes } from "../../../../supabase/hooks/useInboxWaitingTimes";
import { ChevronDown, Plus, Search, SquarePen, X } from "lucide-react";
import { PageHeaderAction, PageHeaderSegmented, Select } from "../../../ui/index.js";
import { LoadingSpinner } from "../../../ui/LoadingSpinner.jsx";
import { ConversationListItem } from "../conversation-list/ConversationListItem.jsx";
import { SectionLabel } from "../../../ui/SectionLabel.jsx";
import { conversationActivityAt, groupConversationsByDay, rowTimeLabel } from "./inboxListGrouping";

const PRIMARY_FILTERS = [
  { key: "needs_attention", label: "Needs you" },
  { key: "all", label: "All open" },
  { key: "done", label: "Done" },
];

const SECONDARY_FILTERS = [
  { key: "unread", label: "Unread" },
  { key: "awaiting_reply", label: "Awaiting reply" },
  { key: "failed_sends", label: "Failed sends" },
  { key: "drafts", label: "Drafts" },
];

const FILTER_LABELS = {
  needs_attention: "needs you",
  all: "active conversations",
  awaiting_reply: "awaiting reply",
  failed_sends: "failed sends",
  unread: "unread",
  drafts: "pending drafts",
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
  selectedIds,
  onSelectConversation,
  onToggleSelect,
  onClearSelection,
  onNewMessage,
  onShowFailed,
}) {
  const { labels: waitingTimes, scheduleUnavailable } = useInboxWaitingTimes(conversations);
  const secondaryFilter = SECONDARY_FILTERS.find(({ key }) => key === listFilter);
  const openButtonRefs = useRef([]);
  const [compactActionSlot, setCompactActionSlot] = useState(null);
  const [selectMode, setSelectMode] = useState(false);
  const showCompactChecks = selectMode || selectedIds.size > 0;
  // The branded shell owns the physical toolbar position; the real compose
  // action still belongs to this workspace and shares its existing modal.
  useLayoutEffect(() => {
    setCompactActionSlot(document.getElementById("staff-compact-inbox-action"));
  }, []);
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
      {compactActionSlot && onNewMessage && createPortal(
        <button
          type="button"
          aria-label="New message"
          title="New message"
          onClick={onNewMessage}
          className="inline-flex h-11 min-w-11 items-center justify-center rounded-control bg-brand-yellow px-2 text-brand-ink hover:bg-brand-yellow-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-ink"
        >
          <SquarePen size={19} aria-hidden="true" />
        </button>,
        compactActionSlot,
      )}
      <div className="inbox-list-controls shrink-0 border-b border-slate-200 px-2 py-2">
        <div data-testid="page-header" className={`mb-2 flex items-center justify-between gap-2 ${compactActionSlot ? "inbox-list-desktop-heading" : ""}`}>
          <h1 className="font-display text-base font-extrabold text-brand-ink">Inbox</h1>
          {onNewMessage ? (
            <PageHeaderAction
              type="button"
              onClick={onNewMessage}
              title="Start a new WhatsApp thread with a customer. Meta requires an approved template for first contact."
              icon={Plus}
              className="!min-h-9 px-3"
            >
              New message
            </PageHeaderAction>
          ) : null}
        </div>
        <div className="flex min-w-0 gap-1.5">
          <div className="relative min-w-0 flex-1">
            <Search
              aria-hidden="true"
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => onSearchQueryChange(event.target.value)}
              placeholder="Search…"
              aria-label="Search all messages"
              className={`inbox-list-search h-11 w-full rounded-control border border-slate-300 bg-white pl-9 text-sm font-semibold text-brand-ink shadow-sm outline-none placeholder:font-medium placeholder:text-slate-600 focus:border-brand-ink focus:ring-2 focus:ring-brand-ink/20 ${
                searchQuery ? "pr-11" : "pr-3"
              }`}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={onClearSearch}
                aria-label="Clear search"
                className="absolute right-0 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-control text-slate-500 transition-colors hover:bg-slate-100 hover:text-brand-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-ink focus-visible:ring-offset-1"
              >
                <X aria-hidden="true" size={16} />
              </button>
            )}
          </div>

          <div className={`relative flex min-h-11 shrink-0 items-center gap-1 rounded-control border border-slate-300 px-2 text-sm font-semibold focus-within:ring-2 focus-within:ring-brand-ink ${secondaryFilter ? "bg-sd-sky-tint text-brand-cyan" : "text-brand-ink"}`}>
            <span aria-hidden="true">Filter</span>
            <ChevronDown size={14} aria-hidden="true" />
            <Select
              aria-label="Filter conversations"
              title={secondaryFilter?.label ?? "Filter conversations"}
              size="sm"
              value={secondaryFilter?.key ?? ""}
              onChange={(event) => onFilterChange(event.target.value || "needs_attention")}
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            >
              <option value="">No secondary filter</option>
              {SECONDARY_FILTERS.map(({ key, label }) => (
                <option key={key} value={key}>{label} · {filterCounts[key] ?? 0}</option>
              ))}
            </Select>
          </div>
          {onToggleSelect && (
            <button
              type="button"
              aria-label="Select conversations"
              aria-pressed={showCompactChecks}
              title={showCompactChecks ? "Exit selection" : "Select conversations"}
              onClick={() => {
                if (showCompactChecks) onClearSelection?.();
                setSelectMode(!showCompactChecks);
              }}
              className="inbox-list-compact-select hidden h-11 min-w-11 shrink-0 items-center justify-center rounded-control border border-slate-300 px-1 text-caption font-semibold text-brand-ink aria-pressed:bg-sd-sky-tint focus-visible:outline-2 focus-visible:outline-brand-ink"
            >
              {showCompactChecks ? "Done" : "Select"}
            </button>
          )}
        </div>

        <PageHeaderSegmented
          ariaLabel="Inbox views"
          value={listFilter}
          onChange={onFilterChange}
          options={PRIMARY_FILTERS.map(({ key, label }) => ({
            value: key,
            label: `${label} ${filterCounts[key] ?? 0}`,
          }))}
          className="mt-1.5 w-full min-w-0 [&>button]:flex-1 [&>button]:px-1"
        />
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
                  No conversations match <span className="font-semibold">{FILTER_LABELS[listFilter] ?? listFilter}</span>.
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
