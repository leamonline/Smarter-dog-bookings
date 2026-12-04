import { describe, expect, it } from "vitest";
import { staffBookingNoteText, staffBookingNotes, type LinkedBookingRow } from "./staffBookingNotes";

function row(overrides: Partial<LinkedBookingRow>): LinkedBookingRow {
  return {
    id: "b1",
    booking_date: "2026-12-07",
    slot: "09:00",
    dog_id: "luna",
    dog_name_snapshot: "Luna",
    status: "Booked",
    source: null,
    created_at: "2026-12-04T10:15:02.000Z",
    created_by_name: "Sam",
    created_by_role: "staff",
    ...overrides,
  };
}

describe("staffBookingNotes", () => {
  it("makes one note for the dogs saved in one go", () => {
    const notes = staffBookingNotes(
      [
        row({ id: "b1", dog_id: "luna" }),
        row({ id: "b2", dog_id: "biscuit", dog_name_snapshot: "Biscuit", created_at: "2026-12-04T10:15:03.000Z" }),
      ],
      [],
      { luna: "Luna", biscuit: "Biscuit" },
    );
    expect(notes).toHaveLength(1);
    expect(staffBookingNoteText(notes[0])).toBe("Booked Luna + Biscuit for Mon 7 Dec 09:00, by Sam");
    expect(notes[0].at).toBe("2026-12-04T10:15:02.000Z");
    expect(notes[0].allCancelled).toBe(false);
  });

  it("leaves out bookings the WhatsApp assistant made", () => {
    const notes = staffBookingNotes(
      [
        row({ id: "applied" }),
        row({ id: "ai", source: "whatsapp_ai_auto", created_by_role: "ai" }),
        row({ id: "customer", created_by_role: "customer" }),
      ],
      [{ applied_booking_id: "applied" }],
    );
    expect(notes).toEqual([]);
  });

  it("counts the further dates of a repeat booking", () => {
    const notes = staffBookingNotes(
      [
        row({ id: "b1", booking_date: "2026-12-07" }),
        row({ id: "b2", booking_date: "2027-01-04" }),
        row({ id: "b3", booking_date: "2027-02-01" }),
      ],
      [],
    );
    expect(staffBookingNoteText(notes[0])).toBe("Booked Luna for Mon 7 Dec 09:00 and 2 more dates, by Sam");
  });

  it("keeps separate saves as separate notes, oldest first", () => {
    const notes = staffBookingNotes(
      [
        row({ id: "later", created_at: "2026-12-05T09:00:00.000Z", booking_date: "2026-12-14" }),
        row({ id: "earlier" }),
      ],
      [],
    );
    expect(notes.map((note) => note.bookingId)).toEqual(["earlier", "later"]);
  });

  it("marks a note whose bookings were all cancelled since", () => {
    const [note] = staffBookingNotes([row({ status: "Cancelled" })], []);
    expect(note.allCancelled).toBe(true);
  });

  it("falls back to the saved dog name, then to 'a dog'", () => {
    const [note] = staffBookingNotes(
      [row({ dog_id: "x", dog_name_snapshot: null, created_by_name: null })],
      [],
    );
    expect(staffBookingNoteText(note)).toBe("Booked a dog for Mon 7 Dec 09:00");
  });
});
