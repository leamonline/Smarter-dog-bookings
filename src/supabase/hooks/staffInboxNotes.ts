import { supabase } from "../client";

// Save only the field staff saw. A concurrent edit or ownership change
// matches no rows, so single() fails instead of overwriting another edit.
export async function saveInboxNotes(humanId: string, dogId: string | null, version: string | null, notes: string) {
  if (!supabase) throw new Error("Not connected");
  if (dogId !== null) {
    const row = supabase.from("dogs").update({ groom_notes: notes })
      .eq("human_id", humanId).eq("id", dogId).is("archived_at", null);
    const match = version === null ? row.is("updated_at", null) : row.eq("updated_at", version);
    const { data, error } = await match.select("groom_notes, updated_at").single();
    if (error) throw error;
    return { value: data.groom_notes ?? "", updatedAt: data.updated_at };
  }
  const row = supabase.from("humans").update({ notes }).eq("id", humanId);
  const match = version === null ? row.is("updated_at", null) : row.eq("updated_at", version);
  const { data, error } = await match.select("notes, updated_at").single();
  if (error) throw error;
  return { value: data.notes ?? "", updatedAt: data.updated_at };
}
