import { useCallback, useEffect, useState } from "react";
import { readReceipts, type CheckoutReceipt } from "../../engine/checkoutReceipts";
import { supabase } from "../client";
import { listenForTerminalChanges } from "./useTerminalReviews";
import { registerResume } from "../refreshOnResume";

type Result = { start: string; end: string; revision: number; changes: unknown; rows: CheckoutReceipt[] | null };

/** A date can have receipts even when there are no appointments in the loaded week. */
export function useCheckoutReceipts(start: string, end: string, changes: unknown) {
  const [result, setResult] = useState<Result>();
  const [revision, setRevision] = useState(0);
  const refresh = useCallback(() => setRevision(v => v + 1), []);
  useEffect(() => registerResume(refresh), [refresh]);
  useEffect(() => listenForTerminalChanges(refresh), [refresh]);
  useEffect(() => {
    const client = supabase;
    if (!client) return;
    const controller = new AbortController();
    const { signal } = controller;
    const finish = (rows: CheckoutReceipt[] | null) => {
      if (!signal.aborted) setResult({ start, end, changes, revision, rows });
    };
    async function load() {
      if (!client) return;
      try {
        const { data, error } = await client.rpc("staff_checkout_receipts", {
          p_start: start, p_end: end,
        }).abortSignal(signal);
        finish(error ? null : readReceipts(data, start, end));
      } catch {
        finish(null);
      }
    }
    void load();
    return () => controller.abort();
  }, [start, end, revision, changes]);
  const current = result && result.start === start && result.end === end
    && result.revision === revision && result.changes === changes ? result : null;
  return { connected: Boolean(supabase), rows: current?.rows, refresh };
}
