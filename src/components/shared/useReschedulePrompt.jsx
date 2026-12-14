import { useCallback, useEffect, useId, useRef, useState } from "react";
import { Send } from "lucide-react";
import { AccessibleModal, Button } from "../ui";

// Ask before the write. A queued update can be sent by the recovery worker
// even if the browser never calls the sender.
export function useReschedulePrompt() {
  const titleId = useId();
  const [details, setDetails] = useState(null);
  const pending = useRef(null);
  const ask = useCallback((details) => new Promise((resolve) => {
    if (pending.current) return resolve(null);
    pending.current = resolve;
    setDetails(details);
  }), []);
  useEffect(() => () => {
    pending.current?.(null);
    pending.current = null;
  }, []);

  function choose(answer) {
    pending.current?.(answer);
    pending.current = null;
    setDetails(null);
  }

  const day = details?.date && new Date(details.date + "T12:00:00").toLocaleDateString("en-GB", {
    weekday: "short", day: "numeric", month: "short", year: "numeric",
  });
  const prompt = details && (
    <AccessibleModal titleId={titleId} onClose={() => choose(null)} zIndex={1200}
      className="mx-4 w-full max-w-sm rounded-card bg-white p-5 shadow-xl">
      <h2 id={titleId} className="text-lg font-bold text-slate-900">Message the customer?</h2>
      <p className="mt-2 mb-4 text-sm text-slate-700">
        {day ? <>Let the customer know {details.dogName ? `${details.dogName}’s` : "the"} appointment is moving to <strong>{day} at {details.slot}</strong>?</>
          : "Let the customer know their requested appointment change has been approved?"}
      </p>
      <div className="flex flex-col gap-2">
        <Button type="button" variant="primary" onClick={() => choose(true)}>
          <Send size={16} aria-hidden="true" />{day ? "Move and send message" : "Approve and send message"}
        </Button>
        <Button type="button" variant="ghost" onClick={() => choose(false)}>
          {day ? "Move only" : "Approve only"}
        </Button>
        <Button type="button" variant="ghost" onClick={() => choose(null)}>Go back</Button>
      </div>
    </AccessibleModal>
  );
  return { ask, prompt };
}
