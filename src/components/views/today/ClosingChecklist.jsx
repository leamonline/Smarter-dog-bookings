import { lazy, Suspense, useState } from "react";
import { CheckCircle2, ChevronRight } from "lucide-react";
import { useTodos } from "../../../supabase/hooks/useTodos";
import { Button } from "../../ui/Button.jsx";
import { LoadingSpinner } from "../../ui/LoadingSpinner.jsx";
import { ToggleChip } from "../../ui/ToggleChip.jsx";

const TodoModal = lazy(() => import("../../modals/TodoModal.jsx").then(({ TodoModal }) => ({ default: TodoModal })));

export function ClosingChecklist({
  reasons, activeReason, onSelectReason, excluded, rearrange, missingSizes,
  onOpenClosureVisit, otherWork = false,
}) {
  const { todos, loading, error } = useTodos();
  const [showTodos, setShowTodos] = useState(false);
  const open = todos.filter((todo) => !todo.done).length;
  const tasks = reasons ? [
    ["outstanding", "outstanding payment", "outstanding payments"],
    ["here", "uncollected dog", "uncollected dogs"],
    ["waiting", "waiting for collection", "waiting for collection"],
    ["expected", "arrival to resolve", "arrivals to resolve"],
    ["failed", "booking with failed messages", "bookings with failed messages"],
  ].filter(([reason]) => {
    if (reason === "expected" && rearrange) return false;
    if (reason === "here" && reasons.here.length === reasons.waiting.length) return false;
    return reasons[reason].length > 0;
  }) : [];
  const clear = !tasks.length && !excluded && !rearrange && !missingSizes && !open && !loading && !error;

  if (clear && otherWork && !showTodos) return null;

  return (
    <section aria-label="End of day checklist" className="px-4 py-3 text-sm text-brand-ink">
      <h2 className="font-bold">End of day checklist</h2>
      {clear ? (
        <p className="mt-2 flex items-center gap-2 font-semibold text-brand-teal-text">
          <CheckCircle2 size={18} aria-hidden="true" /> All caught up
        </p>
      ) : (
        <ul className="mt-1 divide-y divide-brand-paper-line">
          {tasks.map(([reason, one, many]) => {
            const active = reason === activeReason;
            const count = reasons[reason].length;
            const label = count === 1 ? one : many;
            return (
              <li key={reason}>
                <ToggleChip
                  tone="ink"
                  pressed={active}
                  aria-label={`${active ? "Stop highlighting" : "Highlight"} ${count} ${label}`}
                  onClick={() => onSelectReason(active ? null : reason)}
                  className="min-h-11! w-full rounded-control! border-transparent! text-left text-sm! whitespace-normal!"
                >
                  <strong className="tabular-nums">{count}</strong> {label}
                  <ChevronRight size={16} aria-hidden="true" className="ml-auto" />
                </ToggleChip>
              </li>
            );
          })}
          {excluded > 0 && <li className="py-2">Fix booking statuses ({excluded})</li>}
          {rearrange > 0 && <li className="py-2">Rearrange closed-day bookings ({rearrange})</li>}
          {missingSizes > 0 && <li className="py-2">Record missing dog sizes ({missingSizes})</li>}
          {loading && <li className="py-2" role="status">Checking tasks…</li>}
          {error && <li className="py-2 text-brand-coral-text" role="alert">Couldn’t check the to-do list.</li>}
          {open > 0 && (
            <li>
              <Button variant="quiet" fullWidth className="min-h-11 justify-start! rounded-control! px-3!" onClick={() => setShowTodos(true)}>
                {open} unresolved {open === 1 ? "task" : "tasks"}
                <ChevronRight size={16} aria-hidden="true" className="ml-auto" />
              </Button>
            </li>
          )}
        </ul>
      )}
      {showTodos && (
        <Suspense fallback={<LoadingSpinner />}>
          <TodoModal onClose={() => setShowTodos(false)} onOpenClosureVisit={onOpenClosureVisit} />
        </Suspense>
      )}
    </section>
  );
}
