import { describe, it, expect } from "vitest";
import {
  buildCollectedRows,
  buildDayStack,
  adjustCheckoutAmount,
  checkoutAmount,
  checkoutAmountNote,
  checkoutChain,
  nextCheckoutStep,
  parseCheckoutAmount,
  ownerSurname,
  selectCollected,
  stackConfirmation,
  READY_OVERDUE_MINUTES,
} from "./dayStack";
import { buildTakingsByMethod } from "./today";
import { BOOKING_STATUS, NO_SHOW_REASON } from "../constants/index";
import type { Booking } from "../types/index";

// 10:15 in London, British Summer Time. Chosen so the BST offset is doing real
// work: a stamp written as UTC has to come back as the London wall clock.
const NOW = new Date("2026-07-02T09:15:00Z");
const TODAY = "2026-07-02";
const OTHER_DAY = "2026-07-09";

function bk(partial: Partial<Booking>): Booking {
  return { _bookingDate: TODAY, service: "full-groom", ...partial } as Booking;
}

/** Minutes before NOW, as an ISO stamp. */
function agoIso(minutes: number): string {
  return new Date(NOW.getTime() - minutes * 60_000).toISOString();
}

const stack = (bookings: Booking[], dateStr = TODAY, breedById = {}) =>
  buildDayStack({ bookings, dateStr, now: NOW, breedById });

describe("buildDayStack ordering", () => {
  it("keeps strict appointment order regardless of status", () => {
    // Deliberately adversarial: the statuses are in reverse order of time, so
    // any grouping or re-sort by status would be visible immediately.
    const rows = stack([
      bk({ id: "d", slot: "13:00", status: BOOKING_STATUS.BOOKED }),
      bk({ id: "a", slot: "08:30", status: BOOKING_STATUS.READY_FOR_COLLECTION, readyAt: agoIso(10) }),
      bk({ id: "c", slot: "11:00", status: BOOKING_STATUS.ARRIVED, checkedInAt: agoIso(20) }),
      bk({ id: "b", slot: "09:30", status: BOOKING_STATUS.ARRIVED, checkedInAt: agoIso(40) }),
    ]);
    expect(rows.map((r) => r.id)).toEqual(["a", "b", "c", "d"]);
  });

  it("puts a booking with no slot last rather than dropping it", () => {
    const rows = stack([
      bk({ id: "none", status: BOOKING_STATUS.BOOKED }),
      bk({ id: "timed", slot: "12:00", status: BOOKING_STATUS.BOOKED }),
    ]);
    expect(rows.map((r) => r.id)).toEqual(["timed", "none"]);
    expect(rows[1].time).toBeNull();
  });
});

describe("buildDayStack membership", () => {
  // The stack is an ALLOW-LIST of the four active statuses plus a recoverable
  // no-show. These tests state
  // both halves: what is shown, and what is deliberately not.

  it("shows the four active statuses, in appointment order", () => {
    const rows = stack([
      bk({ id: "ready", slot: "11:00", status: BOOKING_STATUS.READY_FOR_COLLECTION, readyAt: agoIso(5) }),
      bk({ id: "booked", slot: "08:30", status: BOOKING_STATUS.BOOKED }),
      bk({ id: "arrived", slot: "10:00", status: BOOKING_STATUS.ARRIVED, checkedInAt: agoIso(20) }),
      bk({ id: "reconfirmed", slot: "09:00", status: BOOKING_STATUS.RECONFIRMED }),
    ]);
    expect(rows.map((r) => r.id)).toEqual(["booked", "reconfirmed", "arrived", "ready"]);
  });

  it("keeps appointment order, not status order", () => {
    // The whole point of the stack: a dog's position is when it is due, not
    // how far through its day it is. Changing a status must not reorder it.
    const rows = stack([
      bk({ id: "late-but-ready", slot: "12:00", status: BOOKING_STATUS.READY_FOR_COLLECTION, readyAt: agoIso(5) }),
      bk({ id: "early-but-booked", slot: "08:30", status: BOOKING_STATUS.BOOKED }),
    ]);
    expect(rows.map((r) => r.id)).toEqual(["early-but-booked", "late-but-ready"]);
  });

  it("keeps a no-show visible so staff can correct it", () => {
    const rows = stack([
      bk({ id: "ns", slot: "09:00", status: BOOKING_STATUS.NO_SHOW, cancelReason: NO_SHOW_REASON }),
      bk({ id: "live", slot: "12:00", status: BOOKING_STATUS.BOOKED }),
    ]);
    expect(rows.map((r) => r.id)).toEqual(["ns", "live"]);
    expect(rows[0].entry.stage).toBe("noShow");
  });

  it("keeps the pre-migration no-show shape recoverable too", () => {
    // Cancelled + cancel_reason = 'No-show'. Nothing writes this any more, but
    // a row that escaped conversion still needs the same way back.
    const rows = stack([
      bk({ id: "old-ns", slot: "09:00", status: BOOKING_STATUS.CANCELLED, cancelReason: NO_SHOW_REASON }),
    ]);
    expect(rows.map((r) => r.id)).toEqual(["old-ns"]);
    expect(rows[0].entry.stage).toBe("noShow");
  });

  it("leaves an ordinary cancellation out", () => {
    const rows = stack([
      bk({
        id: "c",
        slot: "09:00",
        status: BOOKING_STATUS.CANCELLED,
        cancelReason: "Rescheduled via WhatsApp",
      }),
    ]);
    expect(rows).toEqual([]);
  });

  it("drops a collected dog — it belongs in the summary, not the stack", () => {
    const rows = stack([
      bk({ id: "done", slot: "09:00", status: BOOKING_STATUS.COMPLETED, completedAt: agoIso(5) }),
    ]);
    expect(rows).toEqual([]);
  });

  it("admits nothing it has not been told about", () => {
    // An allow-list fails closed: a status invented later is invisible until
    // somebody decides it belongs here.
    const rows = stack([bk({ id: "weird", slot: "09:00", status: "Awaiting deposit" as never })]);
    expect(rows).toEqual([]);
  });
});

describe("buildDayStack timing", () => {
  it("counts a checked-in dog's time on site from checked_in_at", () => {
    const [row] = stack([
      bk({ id: "x", slot: "08:30", status: BOOKING_STATUS.ARRIVED, checkedInAt: agoIso(135) }),
    ]);
    expect(row.timing).toBe("2 hrs 15 min");
    expect(row.urgent).toBe(false);
  });

  it("reads elapsed time correctly across the BST offset", () => {
    // 08:30 London on a BST day is 07:30 UTC. If the stamp were read as a naive
    // local time the answer would be an hour out.
    const [row] = stack([
      bk({
        id: "bst",
        slot: "08:30",
        status: BOOKING_STATUS.ARRIVED,
        checkedInAt: "2026-07-02T07:30:00Z",
      }),
    ]);
    expect(row.timing).toBe("1 hr 45 min");
  });

  it("marks a long stay on site as urgent", () => {
    const [row] = stack([
      bk({ id: "x", slot: "08:30", status: BOOKING_STATUS.ARRIVED, checkedInAt: agoIso(200) }),
    ]);
    expect(row.urgent).toBe(true);
  });

  it("counts a ready dog's wait from ready_at", () => {
    const [row] = stack([
      bk({ id: "x", slot: "09:00", status: BOOKING_STATUS.READY_FOR_COLLECTION, readyAt: agoIso(20) }),
    ]);
    expect(row.timing).toBe("waiting 20 min");
    expect(row.readyOverdue).toBe(false);
  });

  it(`flags a wait past ${READY_OVERDUE_MINUTES} minutes as overdue`, () => {
    const under = stack([
      bk({
        id: "u",
        slot: "09:00",
        status: BOOKING_STATUS.READY_FOR_COLLECTION,
        readyAt: agoIso(READY_OVERDUE_MINUTES - 1),
      }),
    ])[0];
    const over = stack([
      bk({
        id: "o",
        slot: "09:00",
        status: BOOKING_STATUS.READY_FOR_COLLECTION,
        readyAt: agoIso(READY_OVERDUE_MINUTES),
      }),
    ])[0];
    expect(under.readyOverdue).toBe(false);
    expect(over.readyOverdue).toBe(true);
    expect(over.urgent).toBe(true);
  });

  it("counts down to the next dog's appointment", () => {
    const [row] = stack([bk({ id: "x", slot: "11:00", status: BOOKING_STATUS.BOOKED })]);
    expect(row.timing).toBe("in 45 min");
    expect(row.countdown).toBe(true);
    expect(row.urgent).toBe(false);
  });

  it("carries exactly one countdown, on the next dog not yet arrived", () => {
    // 10:15 now. 09:00 is late, 10:00 is in with us, 11:00 is next; 11:30 and
    // 12:00 are later in the day and say nothing about time at all.
    const rows = stack([
      bk({ id: "late", slot: "09:00", status: BOOKING_STATUS.BOOKED }),
      bk({ id: "in", slot: "10:00", status: BOOKING_STATUS.ARRIVED, checkedInAt: agoIso(20) }),
      bk({ id: "next", slot: "11:00", status: BOOKING_STATUS.RECONFIRMED }),
      bk({ id: "later", slot: "11:30", status: BOOKING_STATUS.BOOKED }),
      bk({ id: "later-still", slot: "12:00", status: BOOKING_STATUS.BOOKED }),
    ]);
    expect(rows.filter((row) => row.countdown).map((row) => row.id)).toEqual(["next"]);
    expect(rows.find((row) => row.id === "late")!.timing).toBe("1 hr 15 min late");
    expect(rows.find((row) => row.id === "in")!.timing).toBe("20 min");
    expect(rows.find((row) => row.id === "later")!.timing).toBeNull();
    expect(rows.find((row) => row.id === "later-still")!.timing).toBeNull();
    expect(rows.some((row) => /away/.test(row.timing ?? ""))).toBe(false);
  });

  it("says a reconfirmed dog that has not turned up is late, like any other", () => {
    const [row] = stack([bk({ id: "x", slot: "09:00", status: BOOKING_STATUS.RECONFIRMED })]);
    expect(row.timing).toBe("1 hr 15 min late");
    expect(row.urgent).toBe(true);
    expect(row.countdown).toBe(false);
  });

  it("moves the countdown on once that dog is checked in", () => {
    const before = stack([
      bk({ id: "a", slot: "11:00", status: BOOKING_STATUS.BOOKED }),
      bk({ id: "b", slot: "11:30", status: BOOKING_STATUS.BOOKED }),
    ]);
    const after = stack([
      bk({ id: "a", slot: "11:00", status: BOOKING_STATUS.ARRIVED, checkedInAt: agoIso(1) }),
      bk({ id: "b", slot: "11:30", status: BOOKING_STATUS.BOOKED }),
    ]);
    expect(before.find((row) => row.countdown)!.id).toBe("a");
    expect(after.find((row) => row.id === "a")!.countdown).toBe(false);
    expect(after.find((row) => row.countdown)!.id).toBe("b");
    expect(after.find((row) => row.id === "b")!.timing).toBe("in 1 hr 15 min");
  });

  it("gives two dogs in the same slot one countdown between them, and both their times", () => {
    const rows = stack([
      bk({ id: "first", slot: "11:00", status: BOOKING_STATUS.BOOKED }),
      bk({ id: "second", slot: "11:00", status: BOOKING_STATUS.BOOKED }),
    ]);
    expect(rows.map((row) => row.time)).toEqual(["11:00", "11:00"]);
    expect(rows.filter((row) => row.countdown)).toHaveLength(1);
  });

  it("says 'due now' inside the late-arrival grace rather than a negative countdown", () => {
    // 10:15 now, 10:10 slot: past, but not yet late.
    const [row] = stack([bk({ id: "x", slot: "10:10", status: BOOKING_STATUS.BOOKED })]);
    expect(row.timing).toBe("due now");
    expect(row.countdown).toBe(true);
  });

  it("shows no countdown on another day", () => {
    const rows = stack([bk({ id: "x", slot: "11:00", status: BOOKING_STATUS.BOOKED, _bookingDate: OTHER_DAY })], OTHER_DAY);
    expect(rows[0].countdown).toBe(false);
    expect(rows[0].timing).toBeNull();
  });

  it("states lateness once a dog is overdue", () => {
    const [row] = stack([bk({ id: "x", slot: "09:00", status: BOOKING_STATUS.BOOKED })]);
    expect(row.timing).toBe("1 hr 15 min late");
    expect(row.urgent).toBe(true);
  });

  it("stops counting and says 'No arrival' once lateness stops meaning anything", () => {
    // 08:00 against a 10:15 clock is 2 hrs 15 min. Nobody reads that as late.
    const [row] = stack([bk({ id: "x", slot: "08:00", status: BOOKING_STATUS.BOOKED })]);
    expect(row.timing).toBe("No arrival");
    expect(row.urgent).toBe(true);
  });

});

describe("buildDayStack degrades quietly", () => {
  // Bookings from before July 2026 carry no lifecycle stamps and never will:
  // the migration that added them could not backfill. A row that says "n/a" is
  // worse than one that simply does not mention the time.
  it("says nothing about a checked-in dog with no arrival stamp", () => {
    const [row] = stack([
      bk({ id: "legacy", slot: "09:00", status: BOOKING_STATUS.ARRIVED, checkedInAt: null }),
    ]);
    expect(row.timing).toBeNull();
    expect(row.urgent).toBe(false);
  });

  it("says nothing about a ready dog with no ready stamp", () => {
    const [row] = stack([
      bk({ id: "legacy", slot: "09:00", status: BOOKING_STATUS.READY_FOR_COLLECTION, readyAt: null }),
    ]);
    expect(row.timing).toBeNull();
    expect(row.readyOverdue).toBe(false);
  });

  it("shows no live timing at all on a browsed date", () => {
    const rows = buildDayStack({
      bookings: [
        bk({
          id: "x",
          _bookingDate: OTHER_DAY,
          slot: "09:00",
          status: BOOKING_STATUS.ARRIVED,
          checkedInAt: agoIso(60),
        }),
      ],
      dateStr: OTHER_DAY,
      now: NOW,
    });
    expect(rows[0].timing).toBeNull();
    expect(rows[0].urgent).toBe(false);
  });
});

describe("buildDayStack subtitle", () => {
  it("joins breed and service", () => {
    const [row] = stack(
      [bk({ id: "x", slot: "09:00", status: BOOKING_STATUS.BOOKED, service: "bath-and-brush" })],
      TODAY,
      { x: "Cockapoo" },
    );
    expect(row.subtitle).toBe("Cockapoo · Bath & Brush");
  });

  it("omits an unknown breed without leaving a stray separator", () => {
    const [row] = stack([bk({ id: "x", slot: "09:00", status: BOOKING_STATUS.BOOKED })]);
    expect(row.subtitle).toBe("Full Groom");
  });
});

describe("selectCollected", () => {
  it("returns collected dogs, most recent first, and nothing else", () => {
    const collected = selectCollected(
      [
        bk({ id: "early", slot: "09:00", status: BOOKING_STATUS.COMPLETED, completedAt: agoIso(90) }),
        bk({ id: "late", slot: "10:00", status: BOOKING_STATUS.COMPLETED, completedAt: agoIso(5) }),
        bk({ id: "waiting", slot: "11:00", status: BOOKING_STATUS.READY_FOR_COLLECTION }),
      ],
      TODAY,
      NOW,
    );
    expect(collected.map((b) => b.id)).toEqual(["late", "early"]);
  });

  it("sorts a dog with no completion stamp last rather than dropping it", () => {
    const collected = selectCollected(
      [
        bk({ id: "nostamp", slot: "09:00", status: BOOKING_STATUS.COMPLETED, completedAt: null }),
        bk({ id: "stamped", slot: "10:00", status: BOOKING_STATUS.COMPLETED, completedAt: agoIso(5) }),
      ],
      TODAY,
      NOW,
    );
    expect(collected.map((b) => b.id)).toEqual(["stamped", "nostamp"]);
  });
});

// ---- The check-out chain ------------------------------------------------------

describe("checkoutChain", () => {
  it("pays and hands back in one press, at the balance owed", () => {
    expect(checkoutChain({ step: null, amountDue: 42 }).map((b) => b.label))
      .toEqual(["Cash £42", "Card £42", "Change amount"]);
  });

  it("writes a genuine 50p balance in full", () => {
    expect(checkoutChain({ step: null, amountDue: 42.5 })[0].label).toBe("Cash £42.50");
  });

  it("is a bare handover when nothing is owed, or the balance is unknown", () => {
    expect(checkoutChain({ step: null, amountDue: 0 }).map((b) => b.label)).toEqual(["Collected"]);
    expect(checkoutChain({ step: null, amountDue: null }).map((b) => b.label)).toEqual(["Collected"]);
  });

  it("ignores an edited figure until the editor is open", () => {
    expect(checkoutChain({ step: null, amountDue: 42, amount: 50 })[0].label).toBe("Cash £42");
  });

  it("follows the edited figure, with a way back to the balance", () => {
    expect(checkoutChain({ step: "adjust", amountDue: 42, amount: 47 }).map((b) => b.label))
      .toEqual(["Cash £47", "Card £47", "Back to £42"]);
  });

  it("disables the pay buttons on a figure that cannot be taken", () => {
    for (const amount of [0, -3, 1200, NaN]) {
      const [cash, card] = checkoutChain({ step: "adjust", amountDue: 42, amount });
      expect(cash).toMatchObject({ label: "Cash", disabled: true });
      expect(card).toMatchObject({ label: "Card", disabled: true });
    }
  });
});

describe("nextCheckoutStep", () => {
  it("writes on any pay press", () => {
    expect(nextCheckoutStep("cash")).toBe("done");
    expect(nextCheckoutStep("card")).toBe("done");
    expect(nextCheckoutStep("collect")).toBe("done");
  });

  it("opens and closes the amount editor", () => {
    expect(nextCheckoutStep("adjust")).toBe("adjust");
    expect(nextCheckoutStep("reset")).toBeNull();
  });
});

describe("check-out amount", () => {
  it("takes the edited figure, else the balance", () => {
    expect(checkoutAmount({ amountDue: 42, amount: null })).toBe(42);
    expect(checkoutAmount({ amountDue: 42, amount: 47.5 })).toBe(47.5);
    expect(checkoutAmount({ amountDue: 0, amount: 10 })).toBeNull();
    expect(checkoutAmount({ amountDue: 42, amount: 1000 })).toBeNull();
  });

  it("nudges in whole pence and never below zero", () => {
    expect(adjustCheckoutAmount(42, 5)).toBe(47);
    expect(adjustCheckoutAmount(0.5, -1)).toBe(0);
    expect(adjustCheckoutAmount(0.1, 0.2)).toBe(0.3);
  });

  it("reads what staff type", () => {
    expect(parseCheckoutAmount("4,25")).toBeNull();
    expect(parseCheckoutAmount("4.25")).toBe(4.25);
    expect(parseCheckoutAmount("£4,250.00")).toBeNull();
    expect(parseCheckoutAmount("£47.50")).toBe(47.5);
    expect(parseCheckoutAmount(" 42 ")).toBe(42);
    expect(parseCheckoutAmount(".5")).toBe(0.5);
    for (const bad of ["", "abc", "-5", "4.567", "42."]) {
      expect(parseCheckoutAmount(bad)).toBeNull();
    }
  });

  it("says plainly how the figure compares with the usual", () => {
    expect(checkoutAmountNote(42, 47)).toBe("£5 more than the usual £42");
    expect(checkoutAmountNote(42, 40)).toBe("£2 less than the usual £42");
    expect(checkoutAmountNote(42, 42)).toBeNull();
    expect(checkoutAmountNote(42, 0)).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// The collected list (#878, finding 2)
//
// A dog handed back without paying was invisible on /today: it left the stack
// when it reached `collected`, and the summary below the stack only listed
// bookings that `buildTakingsByMethod` had counted — which is Paid-in-Full
// rows only. So the one case that costs the salon money was the one case the
// screen said nothing about. The board it replaced showed every collected dog.
describe("buildCollectedRows", () => {
  const NOW_C = new Date("2026-07-02T13:00:00Z");
  const DAY = "2026-07-02";

  const collectedBooking = (over: Record<string, unknown>) => ({
    dogName: "Dog",
    slot: "09:00",
    status: BOOKING_STATUS.COMPLETED,
    service: "full-groom",
    size: "small",
    _bookingDate: DAY,
    ...over,
  }) as never;

  const BOOKINGS_C = [
    collectedBooking({
      id: "settled",
      dogName: "Luna",
      payment: "Paid in Full",
      paymentMethod: "card",
      paidAmount: 42,
      completedAt: "2026-07-02T12:00:00Z",
    }),
    collectedBooking({
      id: "walked",
      dogName: "Bramble",
      payment: "Due at Pick-up",
      completedAt: "2026-07-02T12:30:00Z",
    }),
  ];

  const rowsFor = (bookings = BOOKINGS_C) => buildCollectedRows(
    selectCollected(bookings, DAY, NOW_C),
    buildTakingsByMethod(bookings as never),
  );

  it("lists the dog that went home without paying", () => {
    const rows = rowsFor();
    expect(rows.map((r) => String(r.booking.id))).toContain("walked");
  });

  it("marks it as owing, with the amount still outstanding", () => {
    const owing = rowsFor().find((r) => String(r.booking.id) === "walked");
    expect(owing?.settled).toBe(false);
    expect(owing?.amount).toBe(42);
    expect(owing?.label).toBe("owed");
  });

  it("takes a settled row's figure from the takings, so the list adds up", () => {
    const settled = rowsFor().find((r) => String(r.booking.id) === "settled");
    expect(settled?.settled).toBe(true);
    expect(settled?.amount).toBe(42);
    expect(settled?.label).toBe("Card");
  });

  it("keeps the whole list in collection order, newest first", () => {
    // Not settled-first, and not unpaid-first: the question staff ask of this
    // list is "who has just gone?", and an unpaid dog is not less recent.
    expect(rowsFor().map((r) => String(r.booking.id))).toEqual(["walked", "settled"]);
  });

  it("counts only what was actually taken toward the total", () => {
    const takings = buildTakingsByMethod(BOOKINGS_C as never);
    expect(takings.total).toBe(42);
    expect(rowsFor()).toHaveLength(2);
  });
});

describe("stackConfirmation", () => {
  const entry = (booking: Record<string, unknown>, extra: Record<string, unknown> = {}) => ({
    booking: { status: BOOKING_STATUS.BOOKED, ...booking },
    isUnconfirmed: false,
    ...extra,
  });

  it("reads a reminder with no answer as unconfirmed", () => {
    expect(stackConfirmation(entry({ reminderState: "sent" }, { isUnconfirmed: true }))).toBe("unconfirmed");
  });

  it("reads a recorded confirmation, or a reply found in the inbox, as confirmed", () => {
    expect(stackConfirmation(entry({ reminderState: "confirmed" }))).toBe("confirmed");
    expect(stackConfirmation(entry({ reminderState: "sent" }, { chatConfirmation: { text: "yes" } }))).toBe("confirmed");
  });

  it("says nothing when there is nothing to wait for yet", () => {
    expect(stackConfirmation(entry({ reminderState: "none" }))).toBeNull();
  });

  it("leaves every status past Booked to the status itself", () => {
    for (const status of [BOOKING_STATUS.RECONFIRMED, BOOKING_STATUS.ARRIVED, BOOKING_STATUS.READY_FOR_COLLECTION]) {
      expect(stackConfirmation(entry({ status, reminderState: "sent" }, { isUnconfirmed: true }))).toBeNull();
    }
    expect(stackConfirmation(null)).toBeNull();
  });
});

describe("ownerSurname", () => {
  it("takes the last word of the owner's name", () => {
    expect(ownerSurname("Sarah Jane Smith")).toBe("Smith");
    expect(ownerSurname("  Cher ")).toBe("Cher");
    expect(ownerSurname("")).toBe("");
    expect(ownerSurname(null)).toBe("");
  });
});
