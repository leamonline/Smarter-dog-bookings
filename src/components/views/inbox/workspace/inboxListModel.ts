/**
 * inboxListModel — the pure half of the inbox conversation list (Debt 10).
 *
 * The list views, their counts, the filtered / searched lists and the
 * summary line were inline in InboxWorkspaceController.jsx; they are pure
 * functions of the conversation rows, so they live here with unit tests and
 * the controller composes them through useInboxListState.
 */
import { displayName } from "../helpers.js";
import { sortByLastMessage } from "./inboxListGrouping";

/** Unread is a subset of Inbox. Done contains only closed chats. */
export const INBOX_LIST_FILTERS = ["all", "unread", "done"] as const;

export type InboxListFilter = (typeof INBOX_LIST_FILTERS)[number];

/** Labels used by the summary line and the empty state. */
export const INBOX_FILTER_LABELS: Record<InboxListFilter, string> = {
  all: "open conversations",
  unread: "unread conversations",
  done: "closed conversations",
};

/** The list-row fields the modes read (a structural subset of the
 *  useWhatsAppInbox conversation row). */
export interface InboxListConversation {
  id: string;
  closed_at?: string | null;
  unread_count?: number | null;
  phone_e164?: string | null;
  last_message_at?: string | null;
  last_inbound_at?: string | null;
  last_outbound_at?: string | null;
  last_customer_text?: string | null;
  notes?: string | null;
  humans?: { name?: string | null; surname?: string | null } | null;
}

/** Missing or retired filters default to Inbox. */
export function parseInboxListFilter(value: string | null | undefined): InboxListFilter {
  return INBOX_LIST_FILTERS.find((filter) => filter === value) ?? "all";
}

/** Split the open and closed piles once so each counter doesn't re-walk the list. */
export function splitByClosed<T extends InboxListConversation>(
  conversations: T[],
): { active: T[]; closed: T[] } {
  const active: T[] = [];
  const closed: T[] = [];
  for (const c of conversations) (c.closed_at ? closed : active).push(c);
  return { active, closed };
}

function isUnread(conversation: InboxListConversation): boolean {
  return (conversation.unread_count ?? 0) > 0;
}

export function countInboxFilters<T extends InboxListConversation>(
  active: T[],
  closed: T[],
): Record<InboxListFilter, number> {
  return { all: active.length, unread: active.filter(isUnread).length, done: closed.length };
}

/** Inbox shows every open chat and Done every closed one, newest last
 *  message first. */
export function filterInboxConversations<T extends InboxListConversation>(
  filter: InboxListFilter,
  active: T[],
  closed: T[],
): T[] {
  if (filter === "unread") return sortByLastMessage(active.filter(isUnread));
  return sortByLastMessage(filter === "done" ? closed : active);
}

/** Search matches the whole inbox (active + closed) on the customer name,
 *  phone, last-message preview and conversation note (instant, client-side),
 *  OR on full message content via `messageMatchIds` from the debounced server
 *  query. Order follows the list's existing recency sort. */
export function searchInboxConversations<T extends InboxListConversation>(
  conversations: T[],
  trimmedQuery: string,
  messageMatchIds: Set<string>,
): T[] {
  if (!trimmedQuery) return [];
  const q = trimmedQuery.toLowerCase();
  return sortByLastMessage(conversations).filter((c) => {
    if (messageMatchIds.has(c.id)) return true;
    const name = displayName(c).toLowerCase();
    const phone = (c.phone_e164 || "").toLowerCase();
    const preview = (c.last_customer_text || "").toLowerCase();
    const note = (c.notes || "").toLowerCase();
    return (
      name.includes(q) ||
      phone.includes(q) ||
      preview.includes(q) ||
      note.includes(q)
    );
  });
}

export interface InboxListSummaryInput {
  isSearching: boolean;
  searchingMessages: boolean;
  trimmedQuery: string;
  displayedCount: number;
  listFilter: InboxListFilter;
  activeCount: number;
  closedCount: number;
  filteredCount?: number;
}

function plural(n: number, noun: string): string {
  return `${n} ${noun}${n === 1 ? "" : "s"}`;
}

/** The one-line status read out to assistive technology. */
export function summariseInboxList({
  isSearching,
  searchingMessages,
  trimmedQuery,
  displayedCount,
  listFilter,
  activeCount,
  closedCount,
}: InboxListSummaryInput): string {
  if (isSearching) {
    return searchingMessages
      ? `Searching all messages for “${trimmedQuery}”…`
      : `${plural(displayedCount, "result")} for “${trimmedQuery}”`;
  }
  if (listFilter === "unread") return plural(displayedCount, "unread conversation");
  if (listFilter === "done") return plural(closedCount, "closed conversation");
  return plural(activeCount, "open conversation");
}
