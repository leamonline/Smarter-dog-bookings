import { supabase } from "../client";

export type CareInput = {
  dogId: string;
  bookingId: string | null;
  sourceMessageId: string;
  kind: "welfare" | "grooming";
  body: string;
};
export type Care = Omit<CareInput, "kind"> & { id: string; kind: string };

// Synthetic demo only. Never cache connected customer records in browser storage.
let demo: Care[] = [];

export async function readCare(dogIds: string[]): Promise<Care[]> {
  if (!supabase) return demo.filter(row => dogIds.includes(row.dogId));
  const { data, error } = await supabase.from("staff_dog_care")
    .select("id,dog_id,booking_id,source_message_id,kind,body")
    .in("dog_id", dogIds).order("created_at", { ascending: false });
  if (error) throw error;
  return data.map(row => ({
    id: row.id,
    dogId: row.dog_id,
    bookingId: row.booking_id,
    sourceMessageId: row.source_message_id,
    kind: row.kind,
    body: row.body,
  }));
}

export async function insertCare(input: CareInput) {
  if (!supabase) {
    if (demo.some(row => row.sourceMessageId === input.sourceMessageId
      && row.dogId === input.dogId && row.kind === input.kind)) throw new Error("Already saved");
    demo = [{ ...input, id: crypto.randomUUID() }, ...demo];
    return;
  }
  const { error } = await supabase.from("staff_dog_care").insert({
    dog_id: input.dogId,
    booking_id: input.bookingId,
    source_message_id: input.sourceMessageId,
    kind: input.kind,
    body: input.body,
  }).select("id").single();
  if (error) throw error;
}

export async function deleteCare(id: string) {
  if (!supabase) {
    demo = demo.filter(row => row.id !== id);
    return;
  }
  const { error } = await supabase.from("staff_dog_care").delete().eq("id", id).select("id").single();
  if (error) throw error;
}
