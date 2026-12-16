import { useCallback, useEffect, useState } from "react";
import { registerResume } from "../refreshOnResume";
import { deleteCare, insertCare, readCare, type Care, type CareInput } from "../repositories/staffDogCareRepo";

const listeners = new Set<() => void>();
function refreshCare() {
  for (const refresh of listeners) refresh();
}

export async function approveCare(input: CareInput) {
  try {
    await insertCare(input);
  } finally {
    refreshCare();
  }
}

export async function removeCare(id: string) {
  await deleteCare(id);
  refreshCare();
}

export function careFor(rows: Care[], dogId: string, bookingId?: string) {
  return rows.filter(row => row.dogId === dogId
    && (row.bookingId === null || row.bookingId === bookingId));
}

export function useStaffDogCare(ids: string[]) {
  const key = [...new Set(ids.filter(Boolean))].sort().join(",");
  const [result, setResult] = useState<{ key: string; rows: Care[]; failed: boolean }>();
  const [revision, setRevision] = useState(0);
  const retry = useCallback(() => setRevision(value => value + 1), []);
  useEffect(() => {
    if (!key) return;
    const dogIds = key.split(",");
    let active = true;
    async function load() {
      try {
        const rows = await readCare(dogIds);
        if (active) setResult({ key, rows, failed: false });
      } catch {
        if (active) setResult(prev => ({ key, rows: prev?.key === key ? prev.rows : [], failed: true }));
      }
    }
    listeners.add(retry);
    const unsubscribe = registerResume(retry);
    void load();
    return () => {
      active = false;
      listeners.delete(retry);
      unsubscribe();
    };
  }, [key, revision, retry]);
  return {
    rows: result?.key === key ? result.rows : [],
    failed: result?.key === key && result.failed,
    loading: !!key && result?.key !== key,
    retry,
  };
}
