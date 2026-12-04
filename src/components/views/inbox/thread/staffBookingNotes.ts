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
  /** Further dates saved in the same go (a repeat booking). */
  moreDates: number;
  byName: string | null;
  allCancelled: boolean;
  bookingId: string;
}

// Rows saved by one press of Book share a creator and land within a second or
// two of each other. A minute bucket groups them without a stored group id.
function batchKey(row: LinkedBookingRow): string {
  const at = row.created_at ? row.created_at.slice(0, 16) : row.id;
  return `${row.created_by_name || ""}|${at}`;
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
    const ordered = [...group].sort(
      (a, b) => a.booking_date.localeCompare(b.booking_date) || a.slot.localeCompare(b.slot),
    );
    const first = ordered[0];
    const firstDate = ordered.filter((row) => row.booking_date === first.booking_date);
    const dogNames = [
      ...new Set(
        firstDate.map(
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
      moreDates: new Set(ordered.map((row) => row.booking_date)).size - 1,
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
  const more = note.moreDates > 0
    ? ` and ${note.moreDates} more ${note.moreDates === 1 ? "date" : "dates"}`
    : "";
  const by = note.byName ? `, by ${note.byName}` : "";
  return `Booked ${joinNames(note.dogNames)} for ${when}${more}${by}`;
}
