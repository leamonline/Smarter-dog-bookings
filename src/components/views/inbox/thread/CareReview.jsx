import { useEffect, useRef, useState } from "react";
import { Flag, LockKeyhole, NotebookPen } from "lucide-react";
import { Button, Select, Textarea } from "../../../ui/index.js";
import { approveCare, removeCare } from "../../../../supabase/hooks/useStaffDogCare";
import { appointmentDayLabel } from "../appointment/appointmentDate";
import { suggestedDog } from "./careSuggestion";

export function CareReview({ message, suggestion, dogs, bookings, care, todayStr, latest, onReview, mixed }) {
  const panel = useRef(null);
  const [editing, setEditing] = useState(false);
  useEffect(() => {
    if (!editing) return;
    const frame = requestAnimationFrame(() => panel.current?.scrollIntoView?.({ block: "center" }));
    return () => cancelAnimationFrame(frame);
  }, [editing]);
  const [dismissed, setDismissed] = useState(false);
  const [kind, setKind] = useState(suggestion?.kind ?? "grooming");
  const [body, setBody] = useState(suggestion?.text ?? message.content);
  const [dogId, setDogId] = useState(() => suggestedDog(suggestion?.text ?? message.content, dogs));
  const [scope, setScope] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const dog = dogs.find(item => item.id === dogId);
  const visits = bookings.filter(visit => visit.dogId === dogId);
  const welfare = kind === "welfare";
  const standing = welfare || scope === "standing";
  const visit = visits.find(item => item.id === scope);
  const valid = dog && (standing || visit) && body.trim() && body.length <= 500;
  const saved = care.rows.find(row => row.sourceMessageId === message.id
    && (!mixed || row.kind === suggestion.kind));
  const label = welfare ? "Welfare alert" : "Grooming note";
  const Icon = welfare ? Flag : NotebookPen;

  async function submit() {
    if (busy || (!saved && !valid)) return;
    setBusy(true);
    setError("");
    try {
      if (saved) {
        await removeCare(saved.id);
        setKind(saved.kind);
        setBody(saved.body);
        setDogId(saved.dogId);
        setScope(saved.bookingId ?? "standing");
        setEditing(true);
      } else {
        await approveCare({
          dogId, bookingId: standing ? null : visit.id,
          sourceMessageId: message.id, kind, body: body.trim(),
        });
        setEditing(false);
      }
    } catch {
      setError(saved ? "Couldn’t undo. Try again." : "Couldn’t save. Check the dog and appointment, then try again.");
    } finally {
      setBusy(false);
    }
  }

  if (saved) {
    const savedDog = dogs.find(item => item.id === saved.dogId);
    const booked = bookings.find(item => item.id === saved.bookingId);
    return (
      <div className="flex flex-wrap items-center justify-between gap-x-2 text-sm text-brand-ink">
        <span role="status" className="min-w-0 flex-1 wrap-anywhere">{saved.kind === "welfare" ? "Welfare alert" : "Grooming note"} saved for {savedDog?.name}
          <span className="block text-xs text-ink-muted">{saved.bookingId
          ? booked ? appointmentDayLabel(booked.date, todayStr) + " " + booked.slot + " only" : "One appointment"
          : "All future visits"}</span>
        </span>
        <Button variant="quiet" size="sm" disabled={busy} onClick={submit}>Undo</Button>
        {error && <p role="alert">{error}</p>}
      </div>
    );
  }

  if (!editing && !latest && !suggestion && !dismissed) return null;
  if (!editing) {
    const automatic = suggestion && !dismissed;
    return (
      <Button variant="quiet" size="sm"
        className={!automatic ? "manual-private-note text-ink-muted" : welfare ? "bg-rose-50 text-rose-900" : "text-ink-muted"}
        onClick={() => { onReview?.(); setEditing(true); setDismissed(false); }}>
        <Icon size={16} aria-hidden="true" />
        {automatic ? welfare ? "Review welfare alert" : "Review grooming note" : "Add private note"}
      </Button>
    );
  }

  return (
    <fieldset ref={panel} disabled={busy} aria-label="Review private note" data-private=""
      className={`care-review my-2 grid min-w-0 gap-2 rounded-tile border p-3 text-sm text-brand-ink ${welfare ? "border-rose-300 bg-rose-50" : "border-slate-200 bg-white"}`}>
      <div className="flex flex-wrap items-center justify-between gap-1">
        <strong className="flex items-center gap-2"><Icon size={16} aria-hidden="true" />{label}</strong>
        <span className="flex items-center gap-1 text-xs"><LockKeyhole size={13} aria-hidden="true" />Staff only</span>
      </div>
      <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-2">
        <Select aria-label="Dog for note" value={dog?.id ?? ""} className="min-w-0"
          onChange={event => { setDogId(event.target.value); setScope(""); }}>
          <option value="">Pick dog</option>
          {dogs.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
        </Select>
        <Select disabled={mixed} className="min-w-0" aria-label="Note type" value={kind} onChange={event => setKind(event.target.value)}>
          <option value="grooming">Grooming note</option>
          <option value="welfare">Welfare alert</option>
        </Select>
      </div>
      <Textarea aria-label="Edit private note" rows={2} value={body} onChange={event => setBody(event.target.value)} />
      {body.length > 500 && <p role="alert">Shorten the note to 500 characters or fewer.</p>}
      {welfare ? (
        <p>Shown when booking and grooming {dog?.name ?? "this dog"} on all future visits.</p>
      ) : (
        <Select aria-label="Applies to" value={standing ? "standing" : visit?.id ?? ""}
          disabled={!dog} onChange={event => setScope(event.target.value)}>
          <option value="">Choose when this applies</option>
          {visits.map(item => <option key={item.id} value={item.id}>
            {appointmentDayLabel(item.date, todayStr)} · {item.slot} only
          </option>)}
          <option value="standing">All future visits</option>
        </Select>
      )}
      {care.failed && <div role="alert">Couldn’t check saved notes. <Button variant="quiet" onClick={care.retry}>Retry</Button></div>}
      {error && <p role="alert">{error}</p>}
      <div className="flex flex-wrap items-center justify-end gap-1">
        <Button variant="quiet" onClick={() => { setEditing(false); setDismissed(true); setError(""); }}>Dismiss</Button>
        <Button disabled={!valid || care.failed || care.loading} onClick={submit}>Approve &amp; save</Button>
      </div>
    </fieldset>
  );
}
