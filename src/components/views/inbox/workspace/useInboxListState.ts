/**
 * useInboxListState — the conversation list's mode, search and bulk
 * selection (Debt 10). Extracted from InboxWorkspaceController.jsx.
 *
 * The URL carries Unread or Done in `?filter=` (absent = Inbox). Search and the bulk
 * selection stay local: a search is a transient query, and a selection must
 * never outlive the rows the staff member can see.
 */
import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useInboxMessageSearch } from "../hooks/useInboxMessageSearch.js";
import {
  countInboxFilters,
  filterInboxConversations,
  parseInboxListFilter,
  searchInboxConversations,
  splitByClosed,
  summariseInboxList,
  type InboxListConversation,
  type InboxListFilter,
} from "./inboxListModel";

export const INBOX_FILTER_PARAM = "filter";

export interface UseInboxListStateOptions<T extends InboxListConversation> {
  conversations: T[];
}

export function useInboxListState<T extends InboxListConversation>({
  conversations,
}: UseInboxListStateOptions<T>) {
  // ── View: Inbox, Unread or Done, read from the URL ──────────────────────
  const [searchParams, setSearchParams] = useSearchParams();
  const listFilter = parseInboxListFilter(searchParams.get(INBOX_FILTER_PARAM));

  const setListFilter = useCallback(
    (next: InboxListFilter) => {
      setSearchParams(
        (prev) => {
          const params = new URLSearchParams(prev);
          if (next === "all") params.delete(INBOX_FILTER_PARAM);
          else params.set(INBOX_FILTER_PARAM, next);
          return params;
        },
        { replace: true },
      );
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
  const { messageMatchIds, searching: searchingMessages } = useInboxMessageSearch(searchQuery) as {
    messageMatchIds: Set<string>;
    searching: boolean;
  };

  // ── Derived lists ──────────────────────────────────────────────
  const { active: activeConversations, closed: closedConversations } = useMemo(
    () => splitByClosed(conversations),
    [conversations],
  );
  const filterCounts = useMemo(
    () => countInboxFilters(activeConversations, closedConversations),
    [activeConversations, closedConversations],
  );
  const filteredConversations = useMemo(
    () => filterInboxConversations(listFilter, activeConversations, closedConversations),
    [listFilter, activeConversations, closedConversations],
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
  // `selecting` is the mode; `selectedIds` the chats picked in it. Both are
  // cleared whenever the view or search mode changes, so a hidden row can
  // never be closed by a selection the staff member can no longer see.
  const [selecting, setSelecting] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());
  useEffect(() => {
    setSelecting(false);
    setSelectedIds(new Set());
  }, [listFilter, isSearching]);

  // A read update can remove a chat from Unread during a bulk selection.
  // Never mark a hidden chat as done alongside the remaining visible ones.
  useEffect(() => {
    if (listFilter !== "unread" || !selecting) return;
    const visible = new Set(displayedConversations.map(({ id }) => id));
    setSelectedIds((prev) => {
      const remaining = [...prev].filter((id) => visible.has(id));
      return remaining.length === prev.size ? prev : new Set(remaining);
    });
  }, [displayedConversations, listFilter, selecting]);

  const toggleSelect = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);
  // Long-press starts the mode with that chat picked; "Select chats" starts
  // it with none.
  const startSelecting = useCallback((id?: string) => {
    setSelecting(true);
    setSelectedIds(id ? new Set([id]) : new Set());
  }, []);
  const clearSelection = useCallback(() => {
    setSelecting(false);
    setSelectedIds(new Set());
  }, []);

  return {
    listFilter,
    setListFilter,
    searchQuery,
    setSearchQuery,
    clearSearch,
    trimmedQuery,
    isSearching,
    searchingMessages,
    activeConversations,
    closedConversations,
    filteredConversations,
    displayedConversations,
    filterCounts,
    conversationSummary,
    selecting,
    selectedIds,
    startSelecting,
    toggleSelect,
    clearSelection,
  };
}

export type InboxListState = ReturnType<typeof useInboxListState>;
