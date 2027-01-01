import { useDepositTransferCheck } from "../../hooks/useDepositTransferCheck";

type Props = { todo: { id: string; kind: string; text: string } };

export function DepositReviewTodo({ todo }: Props) {
  const { checked, setChecked, busy, result, final, needsCheck, submit } =
    useDepositTransferCheck(todo.id, todo.kind);
  return (
    <div className="space-y-2 py-1 text-xs text-slate-800">
      <p className="font-semibold">{todo.text}</p>
      {needsCheck && !result && <>
        <p>If paid, record the receipt on the booking. If unsure, keep the slot and refer to a manager.</p>
        <label className="flex items-start gap-2">
          <input type="checkbox" checked={checked} disabled={busy}
            onChange={e => setChecked(e.target.checked)} />
          I checked the bank statement and reference just now. No payment was received.
        </label>
        <button type="button" disabled={!checked || busy} onClick={submit}
          className="rounded-md bg-brand-ink px-3 py-2 text-white disabled:opacity-50">
          {final ? "Recheck and release only if unpaid" : "Recheck and request one reminder"}
        </button>
      </>}
      {result && <p role="status">{result}</p>}
    </div>
  );
}
