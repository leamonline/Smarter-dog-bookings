/**
 * useInboxListState — the conversation list's mode, search and bulk
 * selection (Debt 10). Extracted from InboxWorkspaceController.jsx.
 *
 * The URL carries Awaiting reply or Done in `?filter=` (absent = Open). Search and the bulk
 * selection stay local: a search is a transient query, and a selection must
 * never outlive the rows the staff member can see.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useAwaitingReply } from "../../../../supabase/hooks/useAwaitingReply";
import { useInboxMessageSearch } from "../hooks/useInboxMessageSearch.js";
import {
  countInboxFilters,
  countOpenModes,
  OPEN_MODES,
  type OpenMode,
  filterInboxConversations,
  parseInboxListFilter,
  searchInboxConversations,
  splitByClosed,
  summariseInboxList,
  type InboxListConversation,
  type InboxListFilter,
} from "./inboxListModel";

export const INBOX_FILTER_PARAM = "filter";

function withFilter(current: URLSearchParams, filter: InboxListFilter) {
  const params = new URLSearchParams(current);
  if (filter === "all") params.delete(INBOX_FILTER_PARAM);
  else params.set(INBOX_FILTER_PARAM, filter);
  return params;
}

export interface UseInboxListStateOptions<T extends InboxListConversation> {
  conversations: T[];
  isAppThreadId: (id: string) => boolean;
}

export function useInboxListState<T extends InboxListConversation>({
  conversations,
  isAppThreadId,
}: UseInboxListStateOptions<T>) {
  // ── View: Open, Awaiting reply or Done, read from the URL ──────────────────────
  const [searchParams, setSearchParams] = useSearchParams();
  const listFilter = parseInboxListFilter(searchParams.get(INBOX_FILTER_PARAM));

  const [mode, setMode] = useState<OpenMode>("all");
  const openMode = listFilter === "all" ? mode : "all";
  // A replace made while unfolded changes only the workspace's extra
  // history entry. When Back consumes that entry, retain the user's choice
  // on the underlying list without adding a new navigation step.
  const chosenFilter = useRef<InboxListFilter | null>(null);
  function restoreFilter() {
    const chosen = chosenFilter.current;
    if (!chosen) return;
    const params = new URLSearchParams(window.location.search);
    if (parseInboxListFilter(params.get(INBOX_FILTER_PARAM)) === chosen) return;
    setSearchParams(withFilter(params, chosen), { replace: true });
  }

  const setListFilter = useCallback(
    (next: InboxListFilter, nextMode: OpenMode = "all") => {
      chosenFilter.current = next;
      setMode(nextMode);
      setSearchParams((prev) => withFilter(prev, next), { replace: true });
    },
    [setSearchParams],
  );

  // ── Search: free text across the FULL message history ──────────
  // A non-empty query overrides the active filter and searches the whole
  // inbox (see searchResults below).
  const [searchQuery, setSearchQuery] = useState("");
  const clearSearch = useCallback(() => setSearchQuery(""), []);
  const trimmedQuery = searchQuery.trim();
  const isSearching = trimmedQuery.length > 0;
  const { messageMatchIds, searching: searchingMessages, failed: searchFailed = false } = useInboxMessageSearch(searchQuery) as {
    messageMatchIds: Set<string>;
    searching: boolean;
    failed?: boolean;
  };

  // Measure the 14-day limit from the same moment as the navigation badge.
  const { asOf } = useAwaitingReply();

  // ── Derived lists ──────────────────────────────────────────────
  const { active: activeConversations, closed: closedConversations } = useMemo(
    () => splitByClosed(conversations),
    [conversations],
  );
  const filterCounts = useMemo(
    () => countInboxFilters(activeConversations, closedConversations, asOf),
    [activeConversations, closedConversations, asOf],
  );
  const modeCounts = useMemo(() => countOpenModes(activeConversations, asOf), [activeConversations, asOf]);
  const filteredConversations = useMemo(
    () => filterInboxConversations(listFilter, activeConversations, closedConversations, asOf, openMode),
    [listFilter, activeConversations, closedConversations, asOf, openMode],
  );
  const searchResults = useMemo(
    () => searchInboxConversations(conversations, trimmedQuery, messageMatchIds),
    [conversations, trimmedQuery, messageMatchIds],
  );
  const displayedConversations = isSearching ? searchResults : filteredConversations;

  const conversationSummary = summariseInboxList({
    isSearching,
    searchingMessages,
    trimmedQuery,
    displayedCount: displayedConversations.length,
    listFilter,
    activeCount: activeConversations.length,
    closedCount: closedConversations.length,
    filteredCount: filteredConversations.length,
  });

  // ── Select several (long-press a row, or "Select chats") ──────────
  // The first pick locks a search selection to open or closed. Derive the
  // actionable IDs synchronously, even before a realtime prune has committed.
  const [selection, setSelection] = useState<{ ids: Set<string>; closed: boolean | null } | null>(null);
  const clearSelection = useCallback(() => setSelection(null), []);
  useEffect(clearSelection, [clearSelection, listFilter, openMode, searchQuery]);
  const eligible = useMemo(() => new Map(displayedConversations
    .filter((c) => !isAppThreadId(c.id))
    .map((c) => [c.id, Boolean(c.closed_at)])), [displayedConversations, isAppThreadId]);
  const selectedIds = useMemo(() => new Set([...(selection?.ids ?? [])]
    .filter((id) => eligible.get(id) === selection?.closed)), [selection, eligible]);
  useEffect(() => {
    if (selection && selection.ids.size !== selectedIds.size) {
      setSelection({ ids: selectedIds, closed: selectedIds.size ? selection.closed : null });
    }
  }, [selection, selectedIds]);

  function startSelecting(id?: string) {
    if (id && !eligible.has(id)) return;
    setSelection({ ids: new Set(id ? [id] : []), closed: id ? eligible.get(id)! : null });
  }

  function toggleSelect(id: string) {
    const closed = eligible.get(id);
    if (closed == null || (selection?.closed != null && selection.closed !== closed)) return;
    const ids = new Set(selectedIds);
    if (!ids.delete(id)) ids.add(id);
    setSelection({ ids, closed: ids.size ? closed : null });
  }

  function chooseMode(next: OpenMode) {
    clearSelection();
    clearSearch();
    setListFilter("all", next);
  }

  return {
    listFilter,
    setListFilter,
    restoreFilter,
    searchQuery,
    setSearchQuery,
    clearSearch,
    trimmedQuery,
    isSearching,
    searchingMessages,
    searchFailed,
    activeConversations,
    closedConversations,
    filteredConversations,
    displayedConversations,
    filterCounts,
    conversationSummary: !isSearching && openMode !== "all"
      ? `${OPEN_MODES[openMode]} · ${displayedConversations.length}`
      : conversationSummary,
    openMode,
    chooseMode,
    modeCounts,
    selecting: selection !== null,
    selectionClosed: selection?.closed ?? null,
    reopening: selection?.closed ?? (listFilter === "done"),
    selectedIds,
    startSelecting,
    toggleSelect,
    clearSelection,
  };
}

export type InboxListState = ReturnType<typeof useInboxListState>;
