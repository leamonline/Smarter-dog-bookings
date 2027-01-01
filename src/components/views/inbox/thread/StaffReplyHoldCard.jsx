// ============================================================
// src/components/views/inbox/thread/StaffReplyHoldCard.jsx
//
// One held reply, above the composer (#1694). Shows the words, the channel, who
// sent it and when, then three separate facts: our system, the provider and
// delivery. They are never merged into one "sent" label.
//
// Any staff: Stop (before it goes), confirm a receipt the server matched, add a
// note, ask the owner. Owner only: accept the risk when nobody can find out.
// The server checks every one of these again. Wording: engine/staffReplyHold.
// ============================================================

import { useEffect, useId, useRef, useState } from "react";
import { PauseCircle } from "lucide-react";
import { Button, Field, InlineError, Textarea } from "../../../ui";
import {
  HOLD_NOTE_MAX,
  holdAdvice,
  holdAuthor,
  holdChannelName,
  holdEventText,
  holdFacts,
  holdHeadline,
  otherMessagesSince,
  ownerAsked,
  ownerExit,
  ownerExitWarning,
} from "../../../../engine/staffReplyHold";
import { formatDayToken, formatTime } from "../helpers.js";
import { previewMessageText } from "./messageContent";

/** "14:32" today, "Yesterday 14:32" before that. A hold can outlast the day. */
function whenText(iso) {
  const day = formatDayToken(iso);
  return day === "Today" ? formatTime(iso) : `${day} ${formatTime(iso)}`;
}

export function StaffReplyHoldCard({ hold, messages = [], isOwner = false, busy = false, onAction }) {
  const headingId = useId();
  const [panel, setPanel] = useState(null);
  const [words, setWords] = useState("");
  const [error, setError] = useState(null);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const panelRef = useRef(null);
  const exit = ownerExit(hold, nowMs);
  const others = otherMessagesSince(messages, hold);

  // The owner's wait ends while the card is open, so look again at that moment.
  useEffect(() => {
    if (exit !== "too_soon") return undefined;
    const wait = Math.min(Math.max(Date.parse(hold.ownerExitFrom) - Date.now(), 0) + 250, 60_000);
    const timer = window.setTimeout(() => setNowMs(Date.now()), wait);
    return () => window.clearTimeout(timer);
  }, [exit, hold.ownerExitFrom, nowMs]);

  // The card scrolls inside the thread, so bring the whole form into view.
  useEffect(() => {
    if (panel) panelRef.current?.scrollIntoView?.({ block: "nearest" });
  }, [panel]);

  function openPanel(next) {
    setPanel((open) => (open === next ? null : next));
    setWords("");
    setError(null);
  }

  async function run(action, { needsWords = false } = {}) {
    const text = words.trim();
    if (needsWords && !text) {
      setError(action === "acceptRisk" ? "Say why you’re accepting the risk." : "Write a note first.");
      return;
    }
    setError(null);
    const result = await onAction(action, hold, text);
    if (!result?.ok) setError(result?.message ?? "That didn’t save. Try again.");
    else if (!result.closed) openPanel(null);
  }

  const wordsField = (label, hint) => (
    <Field label={label} hint={hint} error={error}>
      <Textarea size="sm" rows={2} maxLength={HOLD_NOTE_MAX} value={words} onChange={(event) => setWords(event.target.value)} />
    </Field>
  );

  return (
    <section aria-labelledby={headingId} className="border-t-2 border-brand-mustard-tint bg-white px-4 py-3 text-sm text-brand-ink">
      <h3 id={headingId} className="flex items-center gap-2 text-sm font-bold">
        <PauseCircle size={16} aria-hidden="true" className="shrink-0" />
        {holdHeadline(hold)}
      </h3>
      <p className="mt-1 text-sm">{holdAdvice(hold)}</p>

      {hold.body && (
        <blockquote className="mt-2 max-h-24 overflow-y-auto whitespace-pre-wrap break-words border-l-4 border-slate-200 pl-3">
          {hold.body}
        </blockquote>
      )}
      <p className="mt-1 text-xs text-ink-muted">
        {holdChannelName(hold.channel)} · {holdAuthor(hold)} · {whenText(hold.createdAt)}
      </p>

      <dl className="mt-2 flex flex-wrap gap-x-6 gap-y-1">
        {holdFacts(hold).map(({ label, value }) => (
          <div key={label} className="flex gap-1.5">
            <dt className="text-ink-muted">{label}:</dt>
            <dd className="m-0 font-semibold">{value}</dd>
          </div>
        ))}
      </dl>

      {others.length > 0 && (
        <div className="mt-2">
          <p className="font-semibold">Also sent since then. These are not this reply:</p>
          <ul className="mt-0.5 list-disc pl-5">
            {others.map((message) => (
              <li key={message.id ?? message.sent_at} className="break-words">
                {whenText(message.sent_at)}: {previewMessageText(message.content)}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-3 flex flex-wrap gap-2">
        {hold.canStop && (
          <Button variant="strong" size="sm" disabled={busy} onClick={() => run("stop")}>Stop this reply</Button>
        )}
        {hold.canConfirm && (
          <Button variant="strong" size="sm" disabled={busy} onClick={() => run("confirm")}>Confirm and carry on</Button>
        )}
        <Button variant="ghost" size="sm" aria-expanded={panel === "note"} onClick={() => openPanel("note")}>
          {isOwner ? "Add a note" : "Add a note or ask the owner"}
        </Button>
        {isOwner && exit === "open" && (
          <Button variant="ghost" size="sm" aria-expanded={panel === "owner"} onClick={() => openPanel("owner")}>
            Carry on without knowing
          </Button>
        )}
      </div>

      {exit !== "not_offered" && !(isOwner && exit === "open") && (
        <p className="mt-2 text-xs text-ink-muted">
          {isOwner
            ? `If nothing comes back, you can carry on without knowing from ${whenText(hold.ownerExitFrom)}.`
            : ownerAsked(hold)
              ? "The owner has been asked to look at this."
              : "If nothing comes back, only the owner can lift this hold."}
        </p>
      )}

      {panel === "note" && (
        <div ref={panelRef} className="mt-3">
          {wordsField("Note", "Anything useful, such as what you checked. Please don’t copy the customer’s words. A note doesn’t settle this.")}
          <div className="mt-2 flex flex-wrap gap-2">
            <Button variant="strong" size="sm" disabled={busy} onClick={() => run("note", { needsWords: true })}>Save note</Button>
            {!isOwner && !ownerAsked(hold) && (
              <Button variant="ghost" size="sm" disabled={busy} onClick={() => run("askOwner", { needsWords: true })}>Save and ask the owner</Button>
            )}
          </div>
        </div>
      )}

      {panel === "owner" && exit === "open" && (
        <div ref={panelRef} className="mt-3">
          <p className="mb-2 font-semibold">{ownerExitWarning(hold)}</p>
          {wordsField("Your reason")}
          <div className="mt-2 flex flex-wrap gap-2">
            <Button variant="danger" size="sm" disabled={busy} onClick={() => run("acceptRisk", { needsWords: true })}>Accept the risk</Button>
            <Button variant="quiet" size="sm" onClick={() => openPanel(null)}>Cancel</Button>
          </div>
        </div>
      )}
      {!panel && <InlineError message={error} />}

      {hold.history.length > 0 && (
        <details className="mt-2">
          <summary className="min-h-11 cursor-pointer content-center font-semibold md:min-h-0">What’s happened so far</summary>
          <ol className="mt-1 space-y-1">
            {hold.history.map((event, index) => (
              <li key={`${event.at}-${index}`} className="break-words">
                {whenText(event.at)}: {holdEventText(event, hold.channel)}
                {event.note && <span className="block text-ink-muted">“{event.note}”</span>}
              </li>
            ))}
          </ol>
        </details>
      )}
    </section>
  );
}
