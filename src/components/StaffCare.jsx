import { useState } from "react";
import { Flag, LockKeyhole } from "lucide-react";
import { Button } from "./ui/Button.jsx";
import { careFor, removeCare, useStaffDogCare } from "../supabase/hooks/useStaffDogCare";

export function StaffCare({ dogId, bookingId, manage = false }) {
  const care = useStaffDogCare([dogId]);
  return <CareList care={care} dogId={dogId} bookingId={bookingId} manage={manage} />;
}

export function CareList({ care, dogId, bookingId, name, manage = false }) {
  const [confirm, setConfirm] = useState(null);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const rows = careFor(care.rows, dogId, bookingId);
  if (!rows.length && !care.failed) return null;

  async function remove(id) {
    setBusy(true);
    try {
      await removeCare(id);
      setConfirm(null);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="my-2 grid min-w-0 gap-2 text-sm">
      {name && <strong>{name}</strong>}
      {care.failed && <div role="alert">Couldn’t check private notes and alerts.
        <Button variant="quiet" size="sm" onClick={care.retry}>Retry</Button>
      </div>}
      {rows.sort((a, b) => Number(b.kind === "welfare") - Number(a.kind === "welfare")).map(row => {
        const welfare = row.kind === "welfare";
        return (
          <div key={row.id} className={`rounded-tile border p-2 ${welfare ? "border-rose-300 bg-rose-50 text-rose-900" : "border-slate-200 bg-brand-paper text-brand-ink"}`}>
            <strong className="flex items-center gap-1 text-xs">
              {welfare ? <Flag size={15} aria-hidden="true" /> : <LockKeyhole size={14} aria-hidden="true" />}
              {welfare ? "Welfare alert" : row.bookingId ? "This appointment only" : "All future visits"} · Staff only
            </strong>
            <div className="wrap-anywhere whitespace-pre-wrap">{row.body}</div>
            {manage && row.bookingId == null && (confirm === row.id ? (
              <div>
                <p>Remove this {welfare ? "alert" : "note"} from all future visits?</p>
                <Button variant="danger" size="sm" disabled={busy} onClick={() => remove(row.id)}>Yes, remove</Button>
                <Button variant="quiet" size="sm" disabled={busy} onClick={() => setConfirm(null)}>Cancel</Button>
                {failed && <p role="alert">Couldn’t remove it. Try again.</p>}
              </div>
            ) : <Button variant="quiet" size="sm" onClick={() => { setConfirm(row.id); setFailed(false); }}>Remove</Button>)}
          </div>
        );
      })}
    </div>
  );
}
