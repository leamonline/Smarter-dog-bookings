import { describe, expect, it, vi } from "vitest";
import { saveInboxNotes } from "./staffInboxNotes";

type Row = Record<string, string | null>;
const tables = vi.hoisted(() => ({} as Record<string, Row[]>));

vi.mock("../client", () => ({
  supabase: {
    from(table: string) {
      let rows = tables[table];
      let patch: Row;
      return {
        update(values: Row) { patch = values; return this; },
        eq(key: string, value: string | null) {
          rows = rows.filter(row => row[key] === value);
          return this;
        },
        is(key: string, value: null) { return this.eq(key, value); },
        select() { return this; },
        single() {
          if (rows.length !== 1) return { error: new Error("No matching row") };
          return { data: Object.assign(rows[0], patch) };
        },
      };
    },
  },
}));

describe("staff Inbox profile notes", () => {
  it("updates the selected dog and customer separately", async () => {
    const dog = { id: "a", human_id: "h", archived_at: null, updated_at: null, groom_notes: null };
    tables.dogs = [dog, { ...dog, id: "b" }];
    tables.humans = [{ id: "h", notes: "Original", updated_at: "v1" }];
    await saveInboxNotes("h", "b", null, "Trim ears");
    expect(tables.dogs).toEqual([dog, { ...dog, id: "b", groom_notes: "Trim ears" }]);
    expect(tables.humans[0].notes).toBe("Original");
    await saveInboxNotes("h", null, "v1", "");
    expect(tables.humans[0]).toEqual({ id: "h", notes: "", updated_at: "v1" });
  });

  it("leaves changed, reassigned and archived records alone", async () => {
    tables.dogs = [{ id: "a", human_id: "h", archived_at: null, updated_at: "v2", groom_notes: "Keep" }];
    await expect(saveInboxNotes("h", "a", "v1", "Overwrite")).rejects.toThrow();
    await expect(saveInboxNotes("other", "a", "v2", "Overwrite")).rejects.toThrow();
    tables.dogs[0].archived_at = "today";
    await expect(saveInboxNotes("h", "a", "v2", "Overwrite")).rejects.toThrow();
    expect(tables.dogs[0].groom_notes).toBe("Keep");
  });
});
