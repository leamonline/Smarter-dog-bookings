import type { DayStackRow } from "../../../../engine/dayStack";

interface ArrivalGroup {
  id: string;
  rows: DayStackRow[];
}

/** The feed already sorts by appointment time. Keep each household at its first row. */
export function groupArrivals(rows: DayStackRow[]): ArrivalGroup[] {
  const groups: ArrivalGroup[] = [];
  const households = new Map<string, ArrivalGroup>();

  for (const row of rows) {
    const { _ownerId } = row.booking;
    const key = _ownerId && row.time && Number.isFinite(row.sortMinutes)
      ? JSON.stringify([_ownerId, row.sortMinutes])
      : null;
    const existing = key ? households.get(key) : undefined;
    if (existing) {
      existing.rows.push(row);
    } else {
      const group = { id: row.id, rows: [row] };
      groups.push(group);
      if (key) households.set(key, group);
    }
  }
  return groups;
}
