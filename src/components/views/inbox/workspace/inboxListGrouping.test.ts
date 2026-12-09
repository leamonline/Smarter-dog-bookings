import { describe, expect, it } from "vitest";
import {
  conversationActivityAt,
  dayGroupFor,
  groupConversationsByDay,
  previewPrefix,
  rowTimeLabel,
  sortByLastMessage,
  threadDayLabel,
} from "./inboxListGrouping";

// Wed 9 Dec 2026, 07:10 London (GMT in December).
const NOW = new Date("2026-12-09T07:10:00Z");

describe("conversationActivityAt", () => {
  it("uses the last message in either direction, never the closing time", () => {
    const closedAfterLastMessage = {
      last_message_at: "2026-12-08T15:48:00Z",
      closed_at: "2026-12-09T05:32:00Z",
    };
    expect(conversationActivityAt(closedAfterLastMessage)).toBe("2026-12-08T15:48:00Z");
  });

  it("falls back to the newer of inbound and outbound for rows without last_message_at", () => {
    expect(conversationActivityAt({ last_inbound_at: "2026-12-01T09:00:00Z", last_outbound_at: "2026-12-02T09:00:00Z" }))
      .toBe("2026-12-02T09:00:00Z");
    expect(conversationActivityAt({ last_inbound_at: "2026-12-03T09:00:00Z", last_outbound_at: "2026-12-02T09:00:00Z" }))
      .toBe("2026-12-03T09:00:00Z");
    expect(conversationActivityAt({})).toBeNull();
  });
});

describe("sortByLastMessage", () => {
  it("puts the newest last message first, so a July chat never sits above today's", () => {
    const rows = [
      { id: "july", last_message_at: "2026-07-15T10:00:00Z" },
      { id: "today", last_message_at: "2026-12-09T06:00:00Z" },
      { id: "yesterday", last_message_at: "2026-12-08T15:48:00Z" },
      { id: "none" },
    ];
    expect(sortByLastMessage(rows).map((r) => r.id)).toEqual(["today", "yesterday", "july", "none"]);
  });

  it("keeps the incoming order for ties", () => {
    const at = "2026-12-08T15:00:00Z";
    expect(sortByLastMessage([{ id: "a", last_message_at: at }, { id: "b", last_message_at: at }]).map((r) => r.id))
      .toEqual(["a", "b"]);
  });
});

describe("dayGroupFor and groupConversationsByDay", () => {
  it("labels Today, Yesterday, weekday and date this week, then Earlier", () => {
    expect(dayGroupFor("2026-12-09T00:30:00Z", NOW).label).toBe("Today");
    expect(dayGroupFor("2026-12-08T23:59:00Z", NOW).label).toBe("Yesterday");
    expect(dayGroupFor("2026-12-07T10:00:00Z", NOW).label).toBe("Monday 7 Dec");
    expect(dayGroupFor("2026-12-03T10:00:00Z", NOW).label).toBe("Thursday 3 Dec");
    expect(dayGroupFor("2026-12-02T10:00:00Z", NOW).label).toBe("Earlier");
    expect(dayGroupFor(null, NOW).label).toBe("Earlier");
  });

  it("uses the London calendar day, not UTC", () => {
    // 23:30 UTC on 8 Jul is 00:30 on 9 Jul in London (BST).
    const summer = new Date("2026-07-09T08:00:00Z");
    expect(dayGroupFor("2026-07-08T23:30:00Z", summer).label).toBe("Today");
  });

  it("groups sorted rows under their headings in order", () => {
    const rows = sortByLastMessage([
      { id: "a", last_message_at: "2026-12-09T06:00:00Z" },
      { id: "b", last_message_at: "2026-12-08T15:48:00Z" },
      { id: "c", last_message_at: "2026-12-08T13:05:00Z" },
      { id: "d", last_message_at: "2026-12-07T09:00:00Z" },
      { id: "e", last_message_at: "2026-07-15T09:00:00Z" },
    ]);
    const groups = groupConversationsByDay(rows, NOW);
    expect(groups.map((g) => [g.label, g.items.map((r) => r.id)])).toEqual([
      ["Today", ["a"]],
      ["Yesterday", ["b", "c"]],
      ["Monday 7 Dec", ["d"]],
      ["Earlier", ["e"]],
    ]);
  });
});

describe("rowTimeLabel", () => {
  it("shows a 24-hour London time, or the date under Earlier", () => {
    expect(rowTimeLabel("2026-12-08T15:48:00Z", "yesterday", NOW)).toBe("15:48");
    expect(rowTimeLabel("2026-07-15T09:00:00Z", "earlier", NOW)).toBe("15 Jul");
    expect(rowTimeLabel("2025-11-02T09:00:00Z", "earlier", NOW)).toBe("2 Nov 2025");
    expect(rowTimeLabel(null, "today", NOW)).toBe("");
  });
});

describe("previewPrefix", () => {
  it("starts the preview with You: when the last message went out", () => {
    expect(previewPrefix({ last_message_direction: "outbound" })).toBe("You: ");
    expect(previewPrefix({ last_message_direction: "inbound" })).toBe("");
    expect(previewPrefix({})).toBe("");
  });
});

describe("threadDayLabel", () => {
  it("writes the thread's day dividers", () => {
    expect(threadDayLabel("2026-12-03T18:52:00Z", NOW)).toBe("Thu 3 Dec");
    expect(threadDayLabel("2026-12-08T15:00:00Z", NOW)).toBe("Yesterday · Tue 8 Dec");
    expect(threadDayLabel("2026-12-09T06:00:00Z", NOW)).toBe("Today · Wed 9 Dec");
    expect(threadDayLabel("2025-12-03T10:00:00Z", NOW)).toBe("Wed 3 Dec 2025");
    expect(threadDayLabel(null, NOW)).toBe("");
  });
});
