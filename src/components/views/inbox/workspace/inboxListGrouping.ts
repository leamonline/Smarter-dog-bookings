/**
 * inboxListGrouping — what time a conversation row shows, the order rows sit
 * in, the day headings they sit under, and the "You: " preview prefix.
 *
 * Why this exists. A closed row used to show (and read as) the moment it was
 * closed, not its last message: a chat last messaged at 15:48 on 8 Dec that a
 * member of staff closed at 05:32 on 9 Dec read "05:32", and every chat closed
 * in the same sweep shared that time. The list now shows and sorts by the last
 * message in either direction, whatever the conversation's state.
 *
 * All calendar maths is Europe/London wall-clock, like the rest of the salon.
 */
import { londonDateStr } from "../../../../engine/londonTime";

export interface ActivityFields {
  last_message_at?: string | null;
  last_inbound_at?: string | null;
  last_outbound_at?: string | null;
  last_message_direction?: string | null;
}

/** The last message, in or out. Older rows predating last_message_at fall
 *  back to whichever direction is newer. */
export function conversationActivityAt(c: ActivityFields): string | null {
  if (c.last_message_at) return c.last_message_at;
  const inbound = c.last_inbound_at ? Date.parse(c.last_inbound_at) : NaN;
  const outbound = c.last_outbound_at ? Date.parse(c.last_outbound_at) : NaN;
  if (Number.isNaN(inbound) && Number.isNaN(outbound)) return null;
  if (Number.isNaN(outbound) || inbound >= outbound) return c.last_inbound_at ?? null;
  return c.last_outbound_at ?? null;
}

function activityMs(c: ActivityFields): number {
  const at = conversationActivityAt(c);
  const ms = at ? Date.parse(at) : NaN;
  return Number.isNaN(ms) ? -Infinity : ms;
}

/** Newest last message first; ties keep their incoming order. */
export function sortByLastMessage<T extends ActivityFields>(conversations: readonly T[]): T[] {
  return conversations
    .map((c, index) => ({ c, index, ms: activityMs(c) }))
    .sort((a, b) => b.ms - a.ms || a.index - b.index)
    .map(({ c }) => c);
}

/** "You: " when the last message went out (staff or automated). */
export function previewPrefix(c: ActivityFields): string {
  return c.last_message_direction === "outbound" ? "You: " : "";
}

export type DayGroupKind = "today" | "yesterday" | "week" | "earlier";

export interface DayGroup<T> {
  key: string;
  kind: DayGroupKind;
  label: string;
  items: T[];
}

const DAY_MS = 86_400_000;

function daysBetween(fromDateStr: string, toDateStr: string): number {
  return Math.round((Date.parse(`${toDateStr}T12:00:00Z`) - Date.parse(`${fromDateStr}T12:00:00Z`)) / DAY_MS);
}

function londonWeekdayDate(iso: string): string {
  // "Monday 7 Dec"
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/London",
    weekday: "long",
    day: "numeric",
    month: "short",
  }).formatToParts(new Date(iso));
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return `${get("weekday")} ${get("day")} ${get("month")}`;
}

/** Which heading a timestamp sits under, relative to `now`. */
export function dayGroupFor(iso: string | null, now: Date = new Date()): { key: string; kind: DayGroupKind; label: string } {
  if (!iso || Number.isNaN(Date.parse(iso))) return { key: "earlier", kind: "earlier", label: "Earlier" };
  const day = londonDateStr(new Date(iso));
  const diff = daysBetween(day, londonDateStr(now));
  if (diff <= 0) return { key: "today", kind: "today", label: "Today" };
  if (diff === 1) return { key: "yesterday", kind: "yesterday", label: "Yesterday" };
  if (diff < 7) return { key: day, kind: "week", label: londonWeekdayDate(iso) };
  return { key: "earlier", kind: "earlier", label: "Earlier" };
}

/** Rows grouped under Today / Yesterday / "Monday 7 Dec" / Earlier, in the
 *  order given (call sortByLastMessage first). */
export function groupConversationsByDay<T extends ActivityFields>(
  conversations: readonly T[],
  now: Date = new Date(),
): DayGroup<T>[] {
  const groups: DayGroup<T>[] = [];
  const byKey = new Map<string, DayGroup<T>>();
  for (const c of conversations) {
    const heading = dayGroupFor(conversationActivityAt(c), now);
    let group = byKey.get(heading.key);
    if (!group) {
      group = { ...heading, items: [] };
      byKey.set(heading.key, group);
      groups.push(group);
    }
    group.items.push(c);
  }
  return groups;
}

/** The row's time label: 24-hour time, or the date for rows under Earlier
 *  ("15 Jul", with the year when it is not this year). */
export function rowTimeLabel(iso: string | null, kind: DayGroupKind, now: Date = new Date()): string {
  if (!iso || Number.isNaN(Date.parse(iso))) return "";
  const date = new Date(iso);
  if (kind !== "earlier") {
    return new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", hour: "2-digit", minute: "2-digit", hour12: false }).format(date);
  }
  const sameYear = londonDateStr(date).slice(0, 4) === londonDateStr(now).slice(0, 4);
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/London",
    day: "numeric",
    month: "short",
    ...(sameYear ? {} : { year: "numeric" }),
  }).format(date);
}

/** The thread's day divider: "Thu 3 Dec", "Yesterday · Tue 8 Dec",
 *  "Today · Wed 9 Dec" (with the year when it is not this year). */
export function threadDayLabel(iso: string | null | undefined, now: Date = new Date()): string {
  if (!iso || Number.isNaN(Date.parse(iso))) return "";
  const date = new Date(iso);
  const sameYear = londonDateStr(date).slice(0, 4) === londonDateStr(now).slice(0, 4);
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/London",
    weekday: "short",
    day: "numeric",
    month: "short",
    ...(sameYear ? {} : { year: "numeric" }),
  }).formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  const written = [get("weekday"), get("day"), get("month"), get("year")].filter(Boolean).join(" ");
  const diff = daysBetween(londonDateStr(date), londonDateStr(now));
  if (diff === 0) return `Today · ${written}`;
  if (diff === 1) return `Yesterday · ${written}`;
  return written;
}
