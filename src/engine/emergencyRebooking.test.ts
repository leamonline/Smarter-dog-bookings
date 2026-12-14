import { afterEach, describe, expect, it } from "vitest";
import { BOOKING_STATUS, DOG_SIZE } from "../constants/salon";
import type { Booking, BookingsByDate, DaySettings, Dog, Human } from "../types/index";
import { isEmergencyRebookingEnabled } from "../lib/emergencyRebookingFlag";
import {
  activateDemoEmergencyClosure,
  approveDemoEmergencyNotifications,
  computeEligibleSlotsForVisit,
  demoStaffResolveVisit,
  previewDemoEmergencyClosure,
  resetDemoEmergencyRebookingStore,
  resolveDemoCustomerInvitation,
  submitDemoCustomerChoice,
  type DemoStoreContext,
} from "./emergencyRebooking";

function makeBooking(overrides: Partial<Booking> = {}): Booking {
  return {
    id: overrides.id ?? "b-1",
    dogName: overrides.dogName ?? "Poppy",
    breed: "Cockapoo",
    size: overrides.size ?? DOG_SIZE.SMALL,
    service: "full-groom",
    owner: overrides.owner ?? "Alice Smith",
    status: overrides.status ?? BOOKING_STATUS.BOOKED,
    slot: overrides.slot ?? "08:30",
    addons: [],
    pickupBy: "",
    payment: "Deposit Paid",
    confirmed: true,
    dogNameSnapshot: null,
    breedSnapshot: null,
    ownerNameSnapshot: null,
    whatsappConversationId: null,
    whatsappMessageId: null,
    staffCapacityOverride: false,
    staffCapacityOverrideBy: null,
    staffCapacityOverrideAt: null,
    reminderConfirmedAt: null,
    _dogId: overrides._dogId ?? "d-1",
    _ownerId: overrides._ownerId ?? "h-1",
    _pickupById: null,
    _bookingDate: overrides._bookingDate ?? "2099-06-08",
    _groupId: overrides._groupId ?? null,
    ...overrides,
  };
}

function makeFixtureContext(): DemoStoreContext {
  const humans: Record<string, Human> = {
    "h-1": {
      id: "h-1",
      fullName: "Alice Smith",
      name: "Alice",
      surname: "Smith",
      phone: "07700900111",
      sms: true,
      whatsapp: true,
      email: "alice@example.test",
      fb: "",
      insta: "",
      tiktok: "",
      address: "",
      notes: "",
      historyFlag: "",
      reminderHours: 24,
      reminderChannels: ["whatsapp", "sms"],
      trustedIds: [],
      trustedContacts: [],
    },
    "h-2": {
      id: "h-2",
      fullName: "Bob Jones",
      name: "Bob",
      surname: "Jones",
      phone: "07700900222",
      sms: true,
      whatsapp: true,
      email: "bob@example.test",
      fb: "",
      insta: "",
      tiktok: "",
      address: "",
      notes: "",
      historyFlag: "",
      reminderHours: 24,
      reminderChannels: ["whatsapp"],
      trustedIds: [],
      trustedContacts: [],
    },
  };

  const dogs: Record<string, Dog> = {
    "d-1": {
      id: "d-1",
      name: "Poppy",
      breed: "Cockapoo",
      age: "3",
      size: DOG_SIZE.SMALL,
      humanId: "h-1",
      _humanId: "h-1",
      alerts: [],
      groomNotes: "",
      customPrice: undefined,
    },
    "d-2": {
      id: "d-2",
      name: "Bramble",
      breed: "Labrador",
      age: "4",
      size: DOG_SIZE.LARGE,
      humanId: "h-1",
      _humanId: "h-1",
      alerts: [],
      groomNotes: "",
      customPrice: undefined,
    },
    "d-3": {
      id: "d-3",
      name: "Milo",
      breed: "Terrier",
      age: "2",
      size: DOG_SIZE.SMALL,
      humanId: "h-1",
      _humanId: "h-1",
      alerts: [],
      groomNotes: "",
      customPrice: undefined,
    },
    "d-4": {
      id: "d-4",
      name: "Bella",
      breed: "Poodle",
      age: "5",
      size: DOG_SIZE.MEDIUM,
      humanId: "h-2",
      _humanId: "h-2",
      alerts: [],
      groomNotes: "",
      customPrice: undefined,
    },
  };

  const bookingsByDate: BookingsByDate = {
    // 2099-06-08 = Monday
    "2099-06-08": [
      // Alice Visit 1: 2-dog group
      makeBooking({ id: "b-1", _dogId: "d-1", dogName: "Poppy", slot: "08:30", _groupId: "g-1", _ownerId: "h-1" }),
      makeBooking({ id: "b-2", _dogId: "d-2", dogName: "Bramble", size: DOG_SIZE.LARGE, slot: "10:30", _groupId: "g-1", _ownerId: "h-1" }),
      // Alice Visit 2: separate singleton visit on the SAME day!
      makeBooking({ id: "b-3", _dogId: "d-3", dogName: "Milo", slot: "11:00", _groupId: null, _ownerId: "h-1" }),
      // Excluded & flagged appointments:
      makeBooking({ id: "b-4", _dogId: "d-4", dogName: "Bella", owner: "Bob Jones", _ownerId: "h-2", slot: "12:00", status: BOOKING_STATUS.COMPLETED }),
      makeBooking({ id: "b-5", _dogId: "d-4", dogName: "Bella", owner: "Bob Jones", _ownerId: "h-2", slot: "12:30", status: BOOKING_STATUS.ARRIVED }),
    ],
    // 2099-06-15 = Monday (open)
    "2099-06-15": [],
    // 2099-06-18 = Thursday (normally closed)
    "2099-06-18": [],
  };

  const daySettings: Record<string, DaySettings> = {
    "2099-06-08": { isOpen: true, overrides: {}, immediateSlots: [], extraSlots: [], closures: [] },
    "2099-06-15": { isOpen: true, overrides: {}, immediateSlots: [], extraSlots: [], closures: [] },
  };

  return { bookingsByDate, daySettings, dogs, humans };
}

describe("emergencyRebooking engine", () => {
  afterEach(() => {
    resetDemoEmergencyRebookingStore();
  });

  it("keeps Emergency Rebooking feature flag disabled by default", () => {
    expect(isEmergencyRebookingEnabled(undefined)).toBe(false);
    expect(isEmergencyRebookingEnabled("")).toBe(false);
    expect(isEmergencyRebookingEnabled("0")).toBe(false);
    expect(isEmergencyRebookingEnabled("1")).toBe(true);
  });

  it("excludes Completed/Cancelled/No-show, flags Arrived, and never merges same-customer distinct visits", () => {
    const ctx = makeFixtureContext();
    const preview = previewDemoEmergencyClosure(ctx, "2099-06-08", ["2099-06-15", "2099-06-18"]);

    expect(preview.totalAffectedVisits).toBe(2);
    expect(preview.totalAffectedDogs).toBe(3);
    expect(preview.excludedBookings.map((b) => b.bookingId)).toEqual(["b-4"]);
    expect(preview.flaggedVisits.map((f) => f.flagReason)).toEqual(["already_started"]);
    const thursday = preview.replacementDateAssessments.find((d) => d.date === "2099-06-18");
    expect(thursday?.wasNormallyClosed).toBe(true);
  });

  it("enforces replacement date rules, separate notification approval, and automatic reservation release", () => {
    const ctx = makeFixtureContext();

    // Normally closed Thursday rejected without staffingAuthorised
    expect(() =>
      activateDemoEmergencyClosure(ctx, {
        idempotencyKey: "k-bad",
        closureDate: "2099-06-08",
        reasonCode: "staff_sickness",
        replacementDates: [{ date: "2099-06-18", staffingAuthorised: false }],
      }),
    ).toThrow(/staffing authorisation/i);

    // Valid activation -> notifications start in awaiting_approval
    const dash = activateDemoEmergencyClosure(ctx, {
      idempotencyKey: "k-1",
      closureDate: "2099-06-08",
      reasonCode: "staff_sickness",
      replacementDates: [
        { date: "2099-06-15" },
        { date: "2099-06-18", staffingAuthorised: true, staffingNote: "Cover confirmed" },
      ],
    });
    expect(dash.closure.status).toBe("active");
    expect(dash.visits).toHaveLength(2);
    expect(dash.visits.every((v) => v.notifications[0].state === "awaiting_approval")).toBe(true);

    // Separate confirmation approves & issues synthetic invitation tokens
    const approved = approveDemoEmergencyNotifications(dash.closure.id, null)!;
    const visit1 = approved.visits[0];
    const visit2 = approved.visits[1];
    expect(visit1.demoInvitationToken).toBeTruthy();

    // Customer resolves Visit 1 -> closure stays active with 1 unresolved visit remaining
    const resolvedInv = resolveDemoCustomerInvitation(
      visit1.demoInvitationToken!,
      ctx.bookingsByDate,
      ctx.daySettings,
    );
    expect(resolvedInv.status).toBe("active");

    const r1 = submitDemoCustomerChoice({
      token: visit1.demoInvitationToken!,
      action: "rebook",
      targetDate: "2099-06-15",
      allocations: visit1.originalLines.map((l, idx) => ({
        bookingId: l.bookingId,
        dogId: l.dogId,
        slot: idx === 0 ? "08:30" : "10:30",
      })),
    });
    expect(r1.closureAutoReleased).toBe(false);

    // Customer declines dates for Visit 2 -> closure remains active until staff final resolution
    const r2Decline = submitDemoCustomerChoice({
      token: visit2.demoInvitationToken!,
      action: "decline_dates",
      note: "Away that week",
    });
    expect(r2Decline.closureAutoReleased).toBe(false);

    // Staff resolves Visit 2 -> closure automatically resolves and releases reservations!
    const finalDash = demoStaffResolveVisit(
      ctx,
      visit2.id,
      "cancelled_by_agreement",
      "Customer agreed cancellation",
      true,
    )!;
    expect(finalDash.closure.status).toBe("resolved");
    expect(finalDash.reservations.every((r) => r.status === "released")).toBe(true);
    expect(finalDash.events.some((e) => e.eventType === "auto_release_completed")).toBe(true);
  });

  it("releases reservations immediately for zero-affected-visit closures", () => {
    const ctx = makeFixtureContext();
    const dash = activateDemoEmergencyClosure(ctx, {
      idempotencyKey: "k-zero",
      closureDate: "2099-06-22",
      reasonCode: "emergency_closure",
      replacementDates: [{ date: "2099-06-23" }],
    });
    expect(dash.closure.status).toBe("resolved");
    expect(dash.reservations[0].status).toBe("released");
  });

  it("checks multi-dog capacity, blocked slots, and pregnancy eligibility in preflight slot computation", () => {
    const res = computeEligibleSlotsForVisit({
      date: "2099-06-15",
      occupancy: [{ slot: "13:00", size: "small" }],
      blockedSlots: ["08:30"],
      lines: [
        {
          bookingId: "b1",
          dogId: "d1",
          dogName: "Poppy",
          slot: "08:30",
          size: "small",
          service: "Full Groom",
          addons: [],
          status: "Booked",
          payment: null,
        },
        {
          bookingId: "b2",
          dogId: "d2",
          dogName: "Bramble",
          slot: "10:30",
          size: "large",
          service: "Full Groom",
          addons: [],
          status: "Booked",
          payment: null,
        },
      ],
    });
    expect(res.canFitWholeVisit).toBe(true);
    expect(res.slotsByDogId["d1"]).not.toContain("08:30");
    // 13:00 is occupied so 12:00 is unavailable for a large dog; 09:00 is eligible
    expect(res.slotsByDogId["d2"]).not.toContain("12:00");
    expect(res.slotsByDogId["d2"]).toContain("09:00");

    const pregnantRes = computeEligibleSlotsForVisit({
      date: "2099-06-15",
      occupancy: [],
      lines: [
        {
          bookingId: "b3",
          dogId: "d3",
          dogName: "Molly",
          slot: "09:00",
          size: "small",
          service: "Full Groom",
          addons: [],
          status: "Booked",
          payment: null,
          isPregnant: true,
        },
      ],
    });
    expect(pregnantRes.canFitWholeVisit).toBe(false);
    expect(pregnantRes.reasonIfUnavailable).toMatch(/pregnant/i);
  });
});
