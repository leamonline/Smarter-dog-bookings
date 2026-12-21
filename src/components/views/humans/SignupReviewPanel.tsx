import { useEffect, useId, useRef, useState } from "react";
import { Check, X, PawPrint } from "lucide-react";
import { Button } from "../../ui";
import { DrawerShell } from "../../shared/DrawerShell";
import { DOG_SIZES } from "../../../constants/salon";
import { useSignupReview, type ApproveSignup } from "../../../supabase/hooks/humans/useSignupReview";
import { useSignupDecline, type DeclineSignup } from "../../../supabase/hooks/humans/useSignupDecline";
import { DeclineConfirm, DeclineOutcome } from "./SignupDecline";

export interface SignupReviewPanelProps {
  humanId: string;
  onApprove: ApproveSignup;
  onDecline?: DeclineSignup;
  onClose: () => void;
  enabled: boolean;
}
const button = "min-h-11 rounded-tile px-4 py-2 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-ink disabled:opacity-50 disabled:cursor-not-allowed";

type ReviewState = ReturnType<typeof useSignupReview>;

/** Why "Save for later" can't be pressed right now, or null when it can. */
function saveForLaterNote(state: ReviewState, enabled: boolean): string | null {
  if (state.busy || state.dirty) return null;
  if (!enabled) return "Reconnect to save or approve.";
  if (state.loading) return "You can save or approve once the details have loaded.";
  if (state.needsReload || !state.review) return "Reload the review to save or approve.";
  if (!state.review.activeDogs.length) return "There are no dogs to size, so there's nothing to save for later.";
  return state.missing.length
    ? "Set a size to save for later."
    : "These sizes are already saved, so there's nothing to save for later.";
}

export function SignupReviewPanel({ humanId, onApprove, onDecline, onClose, enabled }: SignupReviewPanelProps) {
  const titleId = useId();
  const missingId = useId();
  const saveNoteId = useId();
  const state = useSignupReview(humanId, onApprove, enabled);
  const decline = useSignupDecline(state.review, onDecline);
  const [confirmClose, setConfirmClose] = useState(false);
  const busy = state.busy || decline.busy !== null;
  const deciding = decline.step !== "review";
  const close = () => {
    if (busy) return;
    if (decline.step !== "declined" && !state.outcome && (state.dirty || decline.edited)) { setConfirmClose(true); return; }
    onClose();
  };
  // Moving between review and decline swaps the whole panel, so take keyboard
  // and screen-reader users with it.
  const headingRef = useRef<HTMLHeadingElement>(null);
  const lastStep = useRef(decline.step);
  useEffect(() => {
    if (lastStep.current === decline.step) return;
    lastStep.current = decline.step;
    headingRef.current?.focus();
  }, [decline.step]);
  const saveNote = saveForLaterNote(state, enabled);
  const title = decline.step === "declined" ? "Signup declined"
    : decline.step === "confirm" ? "Decline signup"
    : state.outcome?.ok ? "Customer approved" : "Review signup";
  const welcome = state.outcome?.ok ? state.outcome.welcomeStatus : undefined;
  return (
    <DrawerShell onClose={close} titleId={titleId} widthClass="max-w-xl" dismissOnEscape={!busy}>
      <header className="flex shrink-0 items-start justify-between gap-4 border-b border-slate-200 p-5 sm:p-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-brand-teal">New customer</p>
          <h2 id={titleId} ref={headingRef} tabIndex={-1} className="mt-1 text-xl font-bold text-brand-ink">{title}</h2>
        </div>
        <button type="button" onClick={close} disabled={busy} className={`${button} px-3`} aria-label="Close review"><X size={20} /></button>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-6">
        {confirmClose && <div className="mb-5 rounded-tile border border-brand-mustard-tint bg-feedback-warning-tint p-4" role="alert">
          <p className="text-sm font-semibold">{decline.edited ? "Discard what you've written and close?" : "Discard your unsaved size choices?"}</p>
          <p className="mt-1 text-sm">{decline.edited ? "Nobody has been declined and nothing has been sent." : "Sizes already saved will be kept."}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button className={`${button} bg-white border border-slate-200`} onClick={() => setConfirmClose(false)}>Keep reviewing</button>
            <button className={button} disabled={busy} onClick={() => { if (!busy) onClose(); }}>Discard and close</button>
          </div>
        </div>}
        {decline.step === "declined" ? <DeclineOutcome decline={decline} /> : decline.step === "confirm" ? <DeclineConfirm decline={decline} /> : state.loading ? <p role="status">Loading customer and dogs…</p> : state.outcome?.ok ? (
          <div role="status" className="rounded-card border border-brand-teal/30 bg-white p-5">
            <Check className="mb-3 text-brand-teal" size={28} aria-hidden="true" />
            <h3 className="font-bold text-brand-ink">{state.review?.name} is approved</h3>
            <p className="mt-2 text-sm text-slate-600">The dog sizes have been saved.</p>
            <p className="mt-4 border-t border-slate-100 pt-4 text-sm text-slate-700">
              {welcome === "accepted" ? "Welcome message accepted by the provider. Delivery is not yet confirmed."
                : welcome === "failed" ? "The welcome message could not be sent. Approval is complete; check messaging before contacting the customer."
                : welcome === "previously-requested" ? "A welcome message was already requested. Check messaging for its status."
                : "Welcome message status is unconfirmed. Approval is complete; check messaging before retrying."}
            </p>
          </div>
        ) : state.review ? (
          <>
            <section aria-label="Customer details" className="mb-6">
              <h3 className="break-words text-xl font-bold text-brand-ink">{state.review.name}</h3>
              <p className="mt-2 break-words text-sm text-slate-600">{state.review.phone || "No phone number"}</p>
              {state.review.email && <p className="mt-1 break-all text-sm text-slate-600">{state.review.email}</p>}
            </section>
            <h3 className="mb-2 flex items-center gap-2 font-bold text-brand-ink"><PawPrint size={18} aria-hidden="true" />Confirm booking sizes</h3>
            <p className="mb-4 text-sm text-slate-600">Check each dog's size for booking. Customer-reported sizes are a guide for your review.</p>
            <div className="space-y-4">
              {state.review.activeDogs.map(dog => <fieldset key={dog.id} disabled={state.busy || state.needsReload || !enabled} className="min-w-0 rounded-card border border-slate-200 bg-white p-4">
                <legend className="max-w-full break-words px-1 font-bold text-brand-ink">{dog.name}</legend>
                <p className="break-words text-sm text-slate-600">{dog.breed || "Breed not provided"}</p>
                <p className="mt-2 text-xs text-slate-600">{dog.size ? `Current booking size: ${dog.size}` : "Needs size confirmation"}</p>
                {dog.signupPhoto && <img className="mt-2 max-h-64 rounded-tile" src={dog.signupPhoto} alt={`Signup photograph of ${dog.name}`} />}
                {dog.reportedSize && <p className="mt-1 text-xs text-slate-500">Customer reported: {dog.reportedSize}</p>}
                <div className="mt-4 grid grid-cols-3 gap-2">
                  {DOG_SIZES.map(size => <label key={size} className="relative cursor-pointer">
                    <input type="radio" className="peer sr-only" name={`size-${dog.id}`} value={size} checked={state.sizes[dog.id] === size} onChange={() => state.chooseSize(dog.id, size)} aria-label={`${dog.name}: ${size}`} />
                    <span className="flex min-h-12 items-center justify-center rounded-tile border border-slate-200 bg-white px-2 text-sm font-bold capitalize text-slate-600 peer-checked:border-brand-ink peer-checked:bg-brand-ink peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand-teal peer-disabled:opacity-50">{size}</span>
                  </label>)}
                </div>
              </fieldset>)}
            </div>
            {state.review.activeDogs.length === 0 && <p className="rounded-tile bg-white p-4 text-sm text-slate-600">No active dogs linked to this signup.</p>}
          </>
        ) : null}
        {!deciding && state.error && <div role="alert" className="mt-4 rounded-tile border border-red-200 bg-red-50 p-4 text-sm text-red-900">
          <p>{state.error}</p>
          <button className={`${button} mt-2 bg-white`} disabled={state.busy || !enabled} onClick={() => { setConfirmClose(false); void state.reload(); }}>Reload review</button>
          {state.dirty && <p className="mt-2 text-xs">Reloading replaces unsaved choices with the latest saved sizes.</p>}
        </div>}
        {!deciding && state.saved && !state.error && <p role="status" className="mt-4 text-sm font-semibold text-brand-teal">Sizes saved. This customer is still awaiting approval.</p>}
        {!enabled && <p role="alert" className="mt-4 text-sm">{deciding ? "Reconnect before declining." : "Reconnect before saving or approving."}</p>}
      </div>
      <footer className="shrink-0 border-t border-slate-200 bg-white p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:p-6">
        {decline.step === "declined" ? (
          <div className="grid grid-cols-2 gap-2">
            <Button variant="ghost" className="min-h-11" disabled={busy || !enabled} onClick={() => void decline.undo().then(ok => { if (ok) void state.reload(); })}>
              {decline.busy === "undo" ? "Undoing…" : "Undo decline"}
            </Button>
            <Button variant="strong" className="min-h-11" disabled={busy} onClick={onClose}>Back to approvals</Button>
          </div>
        ) : decline.step === "confirm" ? (
          <div className="grid grid-cols-2 gap-2">
            <Button variant="ghost" className="min-h-11" disabled={busy || !enabled} onClick={() => void decline.confirm(false)}>Decline, no text</Button>
            <Button variant="danger" className="min-h-11" disabled={busy || !enabled || !decline.canSend} onClick={() => void decline.confirm(true)}>
              {decline.busy === "decline" ? "Declining…" : "Decline and send"}
            </Button>
          </div>
        ) : state.outcome?.ok ? <button className={`${button} w-full bg-brand-ink text-white`} onClick={onClose}>Back to approvals</button> : <>
          <div className="mb-3 space-y-1 text-sm text-slate-600">
            {state.review && <p id={missingId}>{state.missing.length ? `Choose a size for ${state.missing.map(dog => dog.name).join(", ")} to approve.` : "Save the sizes and approve when you're ready."}</p>}
            {saveNote && <p id={saveNoteId}>{saveNote}</p>}
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-[auto_auto_1fr]">
            {onDecline && <Button variant="ghost" className="min-h-11" disabled={busy || state.loading || state.needsReload || !enabled || !state.review} onClick={() => { setConfirmClose(false); decline.start(); }}>Decline</Button>}
            <Button variant="ghost" className="min-h-11" aria-describedby={saveNote ? saveNoteId : undefined} disabled={busy || state.loading || state.needsReload || !enabled || !state.dirty} onClick={() => void state.save(false)}>Save for later</Button>
            <Button variant="strong" className="col-span-2 min-h-11 sm:col-span-1" aria-describedby={missingId} disabled={busy || state.loading || state.needsReload || !enabled || !state.review || state.missing.length > 0} onClick={() => void state.save(true)}>{state.busy ? "Saving…" : "Save sizes and approve"}</Button>
          </div>
        </>}
      </footer>
    </DrawerShell>
  );
}
