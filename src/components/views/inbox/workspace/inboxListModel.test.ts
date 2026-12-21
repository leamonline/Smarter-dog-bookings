import { describe, expect, it } from "vitest";
import {
  countInboxFilters,
  countOpenModes,
  filterInboxConversations,
  parseInboxListFilter,
  searchInboxConversations,
  splitByClosed,
  summariseInboxList,
  INBOX_LIST_FILTERS,
} from "./inboxListModel";

const NOW = Date.parse("2026-08-12T12:00:00Z");

// "a" is awaiting a reply, "b" has been answered and "c" is closed.
const rows = [
  { id: "a", last_inbound_at: "2026-08-10T10:00:00Z", last_outbound_at: null, unread_count: 2, has_failed_message: false, has_pending_draft: false, phone_e164: "+447700900001", last_customer_text: "Can Rex come Monday?", notes: "", humans: { name: "Sarah", surname: "Jones" } },
  { id: "b", last_inbound_at: "2026-08-10T09:00:00Z", last_outbound_at: "2026-08-10T09:30:00Z", unread_count: 0, has_failed_message: true, has_pending_draft: true, phone_e164: "+447700900002", last_customer_text: "Thanks", notes: "prefers mornings", humans: { name: "Dave", surname: "Smith" } },
  { id: "c", last_inbound_at: "2026-08-01T09:00:00Z", last_outbound_at: null, unread_count: 0, has_failed_message: false, has_pending_draft: false, closed_at: "2026-08-01T10:00:00Z", phone_e164: "+447700900003", last_customer_text: "Bye", notes: "", humans: { name: "Zoe", surname: "Brown" } },
];

describe("parseInboxListFilter", () => {
  it("accepts current views and sends retired filter links to Inbox", () => {
    for (const f of INBOX_LIST_FILTERS) expect(parseInboxListFilter(f)).toBe(f);
    for (const old of ["needs_attention", "awaiting_reply", "failed_sends", "drafts", "snoozed", null, undefined]) {
      expect(parseInboxListFilter(old)).toBe("all");
    }
  });
});

describe("splitByClosed + countInboxFilters", () => {
  it("counts open chats for Inbox and closed chats for Done", () => {
    const { active, closed } = splitByClosed(rows);
    expect(active.map((r) => r.id)).toEqual(["a", "b"]);
    expect(closed.map((r) => r.id)).toEqual(["c"]);
    expect(countInboxFilters(active, closed, NOW)).toEqual({ all: 2, awaiting: 1, done: 1 });
  });
});

describe("filterInboxConversations", () => {
  const { active, closed } = splitByClosed(rows);
  it("returns every open chat for Inbox (including what Needs you held) and closed chats for Done", () => {
    expect(filterInboxConversations("all", active, closed, NOW).map((r) => r.id)).toEqual(["a", "b"]);
    expect(filterInboxConversations("done", active, closed, NOW).map((r) => r.id)).toEqual(["c"]);
  });

  it("keeps unread separate from awaiting reply, excluding closed chats from both", () => {
    const { active, closed } = splitByClosed([
      ...rows,
      { id: "missing" },
      { id: "unknown", unread_count: null },
      { id: "done", unread_count: 1, closed_at: "2026-08-12T10:00:00Z" },
      { id: "new", unread_count: 1, last_message_at: "2026-08-12T10:00:00Z" },
    ]);
    expect(countInboxFilters(active, closed, NOW).awaiting).toBe(1);
    expect(filterInboxConversations("all", active, closed, NOW, "unread").map((r) => r.id)).toEqual(["new", "a"]);
  });

  it("keeps a stopped chat in Inbox", () => {
    const stopped = { ...rows[0], whatsapp_opted_out_at: "2026-08-10T09:00:00Z", has_failed_message: true };
    expect(filterInboxConversations("all", [stopped], [], NOW)).toEqual([stopped]);
  });
});

describe("searchInboxConversations", () => {
  it("matches name, phone, preview, note or a server message hit across the whole inbox", () => {
    const none = new Set<string>();
    expect(searchInboxConversations(rows, "", none)).toEqual([]);
    expect(searchInboxConversations(rows, "sarah", none).map((r) => r.id)).toEqual(["a"]);
    expect(searchInboxConversations(rows, "900003", none).map((r) => r.id)).toEqual(["c"]);
    expect(searchInboxConversations(rows, "rex", none).map((r) => r.id)).toEqual(["a"]);
    expect(searchInboxConversations(rows, "mornings", none).map((r) => r.id)).toEqual(["b"]);
    expect(searchInboxConversations(rows, "zzz", new Set(["b"])).map((r) => r.id)).toEqual(["b"]);
  });
});

describe("summariseInboxList", () => {
  const base = {
    isSearching: false,
    searchingMessages: false,
    trimmedQuery: "",
    displayedCount: 0,
    listFilter: "all" as const,
    activeCount: 2,
    closedCount: 1,
    filteredCount: 2,
  };
  it("describes searching, results, the open list and the closed pile", () => {
    expect(summariseInboxList({ ...base, isSearching: true, searchingMessages: true, trimmedQuery: "rex" }))
      .toBe("Searching all messages for “rex”…");
    expect(summariseInboxList({ ...base, isSearching: true, trimmedQuery: "rex", displayedCount: 1 }))
      .toBe("1 result for “rex”");
    expect(summariseInboxList(base)).toBe("2 open conversations");
    expect(summariseInboxList({ ...base, activeCount: 1 })).toBe("1 open conversation");
    expect(summariseInboxList({ ...base, listFilter: "done" })).toBe("1 closed conversation");
  });
});

it("orders Inbox and Done by the last message, in or out", () => {
  const rows = [
    { id: "wait-new", last_customer_text: "Can I book?", last_inbound_at: "2026-12-09T12:00:00Z" },
    { id: "wait-old", last_customer_text: "Can I book?", last_inbound_at: "2026-12-09T10:00:00Z" },
    { id: "recent", unread_count: 1, last_message_at: "2026-12-09T13:00:00Z" },
    { id: "older", unread_count: 1, last_message_at: "2026-12-09T11:00:00Z" },
    { id: "review", needs_human_review: true },
    { id: "fail", has_failed_message: true },
  ];
  expect(filterInboxConversations("all", rows, [], NOW).map(({ id }) => id))
    .toEqual(["recent", "wait-new", "older", "wait-old", "review", "fail"]);
  expect(filterInboxConversations("done", [], rows, NOW).map(({ id }) => id))
    .toEqual(["recent", "wait-new", "older", "wait-old", "review", "fail"]);
});

it("counts overlapping open queues once and keeps STOP out of reply queues only", () => {
  const { active, closed } = splitByClosed([
    ...rows,
    { ...rows[0], id: "stop", whatsapp_opted_out_at: "2026-08-09", has_failed_message: true },
    { ...rows[2], id: "closed", has_failed_message: true },
    { id: "proposal", has_pending_booking_action: true, has_pending_draft: true },
    { id: "review", needs_human_review: true },
  ]);
  expect(countOpenModes(active, NOW)).toEqual({ all: 5, unread: 2, failed: 2, review: 3, needs: 4 });
  expect(countInboxFilters(active, closed, NOW)).toEqual({ all: 5, awaiting: 1, done: 2 });
  expect(filterInboxConversations("all", active, closed, NOW, "failed").map(c => c.id)).toEqual(["stop", "b"]);
  expect(filterInboxConversations("awaiting", active, closed, NOW).map(c => c.id)).toEqual(["a"]);
});

it("prioritises failure, review, then oldest likely request across days, with stable ties", () => {
  const active = [
    { ...rows[0], id: "thanks", last_customer_text: "thanks" },
    rows[0],
    { ...rows[0], id: "old", last_inbound_at: "2026-08-01T10:00:00Z" },
    { ...rows[0], id: "review", needs_human_review: true },
    { ...rows[1], id: "failure", last_message_at: "2026-08-01T09:00:00Z" },
    { ...rows[0], id: "tie" },
  ];
  expect(filterInboxConversations("all", active, [], NOW, "needs").map(c => c.id))
    .toEqual(["failure", "review", "old", "a", "tie", "thanks"]);
});
