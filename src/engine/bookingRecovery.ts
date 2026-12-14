import { HANDLED_RESCHEDULE_CODES } from "./confirmFailure";
import { BOOKING_STATUS } from "../constants/salon";

export interface PendingBooking {
  humanId: string;
  date: string;
  sentAt: number;
  lines: { dogId: string; slot: string; service: string }[];
}

// Persist only the fields needed to check the appointment. Inputs also carry size and group hints.
export function captureBooking(humanId: string, date: string, inputs: PendingBooking["lines"]): PendingBooking {
  return {
    humanId, date, sentAt: Date.now(),
    lines: inputs.map(({ dogId, slot, service }) => ({ dogId, slot, service })),
  };
}

export function completeBookingIds(ids: string[], expected: number) {
  return ids.length === expected && new Set(ids).size === expected &&
    ids.every(id => typeof id === "string" && id.trim().length > 0);
}

// A transport code or gateway failure alone cannot establish a rejected transaction.
export function knownBookingRefusal(code?: string) {
  return HANDLED_RESCHEDULE_CODES.includes(code ?? "") ||
    /^(P0001|22[A-Z0-9]{3}|23[A-Z0-9]{3}|42501|42704|28000)$/.test(code ?? "");
}

export interface RecoveryRow {
  id: string;
  dog_id: string;
  booking_date: string;
  group_id: string | null;
  created_at: string | null;
  slot: string;
  service: string;
  status: string;
}

export function pendingBooking(state: unknown, humanId: string): PendingBooking | null {
  const p = (state as { pendingBooking?: PendingBooking } | null)?.pendingBooking;
  if (!p || p.humanId !== humanId || !Number.isSafeInteger(p.sentAt) || p.sentAt <= 0 ||
      typeof p.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(p.date) ||
      !Array.isArray(p.lines) || !p.lines.length || p.lines.length > 4 ||
      !p.lines.every(line => line && typeof line.dogId === "string" && line.dogId.trim() &&
        typeof line.slot === "string" && /^\d\d:\d\d$/.test(line.slot) &&
        typeof line.service === "string" && line.service.trim()) ||
      new Set(p.lines.map(line => line.dogId)).size !== p.lines.length) return null;
  return p;
}

export function recoverBooking(p: PendingBooking, rows: RecoveryRow[]) {
  const day = rows.filter(row => row.booking_date === p.date);
  const found: RecoveryRow[] = [];
  for (const line of p.lines) {
    const matches = day.filter(row => row.dog_id === line.dogId &&
      (row.slot === line.slot || row.slot === line.slot + ":00") &&
      row.status !== BOOKING_STATUS.CANCELLED && row.status !== BOOKING_STATUS.NO_SHOW);
    const row = matches[0];
    if (matches.length !== 1 || row.status !== BOOKING_STATUS.BOOKED || row.service !== line.service ||
        typeof row.id !== "string" || !row.id.trim() || !row.created_at) return null;
    const age = Date.parse(row.created_at) - p.sentAt;
    if (!Number.isFinite(age) || age < 0 || age > 300_000) return null;
    found.push(row);
  }
  const ids = found.map(row => row.id);
  if (!ids.length || !completeBookingIds(ids, p.lines.length)) return null;
  const group = found[0].group_id;
  if (ids.length === 1) return group === null ? ids : null;
  return group?.trim() && found.every(row => row.group_id === group) &&
    day.filter(row => row.group_id === group).length === ids.length ? ids : null;
}
