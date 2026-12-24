import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useMediaQuery } from "../../../../hooks/useMediaQuery";
import { UNFOLDED_LANDSCAPE } from "../../../layout/unfolded";
import { usePullToRefresh } from "../../../shared/PullToRefresh.jsx";
import { StackPile } from "../../../ui";
import { stackLayout, STACK_OVERLAP, STACK_STRIP_HEIGHT, PILE_TAP_MIN } from "./stackLayout";
import { measureLiftFrame, useSplitPane, useStripHeights } from "./useStackGeometry.js";
import { useReducedMotion } from "./useReducedMotion.js";
import "./dayStack.css";
import { StackCard } from "./StackCard.jsx";
import { HouseholdCard } from "./HouseholdCard.jsx";
import { groupArrivals } from "./householdArrivals";
import { ConfirmDialog } from "../../../modals/ConfirmDialog.jsx";

/**
 * Marks the history entry a lift pushed, holding the lifted dog's booking id, so
 * Back closes the card rather than leaving the page, and returning to the entry
 * lifts that card again.
 */
const HISTORY_KEY = "dayStackLifted";

/** The booking id a history entry names, or null. */
function liftedIdInHistory(state) {
  const id = state?.[HISTORY_KEY];
  return typeof id === "string" && id ? id : null;
}

function withoutLiftedId(state) {
  if (!state || typeof state !== "object") return state;
  const { [HISTORY_KEY]: _omit, ...rest } = state;
  return rest;
}

function formatLastVisit(dateStr) {
  if (!dateStr) return "";
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toLocaleDateString("en-GB", { day: "numeric", month: "long" });
}

function scrollportOf(list) {
  return list?.closest("main") || null;
}

export function DayStack({
  rows,
  dateLabel,
  onSaveHouseholdPayment,
  onCheckInHousehold,
  resolve,
  getWelfare,
  paymentOf,
  lastVisitFor,
  photoPathFor = null,
  onTheWaySignals,
  highlightIds = null,
  tokensById = null,
  onAction,
  onNewBooking,
  onCollectWithPayment,
  onSetPrice,
  onOpenInvoice,
  busyIds = null,
  /** The salon is closed on this date: live bookings are flagged to rearrange. */
  dayClosed = false,
  emptyMessage = "No bookings on this date",
  /**
   * `{ id, key }` — bring that dog's strip into view, without lifting it. A
   * new `key` repeats the request for the same dog. Sent when staff press an
   * attention segment ("1 late"). A lifted card is put back first.
   */
  focusRequest = null,
  nextArrivalId = null,
}) {
  const [liftedId, setLiftedId] = useState(null);
  const [frame, setFrame] = useState(null);
  // Cards with a changed amount open, by group id. Putting such a card away
  // loses the figure, so ask first.
  const unsavedRef = useRef(new Set());
  // What to do if staff choose Leave, or null while nothing is being asked.
  const [leave, setLeave] = useState(null);
  const listRef = useRef(null);
  const headRefs = useRef(new Map());
  const detailsRefs = useRef(new Map());
  const savedScrollRef = useRef(0);
  const returnFocusRef = useRef(null);
  const sentinelRef = useRef(false);
  const ignorePopRef = useRef(false);
  // A lift made while our own Back is still travelling: its entry is pushed
  // once that Back has landed, not on top of the entry being left.
  const deferredPushRef = useRef(null);
  const revealIdRef = useRef(null);
  const groups = useMemo(() => groupArrivals(rows), [rows]);
  const rowsRef = useRef(rows);
  rowsRef.current = rows;
  // Arriving on an entry a lift pushed (Back from the inbox, a reload): the
  // card it names is lifted again once its row is on the stack.
  const pendingRestoreRef = useRef(
    typeof window === "undefined" ? null : liftedIdInHistory(window.history.state),
  );
  const reducedMotion = useReducedMotion();
  const refresh = usePullToRefresh();

  const liftedIndex = liftedId ? groups.findIndex((group) => group.rows.some((row) => row.id === liftedId)) : -1;
  const split = useMediaQuery(UNFOLDED_LANDSCAPE);
  // An automatic preview never pushes a history entry. A deliberate choice
  // uses the existing lifted card, so it remains open across rotation.
  const chosen = groups[liftedIndex]?.id;
  const preview = groups.find(group => group.rows.some(row => row.id === nextArrivalId));
  const selected = chosen ?? preview?.id ?? groups[0]?.id;
  const lifted = split ? null : chosen;
  const heights = useStripHeights(listRef, groups);
  // Beside the queue the details fill the right-hand column from the top of the
  // page, and must fit the screen there or their last action would be cut off.
  const pane = useSplitPane(listRef, split);
  const layout = stackLayout({
    heights: groups.map((group) => heights[group.id]?.resting || STACK_STRIP_HEIGHT),
    liftedIndex: split ? -1 : liftedIndex,
    frame,
    pullProgress: lifted ? 0 : refresh.progress,
  });

  useLayoutEffect(() => {
    if (!lifted) return undefined;
    const list = listRef.current;
    const main = scrollportOf(list);
    const measure = () => setFrame(measureLiftFrame(list));
    measure();
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    if (main) observer?.observe(main);
    window.addEventListener("resize", measure);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [lifted]);

  /**
   * Lift a card. `fromHistory` means the browser is already on an entry that
   * names this card (Back or Forward onto it, or a remount), so nothing is
   * pushed: that entry is the one the next close or Back steps off.
   */
  const lift = useCallback((id, { fromHistory = false } = {}) => {
    const list = listRef.current;
    if (!list) return;
    const main = scrollportOf(list);
    savedScrollRef.current = main ? main.scrollTop : 0;
    returnFocusRef.current = id;
    setFrame(measureLiftFrame(list));
    setLiftedId(id);
    if (typeof window === "undefined") return;
    if (fromHistory) {
      sentinelRef.current = true;
    } else if (sentinelRef.current) {
      window.history.replaceState({ ...window.history.state, [HISTORY_KEY]: id }, "", window.location.href);
    } else {
      // history.back() is asynchronous. If a close has just stepped back and
      // the browser has not landed yet, pushing now would stack this card's
      // entry on the one being left, and the late Back would then land on the
      // previous dog's entry while this dog is on screen.
      if (ignorePopRef.current) {
        deferredPushRef.current = id;
      } else {
        window.history.pushState({ ...window.history.state, [HISTORY_KEY]: id }, "", window.location.href);
        sentinelRef.current = true;
      }
    }
  }, []);

  // Returning to an entry a lift pushed: lift that card again, or, if the dog
  // has left the day, clear the entry's mark so it does not lift anything later.
  useLayoutEffect(() => {
    const id = pendingRestoreRef.current;
    if (!id || liftedId) return;
    if (rows.some((row) => row.id === id)) {
      pendingRestoreRef.current = null;
      lift(id, { fromHistory: true });
    } else if (rows.length > 0) {
      pendingRestoreRef.current = null;
      window.history.replaceState(withoutLiftedId(window.history.state), "", window.location.href);
    }
  }, [rows, liftedId, lift]);

  /**
   * Put the day back. `fromHistory` means the browser already stepped back,
   * so the entry the lift pushed is gone; every other close steps back over it
   * so that Back is not left holding a card that is no longer open.
   */
  const close = useCallback(({ fromHistory = false, restoreFocus = true } = {}) => {
    if (!liftedId) return;
    setLiftedId(null);
    setFrame(null);
    // A lift still waiting for its entry never gets one.
    deferredPushRef.current = null;
    if (sentinelRef.current) {
      sentinelRef.current = false;
      if (!fromHistory && typeof window !== "undefined") {
        ignorePopRef.current = true;
        window.history.back();
      }
    }
    if (!restoreFocus) returnFocusRef.current = null;
  }, [liftedId]);

  /**
   * A close the person asked for (Close, the pile, a swipe down, Escape).
   * With a changed amount open it asks first. Back is not asked: the browser
   * has already left the entry by the time we hear of it.
   */
  const requestClose = useCallback(() => {
    if (!liftedId) return;
    const group = groups.find((entry) => entry.rows.some((row) => row.id === liftedId));
    if (group && unsavedRef.current.has(group.id)) {
      setLeave({ run: () => close() });
      return;
    }
    close();
  }, [liftedId, groups, close]);

  // The card whose details are on screen, chosen or shown automatically.
  const openId = split ? selected : lifted;
  /** Move on from the open card, asking first if a changed amount would go. */
  const moveOn = useCallback((targetId, run) => {
    if (openId && openId !== targetId && unsavedRef.current.has(openId)) setLeave({ run });
    else run();
  }, [openId]);

  // After a close commits: scroll back first, then return focus without
  // scrolling, so the focus move cannot undo the restore.
  const focusedLiftRef = useRef(null);
  useLayoutEffect(() => {
    if (lifted) {
      if (focusedLiftRef.current === lifted) return;
      focusedLiftRef.current = lifted;
      // Keep the scrollport at the lift origin before paint.
      const main = scrollportOf(listRef.current);
      if (main) main.scrollTop = savedScrollRef.current;
      // Focus moves into the lifted card. Its full view is a labelled region
      // that takes focus, so the dog's name is what a screen reader says next.
      detailsRefs.current.get(lifted)?.focus({ preventScroll: true });
      return;
    }
    if (!focusedLiftRef.current) return;
    const focusedGroup = focusedLiftRef.current;
    focusedLiftRef.current = null;
    const main = scrollportOf(listRef.current);
    if (main) main.scrollTop = savedScrollRef.current;
    const id = returnFocusRef.current;
    returnFocusRef.current = null;
    if (id) (headRefs.current.get(id) ?? headRefs.current.get(focusedGroup))?.focus({ preventScroll: true });
  }, [lifted]);

  // Escape closes — unless a dialog opened from the card (the invoice, a
  // confirmation) has it, because that Escape belongs to the dialog.
  useEffect(() => {
    if (!lifted) return undefined;
    const onKeyDown = (event) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      if (document.querySelector('[aria-modal="true"]')) return;
      event.preventDefault();
      requestClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [lifted, requestClose]);

  // The browser's Back and Forward buttons. The entry the browser lands on is
  // the truth, not what this stack last did: an entry naming a dog on the day
  // means that card is lifted; any other entry means the day is at rest. That
  // holds even when this stack is still mounted while the router moves on — a
  // navigation is a transition, so /today stays on screen until the next page
  // has loaded, and a quick Back lands while it is still here.
  useEffect(() => {
    const onPopState = (event) => {
      if (ignorePopRef.current) {
        ignorePopRef.current = false;
        // Our own Back has landed: now push the entry for a card lifted
        // while it was travelling.
        const deferred = deferredPushRef.current;
        deferredPushRef.current = null;
        if (deferred) {
          window.history.pushState({ ...window.history.state, [HISTORY_KEY]: deferred }, "", window.location.href);
          sentinelRef.current = true;
        }
        return;
      }
      const id = liftedIdInHistory(event.state);
      if (id && rowsRef.current.some((row) => row.id === id)) {
        if (liftedId !== id) lift(id, { fromHistory: true });
        else sentinelRef.current = true;
        return;
      }
      if (liftedId) close({ fromHistory: true });
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [close, lift, liftedId]);

  // A card that left the stack while lifted takes its history entry with it.
  useEffect(() => {
    if (liftedId && liftedIndex === -1) close({ restoreFocus: false });
  }, [liftedId, liftedIndex, close]);

  // An attention segment asks for a dog. Put any lifted card back, then bring
  // that dog's strip into view only if it is off screen: the press is
  // deliberate, but a strip already in view needs no scroll.
  useLayoutEffect(() => {
    const id = focusRequest?.id;
    if (!id || !rows.some((row) => row.id === id)) return;
    // Beside the queue the dog's own card stays open; on its own, a lifted card
    // is always put back to show the strip.
    const target = split ? groups.find((group) => group.rows.some((row) => row.id === id))?.id : null;
    moveOn(target, () => {
      if (split) lift(id);
      else if (liftedId) close({ restoreFocus: false });
      revealIdRef.current = id;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reacts to a new request only, not to every row refresh
  }, [focusRequest]);

  useLayoutEffect(() => {
    const id = revealIdRef.current;
    if (!id || lifted) return undefined;
    const list = listRef.current;
    const main = scrollportOf(list);
    if (!main) { revealIdRef.current = null; return undefined; }
    const frameId = requestAnimationFrame(() => {
      revealIdRef.current = null;
      const index = groups.findIndex((group) => group.rows.some((row) => row.id === id));
      if (index < 0) return;
      if (split) {
        headRefs.current.get(groups[index].id)?.scrollIntoView({ block: "nearest" });
        return;
      }
      const offset = list.getBoundingClientRect().top - main.getBoundingClientRect().top
        + layout.positions[index];
      if (offset >= 0 && offset + (heights[groups[index].id]?.resting || STACK_STRIP_HEIGHT) <= main.clientHeight) return;
      main.scrollTo({ top: Math.max(0, main.scrollTop + offset - 12), behavior: reducedMotion ? "instant" : "smooth" });
    });
    return () => cancelAnimationFrame(frameId);
  });

  const toggle = useCallback((id) => {
    // Pile cards are inert, so another card's strip cannot be pressed while
    // one is lifted; if it is reached some other way it puts the day back.
    if (split) {
      moveOn(id, () => lift(id));
      return;
    }
    if (liftedId === id) requestClose();
    else if (liftedId) close({ restoreFocus: false });
    else lift(id);
  }, [liftedId, close, requestClose, lift, split, moveOn]);

  if (rows.length === 0) {
    return (
      <p className="px-4 py-10 text-center text-sm text-slate-500">{emptyMessage}</p>
    );
  }

  const motion = reducedMotion ? "reduced" : "full";
  const transition = reducedMotion ? "none" : undefined;

  const liftedHeight = frame ? frame.bottom - frame.top : null;
  const detailsLimit = liftedHeight == null ? null : Math.max(
    44, liftedHeight - (heights[lifted]?.height || STACK_STRIP_HEIGHT) - (layout.pile ? layout.pile.height + 8 : 0),
  );

  return (
    <div className="day-wallet-frame" data-lifted={lifted ? "true" : "false"}>
      <ul
        ref={listRef}
        data-day-stack
        data-split={split}
        data-motion={motion}
        data-dragging={refresh.dragging ? "true" : "false"}
        className="day-wallet-stack m-0 list-none p-0"
        style={{ height: split ? undefined : layout.height, "--queue-rows": groups.length, "--wallet-overlap": `${STACK_OVERLAP}px`,
          "--wallet-split-limit": pane ? `${pane.limit}px` : undefined, "--wallet-split-rise": pane ? `${pane.rise}px` : undefined }}
      >
        {groups.map((group, index) => {
          const isLifted = group.id === (split ? selected : lifted);
          const inPile = !!lifted && !isLifted;
          const matched = highlightIds && group.rows.some((row) => highlightIds.has(row.id));
          const cardProps = {
            stackStyle: {
              outline: matched && !lifted ? "2px solid var(--card-ink)" : undefined,
              outlineOffset: matched && !lifted ? "-3px" : undefined,
              gridRow: split ? index + 1 : undefined,
              "--wallet-y": `${layout.positions[index]}px`,
              "--wallet-details-limit": isLifted && liftedHeight > 0 ? `${detailsLimit}px` : undefined,
              zIndex: split ? undefined : isLifted ? groups.length + 2 : index + 1,
              transition,
            },
            clip: inPile ? PILE_TAP_MIN : null,
            lifted: isLifted,
            inPile,
            dateLabel,
            headRef: (node) => {
              if (node) headRefs.current.set(group.id, node);
              else headRefs.current.delete(group.id);
            },
            detailsRef: (node) => {
              if (node) detailsRefs.current.set(group.id, node);
              else detailsRefs.current.delete(group.id);
            },
            dayClosed,
            dimmed: !!highlightIds && !matched,
            onToggle: () => toggle(group.id),
            onClose: split ? undefined : requestClose,
            onUnsavedChange: (unsaved) => {
              // Keep a card that opened by itself from changing under the editor.
              if (unsaved && split && !liftedId) lift(group.id);
              if (unsaved) unsavedRef.current.add(group.id);
              else unsavedRef.current.delete(group.id);
            },
          };
          const dogs = group.rows.map((row) => ({
            row,
            muted: matched && !highlightIds.has(row.id),
            display: resolve(row.booking),
            welfare: getWelfare(row.booking),
            payment: paymentOf(row.booking),
            lastVisit: formatLastVisit(lastVisitFor(row.booking)),
            photoPath: photoPathFor?.(row.booking) ?? null,
            onTheWay: !!onTheWaySignals?.[row.id],
            token: tokensById?.get(row.id) ?? null,
            onAction,
            onNewBooking,
            onCollectWithPayment,
            onSetPrice,
            onOpenInvoice,
            busy: !!busyIds?.has(row.id),
          }));
          return dogs.length > 1
            ? <HouseholdCard key={group.id} dogs={dogs} {...cardProps}
                onSavePayment={onSaveHouseholdPayment} onCheckIn={onCheckInHousehold} />
            : <StackCard key={group.id} {...dogs[0]} {...cardProps} />;
        })}
      </ul>
      {lifted && layout.pile ? (
        <StackPile
          top={layout.pile.top}
          height={layout.pile.height}
          count={layout.pile.count}
          zIndex={1}
          onClose={requestClose}
        />
      ) : null}
      {leave ? (
        <ConfirmDialog
          title="Leave check-out?"
          body="The check-out isn't finished, so nothing has been saved yet."
          confirmLabel="Leave"
          cancelLabel="Keep checking out"
          onClose={() => setLeave(null)}
          onConfirm={() => {
            setLeave(null);
            leave.run();
          }}
        />
      ) : null}
    </div>
  );
}
