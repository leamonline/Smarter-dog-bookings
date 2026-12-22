/**
 * inboxListModel — the pure half of the inbox conversation list (Debt 10).
 *
 * The list views, their counts, the filtered / searched lists and the
 * summary line were inline in InboxWorkspaceController.jsx; they are pure
 * functions of the conversation rows, so they live here with unit tests and
 * the controller composes them through useInboxListState.
 */
import { conversationWhatsappStop, type ConversationStopInput } from "../../../../engine/whatsappReenable";
import { unansweredRequestSince, type RequestTail } from "../../../../lib/whatsapp/unansweredRequest";
import { isAwaitingReply, type AwaitingReplyInput } from "../../../../engine/awaitingReply";
import { displayName } from "../helpers.js";
import { sortByLastMessage } from "./inboxListGrouping";

/** Awaiting reply is a subset of Open and matches the navigation badge.
 *  Done contains only closed chats. */
export const INBOX_LIST_FILTERS = ["all", "awaiting", "done"] as const;

export type InboxListFilter = (typeof INBOX_LIST_FILTERS)[number];

/** Labels used by the summary line and the empty state. */
export const INBOX_FILTER_LABELS: Record<InboxListFilter, string> = {
  all: "open conversations",
  awaiting: "conversations awaiting reply",
  done: "closed conversations",
};

/** The list-row fields the modes read (a structural subset of the
 *  useWhatsAppInbox conversation row). */
export interface InboxListConversation extends Omit<ConversationStopInput, "humans">, RequestTail {
  humans?: (ConversationStopInput["humans"] & AwaitingReplyInput["humans"]) | null;
  has_pending_draft?: boolean;
  has_pending_booking_action?: boolean;
  needs_human_review?: boolean;
  id: string;
  unread_count?: number | null;
  last_message_at?: string | null;
  notes?: string | null;
}

/** Missing or retired filters default to Open. */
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
  nowMs: number,
): Record<InboxListFilter, number> {
  return { all: active.length, awaiting: active.filter((c) => isAwaitingReply(c, nowMs)).length, done: closed.length };
}

export const OPEN_MODES = {
  all: "All open",
  needs: "Needs you",
  unread: "Unread",
  review: "AI review",
  failed: "Not sent",
} as const;
export type OpenMode = keyof typeof OPEN_MODES;

function review(c: InboxListConversation) {
  return c.has_pending_draft || c.has_pending_booking_action || c.needs_human_review;
}

function matchesMode(c: InboxListConversation, mode: OpenMode, nowMs: number) {
  if (mode === "all") return true;
  if (mode === "unread") return isUnread(c);
  if (mode === "failed") return c.has_failed_message;
  if (mode === "review") return review(c);
  if (conversationWhatsappStop(c).kind !== "none") return false;
  return isAwaitingReply(c, nowMs) || isUnread(c) || review(c) || c.has_failed_message;
}

export function countOpenModes(active: InboxListConversation[], nowMs: number) {
  return Object.fromEntries(Object.keys(OPEN_MODES).map((mode) =>
    [mode, active.filter((c) => matchesMode(c, mode as OpenMode, nowMs)).length],
  )) as Record<OpenMode, number>;
}

function rank(c: InboxListConversation) {
  return c.has_failed_message ? 0 : c.needs_human_review ? 1 : 2;
}

function waitStart(c: InboxListConversation) {
  const start = unansweredRequestSince(c);
  return start ? Date.parse(start) : Infinity;
}

/** Only Needs you departs from last-message order. */
export function filterInboxConversations<T extends InboxListConversation>(
  filter: InboxListFilter,
  active: T[],
  closed: T[],
  nowMs: number,
  mode: OpenMode = "all",
): T[] {
  if (filter === "awaiting") return sortByLastMessage(active.filter((c) => isAwaitingReply(c, nowMs)));
  if (filter === "done") return sortByLastMessage(closed);
  const rows = sortByLastMessage(active.filter((c) => matchesMode(c, mode, nowMs)));
  // Stable sort keeps recency (then source order) when neither has a known wait.
  if (mode === "needs") rows.sort((a, b) => rank(a) - rank(b) || waitStart(a) - waitStart(b));
  return rows;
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
  if (listFilter === "awaiting") return `${plural(displayedCount, "conversation")} awaiting reply`;
  if (listFilter === "done") return plural(closedCount, "closed conversation");
  return plural(activeCount, "open conversation");
}
