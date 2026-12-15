import { useCallback, useEffect, useState } from "react";
import { customerSupabase } from "../customerClient";
import { londonDateStr } from "../../engine/londonTime";

export interface Waiting {
  id: string;
  date: string;
  preference: string;
  until?: string | null;
  time?: string;
  services: Record<string, string>;
}

export function useCustomerWaitlist(humanId: string, enabled = true) {
  const [entries, setEntries] = useState<Waiting[]>([]);
  const [failed, setFailed] = useState(false);
  const [version, setVersion] = useState(0);
  const reload = useCallback(() => setVersion((v) => v + 1), []);
  useEffect(() => {
    const client = customerSupabase;
    if (!enabled || !client?.from || !humanId) return;
    let active = true;
    async function load() {
      try {
        const { data, error } = await client!
          .from("waitlist_entries")
          .select(
            "id,target_date,preference,requested_services,offered_until,offered_slots",
          )
          .eq("human_id", humanId)
          .gte("target_date", londonDateStr())
          .order("target_date");
        if (error) throw error;
        if (active) {
          setEntries(
            (data ?? []).map((row) => ({
              id: row.id,
              date: row.target_date,
              preference: row.preference,
              until: row.offered_until,
              time: (row.offered_slots as { slot: string }[] | null)
                ?.map((s) => s.slot)
                .sort()[0],
              services: row.requested_services as Record<string, string>,
            })),
          );
          setFailed(false);
        }
      } catch {
        if (active) setFailed(true);
      }
    }
    void load();
    const timer = setInterval(load, 60000);
    window.addEventListener("focus", reload);
    return () => {
      active = false;
      clearInterval(timer);
      window.removeEventListener("focus", reload);
    };
  }, [enabled, humanId, version, reload]);

  async function change(id: string, preference?: string) {
    if (!customerSupabase) throw new Error("Disconnected");
    const table = customerSupabase.from("waitlist_entries");
    const query = preference ? table.update({ preference }) : table.delete();
    const { error } = await query
      .eq("human_id", humanId)
      .eq("id", id)
      .select("id")
      .single();
    if (error) throw error;
    reload();
  }
  return { entries, failed, reload, change };
}
