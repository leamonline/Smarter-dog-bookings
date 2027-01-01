import { useEffect, useId, useMemo, useState } from "react";
import { Flag } from "lucide-react";
import { rebookDraft } from "../../../../engine/rebookDraft";
import { money, stackConfirmation } from "../../../../engine/dayStack";
import { bookedLine } from "../../../../engine/bookingCreator";
import { needsRearranging, REARRANGE_LABEL } from "../../../../engine/closedDay";
import { STATUS_TONES } from "../../../../constants/statusPalette";
import { tokenActions } from "../../../../engine/salonBoard";
import { orderSafetyFacts } from "../../../../engine/safetyOrder";
import { Button, DayCard, resolveDayStatus } from "../../../ui";
import { firstName, telephoneHref } from "../parts.jsx";
import { titleCase } from "../../../../utils/text";
import { StaffDogPhoto } from "../../../shared/StaffDogPhoto.jsx";
import { StackActions } from "./StackActions.jsx";
import { terminalStripNote } from "../../../../engine/squareTerminal";
import { CheckoutChain } from "./CheckoutChain.jsx";
import { useSquareTerminalContext } from "./terminalContext.js";
import { ConfirmDialog } from "../../../modals/ConfirmDialog.jsx";
import { PriceField } from "./PriceField.jsx";
import {
  useBookingDeliveryFailure,
  useUnreachableHumans,
} from "../../../../supabase/hooks/useDeliveryFailures";
import { undeliveredNotice } from "./undeliveredNotice";

/** The two engine actions the check-out chain speaks for. */
const CHAINED = new Set(["payment", "collected"]);
/**
 * Not offered on the card. Confirmation happens automatically from reminder
 * replies (a tap on Confirm, or a typed "yes"), so staff are not asked to
 * record it by hand. The engine still knows these actions; the card does not
 * present them.
 */
const NOT_ON_CARD = new Set(["reconfirm", "confirm", "unconfirm"]);
const CONTACT = new Set(["call", "message"]);
const PROGRESS = new Set(["checkIn", "ready", "undoNoShow"]);

/** Which picture the checklist circle draws for a status tone. */
export function markState(toneKey) {
  if (toneKey === "arrived") return "inSalon";
  if (toneKey === "ready") return "ready";
  if (toneKey === "collected") return "collected";
  if (toneKey === "noShow" || toneKey === "cancelled") return "off";
  return "notHere";
}

/**
 * The checklist circle and the button beside it: where the dog is, and its
 * next step in words. The step is always one the engine already offers (`tokenActions`), never a new one:
 * Check in, Mark ready, or, when the dog can go home, lifting the card so the
 * check-out happens where the money is shown.
 */
export function cardMark({ toneKey, actions, dogName, time = "", canCheckOut, busy, lifted = false, onRun, onOpen }) {
  const state = markState(toneKey);
  // An open card shows the same step in full; one control per step.
  if (lifted) return { state };
  const step = actions.find((action) => action.id === "checkIn" || action.id === "ready");
  // The time keeps the name unique when a dog is booked twice in a day, and
  // distinct from the open card's button. The visible words come first, whole,
  // so saying what the button shows also works (WCAG 2.5.3).
  const at = time ? ` at ${time}` : "";
  if (step) {
    return {
      state,
      busy,
      text: step.label,
      label: `${step.label} ${dogName}${at}`,
      onPress: () => onRun(step),
    };
  }
  if (canCheckOut && onOpen) return { state, busy, text: "Check out", label: `Check out ${dogName}${at}`, onPress: onOpen };
  return { state };
}

// Baseline, not the default stretch: the price is a 44px tap target with its
// text centred, and under stretch the label sat at the top of that box while
// the figure sat in the middle — the price looked dropped below its label.
export function DetailRow({ label, children }) {
  return (
    <div className="grid grid-cols-[5.5rem_minmax(0,1fr)] items-baseline gap-2 py-1">
      <span style={{ color: "var(--card-meta)" }}>{label}</span>
      <div className="min-w-0 [overflow-wrap:anywhere]">{children}</div>
    </div>
  );
}

function GroupLabel({ children }) {
  return (
    <p className="m-0 mt-4 text-caption font-semibold uppercase tracking-[0.04em]" style={{ color: "var(--card-meta)" }}>
      {children}
    </p>
  );
}

export function dogSafetyFacts(welfare) {
  return orderSafetyFacts(
    [welfare?.pregnant ? "Pregnant" : null, ...(welfare?.alerts || [])].filter(Boolean),
  );
}

export function SafetyNote({ facts, dogName }) {
  const headingId = useId();
  if (!facts.length) return null;
  return (
    <div className="relative mt-3 rounded-tile border border-brand-coral bg-brand-coral-light p-3 text-body text-brand-coral-text [overflow-wrap:anywhere]">
      <span aria-hidden="true" className="absolute -top-px left-4 size-3 -translate-y-1/2 rotate-45 border-l border-t border-brand-coral bg-brand-coral-light" />
      <h3 id={headingId} className="flex items-center gap-2 font-bold">
        <Flag size={14} fill="currentColor" aria-hidden="true" className="shrink-0" />
        Safety{dogName ? ` for ${dogName}` : ""}
      </h3>
      <ul aria-labelledby={headingId} role="list" className="mt-1 list-disc space-y-1 pl-5">
        {facts.map((fact, index) => <li key={index}>{fact}</li>)}
      </ul>
    </div>
  );
}

export function cardDogName(display) {
  return titleCase(display.dogMissing ? "Unnamed booking" : display.dogName);
}

export function useUndeliveredNotice(booking) {
  const deliveryFailures = useBookingDeliveryFailure(booking.id);
  const unreachableHumans = useUnreachableHumans();
  return undeliveredNotice(
    deliveryFailures, booking._ownerId,
    (humanId) => Boolean(humanId) && unreachableHumans.has(humanId),
  );
}

export function StackCard({
  row,
  dateLabel,
  detailsOnly = false,
  inlineCheckIn = false,
  display,
  welfare,
  payment,
  lastVisit,
  /** The dog's customer-added photo (dogs.photo_path), or null. */
  photoPath = null,
  onTheWay = false,
  dimmed = false,
  /** The salon is closed on this date. A live booking is then flagged red. */
  dayClosed = false,
  lifted = false,
  inPile = false,
  clip = null,
  stackStyle,
  headRef,
  detailsRef,
  onToggle,
  onClose,
  /**
   * The board token for this booking, or null for a row the board has no
   * token for (a no-show). Actions are derived from it, never invented here.
   */
  token = null,
  onAction,
  onNewBooking,
  busy = false,
  onCollectWithPayment,
  onSetPrice,
  onOpenInvoice,
  /** Told whether a check-out is under way, so the stack can ask before closing. */
  onUnsavedChange,
}) {
  const { booking, timing, urgent, readyOverdue } = row;
  const terminalNote = terminalStripNote(useSquareTerminalContext()?.attemptFor(booking.id));
  const undelivered = useUndeliveredNotice(booking);
  // The token's entry includes typed replies and failed reminders.
  const confirmation = stackConfirmation(token?.entry ?? null);
  const tone = resolveDayStatus(booking.status, booking.cancelReason, confirmation);
  // On a closed day a live booking is still in the diary: it is not moved or
  // cancelled for staff. Paint the card the palette's red and say why. `tone`
  // keeps the booking's real status for every decision below; only the card's
  // colours and pill change.
  const rearrange = needsRearranging(booking, !dayClosed);
  const cardTone = rearrange
    ? { key: "rearrange", ...STATUS_TONES.noShow, label: REARRANGE_LABEL, needsAttention: true }
    : tone;
  const dogName = cardDogName(display);
  const ownerName = display.ownerMissing ? "" : titleCase(display.owner);
  const booked = bookedLine(booking);

  const safetyFacts = dogSafetyFacts(welfare);
  const [confirmNoShow, setConfirmNoShow] = useState(false);

  // A no-show is a terminal appointment: no price to edit, no invoice to take
  // money on. "They turned up" brings the controls back with the booking.
  const noShow = tone.key === "noShow";
  const amountDue = payment?.amountDue ?? null;
  const hasBalance = !noShow && amountDue != null && amountDue > 0;
  // `paymentState` returns amountDue: null for its "other" kind — a payment
  // string it does not recognise. That is the absence of an answer, not a
  // zero balance, and reading it as one labelled the card "Paid" on a booking
  // nobody had checked (#878). Say what is true: we do not know.
  const unknownBalance = !noShow && amountDue == null;
  const settled = !noShow && !hasBalance && !unknownBalance;

  // Legality lives in the engine. This card asks what is allowed and renders
  // the answer; it never decides, and it never adds a transition of its own.
  const [chainOpen, setChainOpen] = useState(false);
  // Only a changed amount is lost by leaving. A card on the Terminal is not: the
  // payment carries on, and the strip says so.
  const [amountOpen, setAmountOpen] = useState(false);
  useEffect(() => {
    onUnsavedChange?.(amountOpen);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the callback is rebuilt every render
  }, [amountOpen]);
  // Putting the card away drops a half-done check-out: the chain restarts
  // from "Check out" next time, so it never reopens mid-payment.
  useEffect(() => {
    if (lifted) return;
    setChainOpen(false);
    setAmountOpen(false);
  }, [lifted]);
  useEffect(() => () => onUnsavedChange?.(false),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- unmount only
    []);

  const allActions = useMemo(() => {
    if (!token) return [];
    return tokenActions(token, {
      amountDue,
      paid: payment?.kind === "paid",
      telHref: telephoneHref(display.ownerPhone),
      contactName: firstName(display.owner),
      dogName,
      ownerName: ownerName || "the owner",
      hasOwner: !!booking._ownerId,
      hasDog: !!booking._dogId,
    });
  }, [token, amountDue, payment, display.ownerPhone, display.owner, dogName, ownerName, booking]);

  // The chain PRESENTS two of the engine's actions rather than replacing them:
  // it appears exactly when `collected` is legal, and the payment and collect
  // entries drop out of the list because the chain is now how you reach them.
  // Everything else the engine offers still renders underneath.
  const showChain = allActions.some((action) => action.id === "collected");
  const owes = amountDue != null && amountDue > 0;
  const groups = useMemo(() => {
    const shown = allActions.filter((action) => !NOT_ON_CARD.has(action.id) && action.id !== "didntShow");
    return {
      // Call first, then WhatsApp: the order staff asked for.
      contact: ["call", "message"]
        .map((id) => shown.find((action) => action.id === id))
        .filter(Boolean),
      progress: shown.filter((action) => PROGRESS.has(action.id) && !(inlineCheckIn && action.id === "checkIn")),
      // "Take £42 payment" before Ready; "View payment" whenever nothing is
      // owed, Ready included. Only money still to take goes through the chain.
      // Money to take is a button; "View payment" (nothing owed) is only
      // reference, so it joins the line of links under More.
      payment: shown.filter((action) => action.id === "payment" && action.kind !== "quiet" && !(showChain && owes)),
      more: [
        ...shown.filter((action) => action.id === "payment" && action.kind === "quiet" && !(showChain && owes)),
        ...shown.filter((action) => !CONTACT.has(action.id)
          && !PROGRESS.has(action.id)
          && !CHAINED.has(action.id)
          && !(detailsOnly && (action.id === "dogFile" || action.id === "humanFile"))),
      ],
    };
  }, [allActions, showChain, owes, detailsOnly, inlineCheckIn]);

  // "Take £42 payment" and "View payment" open this same invoice, so the
  // link only shows when no payment button is on the card.
  const showInvoiceLink = !!onOpenInvoice && payment?.kind !== "other" && !noShow
    && groups.payment.length === 0 && !groups.more.some((action) => action.id === "payment");

  const balance = hasBalance
    ? { kind: "due", text: money(amountDue) }
    : settled
      ? { kind: "paid" }
      : unknownBalance
        ? { kind: "unknown" }
        : null;

  const details = (
    <>
      {detailsOnly ? null : <SafetyNote facts={safetyFacts} />}
      {undelivered && (
        <p
          data-undelivered-detail
          className="mt-3 rounded border border-current bg-white/60 p-3 text-body"
          style={{ color: "var(--card-ink)" }}
        >
          <strong>{undelivered.chip}: </strong>
          {undelivered.detail}
        </p>
      )}

      {booking.notes ? (
        <p
          data-stack-notes
          className="m-0 mt-3 rounded bg-white/40 px-3 py-2.5 text-[13.5px] leading-[1.5]"
          style={{ color: "var(--card-ink)" }}
        >
          {booking.notes}
        </p>
      ) : null}

      {welfare?.careNotes?.map(row => (
        <p key={row.id} className="mt-2 whitespace-pre-wrap wrap-anywhere rounded bg-white/60 p-2 text-sm">
          <strong>{row.bookingId ? "This appointment only" : "All future visits"} · Staff only</strong>
          <br />{row.body}
        </p>
      ))}

      {welfare?.groomNotes ? (
        <p
          className="m-0 mt-2 whitespace-pre-wrap rounded bg-white/40 px-3 py-2.5 text-[13.5px] leading-[1.5]"
          style={{ color: "var(--card-ink)" }}
        >
          <span className="mr-1.5 font-semibold">Usual groom:</span>
          {welfare.groomNotes}
        </p>
      ) : null}

      {/* In the full view, never the strip: the strip holds only what must
          show while the card is in the stack. Mount only while this card is
          lifted: DayCard keeps its children in the DOM behind 0fr + inert, and
          the signing hook must not run for every collapsed card on first paint. */}
      {lifted && photoPath ? (
        <StaffDogPhoto path={photoPath} dogName={dogName} size={96} rounded="rounded-lg" className="mt-3" />
      ) : null}

      <div data-stack-contact className="my-3 grid max-w-3xl gap-x-6 text-sm min-[600px]:grid-cols-2">
        {/* One row for the owner and their number, rather than two. */}
        {!detailsOnly && (ownerName || display.ownerPhone) ? (
          <DetailRow label="Owner">
            {ownerName ? <span>{ownerName}</span> : null}
            {ownerName && display.ownerPhone ? <span aria-hidden="true"> · </span> : null}
            {display.ownerPhone ? <span className="select-text whitespace-nowrap">{display.ownerPhone}</span> : null}
          </DetailRow>
        ) : null}
        {lastVisit ? <DetailRow label="Last visit">{lastVisit}</DetailRow> : null}
        {booked ? (
          <DetailRow label="Booked">
            <span data-stack-booked>{booked}</span>
          </DetailRow>
        ) : null}
        {payment?.subtotal != null && !noShow ? (
          <DetailRow label="Price">
            <PriceField
              basePrice={payment.basePrice}
              addonsTotal={payment.addonsTotal}
              subtotal={payment.subtotal}
              tone={tone}
              dogName={dogName}
              // "Editable before payment" — once the chain has started,
              // the figure on the buttons is the figure being handed over
              // and must not move underneath it.
              editable={!!onSetPrice && !chainOpen && payment.kind !== "paid"}
              onSave={(pounds) => onSetPrice?.(booking, pounds)}
            />
          </DetailRow>
        ) : null}
        {!noShow && payment?.kind === "paid" && (
          <DetailRow label="Balance recorded">
            {booking.paidAmount == null ? "Check receipt" : money(booking.paidAmount)}
          </DetailRow>
        )}
        {/* Why "due" is less than the price. */}
        {!noShow && payment?.depositPaid > 0 ? (
          <DetailRow label="Deposit">
            <span data-stack-deposit className="tabular-nums">{money(payment.depositPaid)} paid</span>
          </DetailRow>
        ) : null}
      </div>

      <StackActions
        group="contact"
        actions={detailsOnly ? [] : groups.contact}
        onSelect={(action) => {
          if (action.href) return;
          onAction?.(token, action);
        }}
        tone={tone}
        dogName={dogName}
        busy={busy}
      />

      {showChain && unknownBalance ? (
        <p data-payment-unknown className="m-0 mt-3 text-[13.5px] font-semibold" style={{ color: "var(--card-ink)" }}>
          We don&apos;t know if this has been paid. Check before you hand {dogName} back.
        </p>
      ) : null}
      {showChain ? (
        <CheckoutChain
          key={lifted ? "lifted" : "resting"}
          bookingId={booking.id}
          amountDue={amountDue}
          tone={tone}
          dogName={dogName}
          busy={busy}
          onStepChange={(step) => {
            setChainOpen(step !== null);
            setAmountOpen(step === "adjust");
          }}
          onCollect={({ method, amountDue: taken }) => {
            setChainOpen(false);
            setAmountOpen(false);
            onCollectWithPayment?.(booking, { method, amountTaken: taken });
          }}
        />
      ) : (
        <StackActions
          group="progress"
          actions={groups.progress}
          onSelect={(action) => onAction?.(token, action)}
          tone={tone}
          dogName={dogName}
          busy={busy}
        />
      )}

      <StackActions
        group="payment"
        actions={groups.payment}
        onSelect={(action) => onAction?.(token, action)}
        tone={tone}
        dogName={dogName}
        busy={busy}
      />

      {tone.key === "collected" && booking._dogId && onNewBooking && (
        <Button variant="ghost" disabled={busy} className="mt-3 min-h-11"
          onClick={() => onNewBooking(rebookDraft(booking))}>
          Rebook {dogName}
        </Button>
      )}

      {groups.more.length > 0 || showInvoiceLink ? (
        <div data-stack-more>
          <GroupLabel>More</GroupLabel>
          <StackActions
            group="more"
            layout="links"
            actions={groups.more}
            onSelect={(action) => onAction?.(token, action)}
            tone={tone}
            dogName={dogName}
            busy={busy}
          />
          {/*
            The chain and the payment button cover the common cases. The
            moment there is an add-on to add, a split to record or a discount
            to give, staff need the real invoice.
          */}
          {showInvoiceLink ? (
            <button
              type="button"
              data-open-invoice
              aria-label={`Open full invoice — ${dogName}`}
              onClick={(e) => {
                e.stopPropagation();
                onOpenInvoice(booking);
              }}
              className="mt-2.5 min-h-11 text-left text-[13.5px] underline underline-offset-2"
              style={{ color: "var(--card-meta)" }}
            >
              Open full invoice
            </button>
          ) : null}
        </div>
      ) : null}
      {allActions.some((action) => action.id === "didntShow") && (
        <footer className="mt-5 border-t border-black/10 pt-3" data-stack-no-show>
          <Button variant="quiet" disabled={busy} onClick={() => setConfirmNoShow(true)}
            className="min-h-11 rounded-md! bg-brand-coral-light! px-3! text-brand-coral-text! hover:bg-brand-coral/15! disabled:opacity-50">
            Didn't show<span className="sr-only"> — {dogName}</span>
          </Button>
          {lifted && confirmNoShow && (
            <ConfirmDialog
              title={`Mark ${dogName} as a no-show?`}
              body="This records that the dog didn't attend."
              confirmLabel="Mark as no-show"
              tone="danger"
              onClose={() => setConfirmNoShow(false)}
              onConfirm={() => {
                setConfirmNoShow(false);
                onAction?.(token, { id: "didntShow" });
              }}
            />
          )}
        </footer>
      )}
    </>
  );

  if (detailsOnly) return details;

  const mark = cardMark({
    toneKey: tone.key,
    actions: allActions,
    dogName,
    time: row.time,
    canCheckOut: showChain,
    busy,
    lifted,
    onRun: (action) => onAction?.(token, action),
    onOpen: onToggle,
  });

  return (
    <DayCard
      id={row.id}
      tone={cardTone}
      flag={rearrange ? REARRANGE_LABEL : null}
      status={booking.status}
      cancelReason={booking.cancelReason}
      time={row.time}
      spokenTime={booking.slot}
      confirmation={confirmation}
      dogName={dogName}
      ownerName={ownerName}
      subtitle={row.subtitle}
      timing={lifted ? timing : terminalNote?.text ?? timing}
      countdown={!!row.countdown && !terminalNote}
      urgent={urgent || !!terminalNote?.check}
      readyOverdue={readyOverdue}
      onTheWay={onTheWay}
      balance={balance}
      safetyFacts={safetyFacts}
      undelivered={undelivered}
      dateLabel={dateLabel}
      dimmed={dimmed}
      lifted={lifted}
      inPile={inPile}
      clip={clip}
      stackStyle={stackStyle}
      onToggle={onToggle}
      onClose={onClose}
      headRef={headRef}
      detailsRef={detailsRef}
      mark={mark}
    >
      {details}
    </DayCard>
  );
}
