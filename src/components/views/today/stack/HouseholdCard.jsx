import { useEffect, useId, useRef, useState } from "react";
import { Flag, ChevronDown } from "lucide-react";
import { PAYMENT_METHODS } from "../../../../constants/salon";
import { STATUS_TONES } from "../../../../constants/statusPalette";
import { needsRearranging, REARRANGE_LABEL } from "../../../../engine/closedDay";
import { money, stackConfirmation } from "../../../../engine/dayStack";
import { tokenActions } from "../../../../engine/salonBoard";
import { titleCase } from "../../../../utils/text";
import { Button, DayCard, ModalShell, resolveDayStatus } from "../../../ui";
import { firstName, telephoneHref } from "../parts.jsx";
import { terminalStripNote } from "../../../../engine/squareTerminal";
import { StackActions } from "./StackActions.jsx";
import { useSquareTerminalContext } from "./terminalContext.js";
import { cardDogName, DetailRow, dogSafetyFacts, SafetyNote, StackCard, useUndeliveredNotice } from "./StackCard.jsx";

function summaryFor(dog, dayClosed) {
  const { row, display, welfare, token } = dog;
  const booking = row.booking;
  const confirmation = stackConfirmation(token?.entry ?? null);
  const tone = needsRearranging(booking, !dayClosed)
    ? { key: "rearrange", ...STATUS_TONES.noShow, label: REARRANGE_LABEL }
    : resolveDayStatus(booking.status, booking.cancelReason, confirmation);
  const name = cardDogName(display);
  const amountDue = dog.payment?.amountDue ?? null;
  const actions = token ? tokenActions(token, {
    amountDue,
    paid: dog.payment?.kind === "paid",
    hasDog: !!booking._dogId,
    hasOwner: !!booking._ownerId,
    dogName: name,
  }) : [];

  return { ...dog, name, tone, actions, amountDue, safety: dogSafetyFacts(welfare) };
}

function DogStrip({ dog }) {
  const undelivered = useUndeliveredNotice(dog.row.booking);
  const terminalNote = terminalStripNote(useSquareTerminalContext()?.attemptFor(dog.row.booking.id));
  const { name, row, tone, safety, onTheWay } = dog;
  return (
    <span className={`block min-w-0 text-xs leading-relaxed [overflow-wrap:anywhere] ${dog.muted ? "opacity-50" : ""}`} style={{ color: tone.meta }}>
      <strong>{name}</strong>
      {row.subtitle ? ` · ${row.subtitle}` : ""}
      {" · "}<strong>{tone.label}</strong>
      {tone.key !== "noShow" && (
        <strong> · {dog.amountDue == null ? "Payment not known" : dog.amountDue > 0 ? `${money(dog.amountDue)} due` : "Paid"}</strong>
      )}
      {terminalNote ? <strong> · {terminalNote.text}</strong> : row.timing ? ` · ${row.timing}` : ""}
      {onTheWay ? " · On the way" : ""}
      {undelivered ? ` · ${undelivered.chip}` : ""}
      {safety.length ? (
        <strong className="block" style={{ color: "var(--card-ink)" }}>
          <Flag size={14} fill="currentColor" aria-hidden="true" className="mr-1 inline align-[-2px] text-brand-coral-text" />
          {safety.join(", ")}
        </strong>
      ) : null}
    </span>
  );
}

function PaymentDialog({ balances, total, changed, saving, onSave, onClose }) {
  const titleId = useId();
  const [method, setMethod] = useState(null);
  return (
    <ModalShell
      titleId={titleId}
      onClose={saving ? undefined : onClose}
      dismissOnEscape={!saving}
      mobilePresentation="sheet"
      widthClass="w-[min(480px,94vw)]"
      header={<h2 id={titleId} className="px-5 pt-5 text-lg font-bold text-brand-ink">Take {money(total)} payment</h2>}
      footer={(
        <div className="flex flex-wrap justify-end gap-2 border-t border-brand-paper-line px-5 py-4">
          <Button variant="quiet" onClick={onClose} disabled={saving}>Cancel</Button>
          <Button variant="strong" onClick={() => onSave(method)} disabled={!method || changed || saving}>
            {saving ? "Recording…" : `Record ${money(total)} payment`}
          </Button>
        </div>
      )}
    >
      <div className="space-y-4 p-5">
        <ul className="space-y-1">
          {balances.map(({ id, name, amount, price, deposit }) => (
            <li key={id} className="flex justify-between gap-4">
              <span>{name}{deposit > 0 && <small className="block">Price {money(price)} · Deposit {money(deposit)}</small>}</span>
              <strong>{money(amount)}</strong>
            </li>
          ))}
        </ul>
        {changed && !saving ? (
          <p role="alert" className="text-brand-coral-text">The balances changed. Close this payment and review the updated amounts.</p>
        ) : null}
        <fieldset disabled={saving || changed}>
          <legend className="mb-1 font-semibold">Payment method</legend>
          <div className="flex flex-wrap gap-2">
            {PAYMENT_METHODS.map(({ id, label }) => (
              <label key={id} className="cursor-pointer">
                <input className="peer sr-only" type="radio" name={titleId} value={id}
                  checked={method === id} onChange={() => setMethod(id)} />
                <span className="flex min-h-11 items-center rounded-full border border-slate-300 bg-white px-3 font-semibold peer-checked:border-brand-ink peer-checked:bg-brand-ink peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-brand-ink peer-disabled:opacity-60">
                  {label}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>
    </ModalShell>
  );
}

export function HouseholdCard({ dogs, dayClosed, onCheckIn, onSavePayment, onUnsavedChange, ...cardProps }) {
  const [payment, setPayment] = useState(null);
  const [failedPayment, setFailedPayment] = useState([]);
  const [saving, setSaving] = useState(false);
  const submitting = useRef(false);
  // The dogs with a changed amount open: the card is unsaved while any is.
  const unsavedDogs = useRef(new Set());
  const noteUnsaved = (id, unsaved) => {
    if (unsaved) unsavedDogs.current.add(id);
    else unsavedDogs.current.delete(id);
    onUnsavedChange?.(unsavedDogs.current.size > 0);
  };
  const { lifted } = cardProps;
  useEffect(() => {
    if (!lifted) setPayment(null);
  }, [lifted]);
  const summaries = dogs.map((dog) => summaryFor(dog, dayClosed));
  const first = summaries[0];
  const urgentDog = summaries.find((dog) => dog.tone.needsAttention || dog.row.urgent);
  const { tone } = urgentDog ?? summaries.find((dog) => dog.tone.key !== "collected") ?? first;
  const names = summaries.map((dog) => dog.name).join(" & ");
  const due = summaries.filter((dog) => dog.actions.some((action) => action.id === "checkIn"));
  const balances = summaries.flatMap(({ row, name, actions, amountDue, payment: breakdown }) => (
    amountDue > 0 && actions.some((action) => action.id === "payment")
      ? [{ id: row.id, booking: row.booking, name, amount: Math.round(amountDue * 100) / 100,
        price: breakdown.subtotal, deposit: breakdown.depositPaid }]
      : []
  ));
  const total = balances.reduce((pence, dog) => pence + Math.round(dog.amount * 100), 0) / 100;
  const signature = JSON.stringify(balances.map(({ id, booking, amount }) => [id, booking.staffRevision, amount]));
  const knownBalances = summaries.every((dog) => dog.tone.key === "noShow" || dog.amountDue != null);
  const busy = saving || summaries.some((dog) => dog.busy);
  const stillUnpaid = failedPayment.filter(({ id }) => balances.some((balance) => balance.id === id));
  const owner = titleCase(first.display.owner);
  const phone = first.display.ownerPhone;
  const contactToken = summaries.find((dog) => dog.token)?.token;
  const contact = contactToken ? tokenActions(contactToken, {
    telHref: telephoneHref(phone),
    contactName: firstName(first.display.owner),
    ownerName: owner,
  }).filter((action) => ["call", "message", "humanFile"].includes(action.id)) : [];

  const recordPayment = async (method) => {
    if (submitting.current || busy || !knownBalances || payment.signature !== signature) return;
    submitting.current = true;
    setSaving(true);
    try {
      const failed = await onSavePayment(balances, method);
      if (failed) {
        setPayment(null);
        setFailedPayment(failed);
      }
    } finally {
      submitting.current = false;
      setSaving(false);
    }
  };

  return (
    <DayCard
      {...cardProps}
      id={first.row.id}
      tone={tone}
      time={first.row.time}
      dogName={names}
      urgent={summaries.some((dog) => dog.row.urgent)}
      summary={!cardProps.lifted ? summaries.map((dog) => <DogStrip key={dog.row.id} dog={dog} />) : null}
    >
      {cardProps.lifted && (
        <>
          {summaries.map((dog) => <SafetyNote key={dog.row.id} dogName={dog.name} facts={dog.safety} />)}
          <div className="mt-3 flex flex-wrap gap-2">
            {due.length > 1 && onCheckIn ? (
              <Button variant="strong" disabled={busy} onClick={() => onCheckIn(due.map(({ row }) => row.booking))}>
                {due.length === 2 ? "Check in both" : "Check in all"}
              </Button>
            ) : null}
            {total > 0 && knownBalances && !stillUnpaid.length && onSavePayment ? (
              <Button variant="ghost" disabled={busy} onClick={() => setPayment({ signature, total, balances })}>
                Take {money(total)} payment
              </Button>
            ) : null}
          </div>
          {stillUnpaid.length ? (
            <p role="alert" className="mt-3 rounded bg-brand-coral-light p-3 text-sm text-brand-coral-text">
              Payment could not be recorded for {stillUnpaid.map(({ name }) => name).join(", ")}.
              Check their booking records before taking more money.
            </p>
          ) : null}
          <div className="my-3 grid max-w-3xl gap-x-6 text-sm min-[600px]:grid-cols-2">
            <DetailRow label="Owner">{owner}</DetailRow>
            {phone ? <DetailRow label="Phone"><span className="select-text">{phone}</span></DetailRow> : null}
          </div>
          <StackActions group="contact" actions={contact} dogName={names} tone={tone} busy={busy}
            onSelect={(action) => { if (!action.href) first.onAction?.(contactToken, action); }} />
          <div className="mt-4 grid gap-2">
            {summaries.map((dog) => {
              const { row, name, token, actions, onAction } = dog;
              const file = actions.find((action) => action.id === "dogFile");
              const checkIn = actions.find((action) => action.id === "checkIn");
              return (
                <div key={row.id} className="min-w-0 rounded-tile border border-black/10 bg-white/35 px-2.5">
                  <details className="group">
                    <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 py-1 text-sm marker:content-none [&::-webkit-details-marker]:hidden">
                      <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                        <strong>{name}</strong> · {dog.tone.label}
                        {row.timing ? ` · ${row.timing}` : ""}
                      </span>
                      <span className="shrink-0 font-semibold">Actions</span>
                      <ChevronDown size={16} aria-hidden="true" className="shrink-0 group-open:rotate-180" />
                    </summary>
                    <div className="pb-3">
                      <StackCard {...dog} dayClosed={dayClosed} detailsOnly lifted inlineCheckIn={!!checkIn} busy={busy}
                        onUnsavedChange={(unsaved) => noteUnsaved(row.id, unsaved)} />
                    </div>
                  </details>
                  <div className="flex flex-wrap gap-x-4">
                    {file ? (
                      <Button variant="link" className="min-h-11 whitespace-normal! text-left"
                        onClick={() => onAction?.(token, file)}>{file.label}</Button>
                    ) : null}
                    {checkIn ? (
                      <Button variant="link" disabled={busy}
                        className="min-h-11 whitespace-normal! text-left disabled:opacity-50"
                        onClick={() => onAction?.(token, checkIn)}>Check in {name}</Button>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
      {lifted && payment && (
        <PaymentDialog {...payment} changed={payment.signature !== signature || !knownBalances}
          saving={saving} onSave={recordPayment} onClose={() => setPayment(null)} />
      )}
    </DayCard>
  );
}
