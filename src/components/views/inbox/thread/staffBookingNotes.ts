/**
 * staffBookingNotes — the staff-only lines a thread shows for bookings saved
 * from it with Book from Inbox ("Booked Luna + Biscuit for Mon 8 Dec 09:00,
 * by Sam").
 *
 * Read-only: built from bookings.whatsapp_conversation_id. Nothing is sent to
 * the customer and nothing is stored for the note itself. Bookings the
 * WhatsApp assistant made are left out, because the thread already shows its
 * own "Booking created" card for those.
 */
import { BOOKING_STATUS } from "../../../../constants/salon";

export interface LinkedBookingRow {
  id: string;
  /** One save of one date: the staff RPC makes one visit per owner per call. */
  visit_id?: string | null;
  booking_date: string;
  slot: string;
  dog_id: string | null;
  dog_name_snapshot?: string | null;
  status?: string | null;
  source?: string | null;
  created_at?: string | null;
  created_by_name?: string | null;
  created_by_role?: string | null;
}

interface AppliedAction {
  applied_booking_id?: string | null;
}

export interface StaffBookingNote {
  key: string;
  /** When the booking was saved: where the note sits in the thread. */
  at: string;
  dogNames: string[];
  dateStr: string;
  slot: string;
  byName: string | null;
  allCancelled: boolean;
  bookingId: string;
}

// One note per save. Every row a save writes for a date shares a visit
// (create_staff_booking_group makes one per owner per call, and a single
// insert gets its own), so separate saves never merge, even a minute apart.
// A repeat booking saves each date separately and so shows one note per date.
// A dog moved to another time the same day keeps its visit, so the slot is
// part of the key: each note states one true time for every dog it names.
function batchKey(row: LinkedBookingRow): string {
  return `${row.visit_id || `row:${row.id}`}|${row.slot}`;
}

export function staffBookingNotes(
  rows: LinkedBookingRow[] | null | undefined,
  bookingActions: AppliedAction[] | null | undefined,
  dogNamesById: Record<string, string> | null | undefined = {},
): StaffBookingNote[] {
  const fromAssistant = new Set(
    (bookingActions || [])
      .map((action) => action?.applied_booking_id)
      .filter((id): id is string => Boolean(id)),
  );
  const staffRows = (rows || []).filter(
    (row) =>
      row?.id &&
      row.created_by_role === "staff" &&
      !fromAssistant.has(row.id) &&
      !String(row.source || "").startsWith("whatsapp_ai"),
  );

  const batches = new Map<string, LinkedBookingRow[]>();
  for (const row of staffRows) {
    const key = batchKey(row);
    if (!batches.has(key)) batches.set(key, []);
    batches.get(key)?.push(row);
  }

  const notes: StaffBookingNote[] = [];
  for (const [key, group] of batches) {
    const ordered = [...group].sort((a, b) => a.slot.localeCompare(b.slot));
    const first = ordered[0];
    const dogNames = [
      ...new Set(
        ordered.map(
          (row) =>
            (row.dog_id && dogNamesById?.[row.dog_id]) ||
            String(row.dog_name_snapshot || "").trim() ||
            "a dog",
        ),
      ),
    ];
    const earliestSaved = group
      .map((row) => row.created_at || "")
      .sort()[0];
    notes.push({
      key: `staff-booked-${key}`,
      at: earliestSaved,
      dogNames,
      dateStr: first.booking_date,
      slot: first.slot,
      byName: first.created_by_name || null,
      allCancelled: group.every((row) => row.status === BOOKING_STATUS.CANCELLED),
      bookingId: first.id,
    });
  }
  return notes.sort((a, b) => a.at.localeCompare(b.at));
}

function formatDate(dateStr: string): string {
  const date = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
}

function joinNames(names: string[]): string {
  if (names.length <= 1) return names[0] || "a dog";
  return `${names.slice(0, -1).join(", ")} + ${names[names.length - 1]}`;
}

/** The note's wording, e.g. "Booked Luna + Biscuit for Mon 8 Dec 09:00, by Sam". */
export function staffBookingNoteText(note: StaffBookingNote): string {
  const when = `${formatDate(note.dateStr)} ${note.slot}`.trim();
  const by = note.byName ? `, by ${note.byName}` : "";
  return `Booked ${joinNames(note.dogNames)} for ${when}${by}`;
}
