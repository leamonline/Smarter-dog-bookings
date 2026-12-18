// Pure helpers for showing staff who is on the waitlist.

export interface WaitlistPersonLike {
  human_id?: string | null;
  preference?: string | null;
  offered_until?: string | null;
  humans?: { id?: string | null; name?: string | null; surname?: string | null } | null;
}

/** "Ada Lovelace", or a neutral label when the owner record has gone. */
export function waitlistPersonName(entry: WaitlistPersonLike): string {
  const name = [entry.humans?.name, entry.humans?.surname]
    .map((part) => (part || "").trim())
    .filter(Boolean)
    .join(" ");
  return name || "Customer";
}

export function waitlistPersonId(entry: WaitlistPersonLike): string | null {
  return entry.humans?.id || entry.human_id || null;
}

/**
 * Does a freed slot suit this person's time preference? Mirrors the
 * waitlist-offers Edge Function: Morning means a drop-off before 12:00,
 * Afternoon 12:00 or later, and Any time (or no preference) fits every slot.
 * With no slot known, everyone fits.
 */
export function preferenceFitsSlot(preference: string | null | undefined, slot: string | null | undefined): boolean {
  if (!slot || !preference || preference === "Any time") return true;
  if (preference === "Morning") return slot < "12:00";
  if (preference === "Afternoon") return slot >= "12:00";
  return true;
}

/** "Offer held until 10:15" while an automatic offer is live, else null. */
export function liveOfferLabel(entry: WaitlistPersonLike, now: Date = new Date()): string | null {
  if (!entry.offered_until) return null;
  const until = Date.parse(entry.offered_until);
  if (!Number.isFinite(until) || until <= now.getTime()) return null;
  const time = new Date(until).toLocaleTimeString("en-GB", {
    timeZone: "Europe/London",
    hour: "2-digit",
    minute: "2-digit",
  });
  return `Offer held until ${time}`;
}

/**
 * Days after `fromDateStr` that have people waiting, soonest first, leaving
 * out `excludeDateStr` (the day already on screen).
 */
export function upcomingWaitlistDays(
  counts: Record<string, number>,
  fromDateStr: string,
  excludeDateStr: string,
  limit = 4,
): { dateStr: string; count: number }[] {
  return Object.entries(counts)
    .filter(([dateStr, count]) => count > 0 && dateStr >= fromDateStr && dateStr !== excludeDateStr)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(0, limit)
    .map(([dateStr, count]) => ({ dateStr, count }));
}
