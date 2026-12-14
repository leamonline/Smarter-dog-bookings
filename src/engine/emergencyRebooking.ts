import {
  SALON_SLOTS,
  BOOKING_STATUS,
  DAILY_DOG_CAP,
  DOG_SIZE,
  type DogSize,
} from "../constants/salon";
import { canBookSlot } from "./capacity";
import type {
  Booking,
  BookingsByDate,
  DaySettings,
  Dog,
  Human,
  SlotOverrides,
} from "../types/index";

export type EmergencyClosureReason = "staff_sickness" | "emergency_closure" | "other";

export type EmergencyResolutionOutcome =
  | "staff_rebooked"
  | "cancelled_by_agreement"
  | "refunded_or_credited"
  | "other_staff_resolution";

export type EmergencyResolutionStatus =
  | "unresolved"
  | "none_suitable"
  | "needs_manual_assistance"
  | "resolved";

export type EmergencyDisplacementState =
  | "displaced"
  | "awaiting_customer_response"
  | "rebooked_by_customer"
  | "rebooked_by_staff"
  | "declined_dates"
  | "manual_resolved";

export type EmergencyNotificationState =
  | "awaiting_approval"
  | "pending"
  | "reserved"
  | "sending"
  | "sent"
  | "delivered"
  | "failed"
  | "delivery_unknown"
  | "suppressed"
  | "cancelled";

export const EMERGENCY_REASON_OPTIONS: Array<{ value: EmergencyClosureReason; label: string }> = [
  { value: "staff_sickness", label: "Staff sickness" },
  { value: "emergency_closure", label: "Emergency closure" },
  { value: "other", label: "Other unexpected closure" },
];

export const RESOLUTION_OUTCOME_OPTIONS: Array<{
  value: EmergencyResolutionOutcome;
  label: string;
}> = [
  { value: "cancelled_by_agreement", label: "Cancelled by agreement with customer" },
  { value: "refunded_or_credited", label: "Refunded or credited" },
  { value: "staff_rebooked", label: "Arranged outside replacement dates" },
  { value: "other_staff_resolution", label: "Other completed staff resolution" },
];

export const EMERGENCY_REASON_LABELS: Record<EmergencyClosureReason, string> = {
  staff_sickness: "Staff sickness",
  emergency_closure: "Emergency closure",
  other: "Other unexpected closure",
};

export interface ReplacementDateSelection {
  date: string;
  staffingAuthorised?: boolean;
  staffingNote?: string;
}

export interface AffectedVisitLine {
  bookingId: string;
  dogId: string;
  dogName: string;
  breed?: string | null;
  slot: string;
  size: string;
  service: string;
  addons: string[];
  status: string;
  payment: string | null;
  depositRequired?: boolean;
  depositAmount?: number | null;
  paidAmount?: number | null;
  confirmationChannel?: string;
  isPregnant?: boolean | null;
  hasPendingDeposit?: boolean;
  authoritativeSize?: string | null;
  currentStatus?: string;
}

export interface PreviewAffectedVisit {
  visitId: string;
  humanId: string;
  humanName: string | null;
  dogCount: number;
  firstSlot: string;
  hasLargeDog: boolean;
  lines: AffectedVisitLine[];
  warnings: string[];
}

export interface PreviewExcludedBooking {
  bookingId: string;
  visitId: string | null;
  dogId: string;
  dogName: string;
  humanId: string;
  humanName: string | null;
  slot: string;
  size: string;
  service: string;
  status: string;
}

export interface PreviewFlaggedVisit {
  visitId: string | null;
  humanId: string;
  humanName: string | null;
  dogCount: number;
  firstSlot: string;
  lines: AffectedVisitLine[];
  flagReason: string;
}

export interface ReplacementDateAssessment {
  date: string;
  validBaseDate: boolean;
  wasNormallyClosed: boolean;
  isHolidayConflict: boolean;
  alreadyReservedClosureId: string | null;
  existingBookingsCount: number;
  dailyDogCap: number;
  remainingDailyCapacity: number;
  blockedSeatsCount: number;
  largeDogCanFit: boolean;
  reasons: string[];
}

export interface EmergencyClosurePreview {
  closureDate: string;
  diaryFingerprint: string;
  existingActiveClosureId: string | null;
  dailyDogCap: number;
  affectedVisits: PreviewAffectedVisit[];
  excludedBookings: PreviewExcludedBooking[];
  flaggedVisits: PreviewFlaggedVisit[];
  totalAffectedVisits: number;
  totalAffectedDogs: number;
  flaggedReviewCount: number;
  replacementDateAssessments: ReplacementDateAssessment[];
  totalRemainingCapacity: number;
  capacitySufficient: boolean;
}

export interface EmergencyClosureNotification {
  id: string;
  recipientId: string;
  recipientName: string | null;
  state: EmergencyNotificationState;
  preferredChannel: string;
  activeChannel: string | null;
  attemptCount: number;
  attemptedAt: string | null;
  deliveredAt: string | null;
  providerMessageId: string | null;
  failureCode: string | null;
  approvedAt: string | null;
  reconciledAt: string | null;
  reconciliationNote: string | null;
}

export interface EmergencyClosureVisit {
  id: string;
  originalVisitId: string;
  humanId: string;
  humanName: string | null;
  originalBookingIds: string[];
  dogIds: string[];
  originalLines: AffectedVisitLine[];
  displacementState: EmergencyDisplacementState;
  resolutionStatus: EmergencyResolutionStatus;
  resolutionOutcome: string | null;
  resolutionNote: string | null;
  replacementVisitId: string | null;
  replacementBookingIds: string[];
  replacementDate: string | null;
  replacementSlots: string[];
  followupTodoId: string | null;
  resolvedAt: string | null;
  customerRespondedAt: string | null;
  demoInvitationToken?: string;
  invitation: {
    id: string;
    status: string;
    issuedAt: string;
    expiresAt: string;
    lastViewedAt: string | null;
    viewCount: number;
  } | null;
  notifications: EmergencyClosureNotification[];
}

export interface EmergencyClosureReservation {
  id: string;
  reservedDate: string;
  position: number;
  status: "active" | "retained_staff_only" | "released";
  wasNormallyClosed: boolean;
  staffingAuthorised: boolean;
  staffingNote: string | null;
  releasedAt: string | null;
  releaseReason: string | null;
}

export interface EmergencyClosureSummaryCounts {
  totalVisits: number;
  awaitingNotification: number;
  notificationPending: number;
  messageSentOrDelivered: number;
  deliveryFailed: number;
  awaitingCustomerResponse: number;
  rebooked: number;
  noneSuitable: number;
  needsManualAssistance: number;
  resolved: number;
}

export interface EmergencyClosureEvent {
  id: string;
  affectedVisitId: string | null;
  eventType: string;
  actorType: string;
  payload: Record<string, unknown>;
  occurredAt: string;
}

export interface EmergencyClosureDashboard {
  closure: {
    id: string;
    closureDate: string;
    reasonCode: EmergencyClosureReason;
    internalNote: string | null;
    status: "active" | "resolved" | "cancelled";
    expectedVisitCount: number;
    flaggedReviewCount: number;
    flaggedReviewSnapshot: PreviewFlaggedVisit[];
    capacitySummary: Record<string, unknown>;
    allowPartialManualResolution: boolean;
    activatedAt: string;
    notificationsConfirmedAt: string | null;
    resolvedAt: string | null;
    resolutionTrigger: string | null;
  };
  reservations: EmergencyClosureReservation[];
  visits: EmergencyClosureVisit[];
  summary: EmergencyClosureSummaryCounts;
  events: EmergencyClosureEvent[];
}

export interface EmergencyClosureListItem {
  id: string;
  closureDate: string;
  reasonCode: EmergencyClosureReason;
  internalNote: string | null;
  status: "active" | "resolved" | "cancelled";
  expectedVisitCount: number;
  flaggedReviewCount: number;
  activatedAt: string;
  resolvedAt: string | null;
  resolutionTrigger: string | null;
  unresolvedCount: number;
  reservations: Array<{
    id: string;
    reservedDate: string;
    position: number;
    status: "active" | "retained_staff_only" | "released";
    wasNormallyClosed: boolean;
    staffingAuthorised: boolean;
    releasedAt: string | null;
    releaseReason: string | null;
  }>;
}

export interface RebookAllocation {
  bookingId: string;
  dogId: string;
  slot: string;
}

export interface ReservedDateSlotInfo {
  date: string;
  activeSlots: string[];
  occupancy: Array<{ slot: string; size: string }>;
  overrides: Record<string, SlotOverrides>;
}

export type CustomerInvitationResolution =
  | { status: "unavailable" }
  | {
      status: "rebooked";
      closureDate: string;
      reasonCode: EmergencyClosureReason;
      customerFirstName: string;
      originalLines: AffectedVisitLine[];
      replacementDate: string;
      replacementSlots: string[];
      displacementState: string;
    }
  | {
      status: "declined";
      closureDate: string;
      reasonCode: EmergencyClosureReason;
      customerFirstName: string;
      originalLines: AffectedVisitLine[];
    }
  | {
      status: "active";
      closureId: string;
      affectedVisitId: string;
      closureDate: string;
      reasonCode: EmergencyClosureReason;
      expiresAt: string;
      customerFirstName: string;
      blockedSlots: string[];
      dailyDogCap: number;
      lines: AffectedVisitLine[];
      reservedDates: ReservedDateSlotInfo[];
    };

export const FLAG_REASON_LABELS: Record<string, string> = {
  missing_visit_identity: "Missing visit identity — handle manually",
  non_included_membership: "Membership state is pending or withdrawn",
  mixed_started_and_booked: "Part of this visit has already started",
  already_started: "Already arrived / in progress",
  dog_size_unconfirmed: "Dog size needs confirming before online rebooking",
  visit_exceeds_group_limit: "More than 4 dogs in one visit",
  pregnant_dog_requires_staff_arrangement: "Pregnant dog — staff must arrange directly",
  pending_square_deposit: "Pending Square deposit payment requires review",
  unusual_state: "Unusual appointment state",
};

export function formatEmergencyReason(reason: EmergencyClosureReason | string): string {
  return EMERGENCY_REASON_LABELS[reason as EmergencyClosureReason] ?? "Unexpected closure";
}

export function formatDateUk(isoDate: string | null | undefined): string {
  if (!isoDate) return "";
  const [y, m, d] = isoDate.split("-").map(Number);
  if (!y || !m || !d) return isoDate;
  const dateObj = new Date(y, m - 1, d, 12, 0, 0);
  return dateObj.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function toDogSize(raw: string | null | undefined): DogSize | null {
  const clean = (raw ?? "").trim().toLowerCase();
  if (clean === DOG_SIZE.SMALL || clean === DOG_SIZE.MEDIUM || clean === DOG_SIZE.LARGE) {
    return clean;
  }
  return null;
}

function syntheticOccupantBooking(slot: string, size: DogSize, idx: number, dateStr: string): Booking {
  return {
    id: `occ-${idx}-${slot}`,
    dogName: "Existing",
    breed: "",
    size,
    service: "full-groom",
    owner: "Existing",
    status: BOOKING_STATUS.BOOKED,
    slot,
    addons: [],
    pickupBy: "",
    payment: "Due at Pick-up",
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
    _dogId: `occ-dog-${idx}`,
    _ownerId: null,
    _pickupById: null,
    _bookingDate: dateStr,
    _groupId: null,
  };
}

export interface EligibleSlotComputation {
  canFitWholeVisit: boolean;
  slotsByDogId: Record<string, string[]>;
  reasonIfUnavailable: string | null;
}

/**
 * Preflight slot eligibility helper shared by Staff Manual Rebook & Customer Portal.
 * Enforces daily dog cap, customer blocked slots, dog pregnancy/size eligibility,
 * physical 2-2-1 + large-dog rules, overrides, and sequential multi-dog placement.
 */
export function computeEligibleSlotsForVisit(params: {
  date: string;
  activeSlots?: string[];
  occupancy: Array<{ slot: string; size: string }>;
  overrides?: Record<string, SlotOverrides>;
  blockedSlots?: string[];
  dailyDogCap?: number;
  lines: AffectedVisitLine[];
  staffOverride?: boolean;
}): EligibleSlotComputation {
  const {
    date,
    activeSlots = [...SALON_SLOTS],
    occupancy,
    overrides = {},
    blockedSlots = [],
    dailyDogCap = DAILY_DOG_CAP,
    lines,
    staffOverride = false,
  } = params;

  const empty: EligibleSlotComputation = {
    canFitWholeVisit: false,
    slotsByDogId: Object.fromEntries(lines.map((l) => [l.dogId, []])),
    reasonIfUnavailable: null,
  };

  if (!lines.length) return { ...empty, reasonIfUnavailable: "No dogs to allocate." };

  if (!staffOverride && lines.some((l) => l.isPregnant)) {
    return {
      ...empty,
      reasonIfUnavailable: "A pregnant dog requires staff to arrange this appointment directly.",
    };
  }

  for (const line of lines) {
    if (!toDogSize(line.authoritativeSize ?? line.size)) {
      return { ...empty, reasonIfUnavailable: `${line.dogName} does not have a confirmed dog size.` };
    }
  }

  if (!staffOverride && occupancy.length + lines.length > dailyDogCap) {
    return {
      ...empty,
      reasonIfUnavailable: "Not enough daily appointments remain on this date for this visit.",
    };
  }

  const baseBookings: Booking[] = occupancy.map((o, idx) =>
    syntheticOccupantBooking(o.slot, toDogSize(o.size) ?? DOG_SIZE.SMALL, idx, date),
  );
  const blockedSet = new Set(staffOverride ? [] : blockedSlots);

  const perDogRaw: Record<string, string[]> = {};
  for (const line of lines) {
    const size = toDogSize(line.authoritativeSize ?? line.size)!;
    const valid: string[] = [];
    for (const slot of activeSlots) {
      if (blockedSet.has(slot)) continue;
      const res = canBookSlot(baseBookings, slot, size, activeSlots, {
        overrides: overrides[slot],
        staffOverride,
      });
      if (res.allowed) valid.push(slot);
    }
    perDogRaw[line.dogId] = valid;
  }

  if (lines.length === 1) {
    const only = lines[0];
    const slots = perDogRaw[only.dogId] ?? [];
    return {
      canFitWholeVisit: slots.length > 0,
      slotsByDogId: { [only.dogId]: slots },
      reasonIfUnavailable: slots.length === 0 ? "No suitable slots remain on this date." : null,
    };
  }

  // Multi-dog backtracking: keep only slots for each dog that belong to at least one
  // complete non-conflicting joint assignment for the entire visit.
  const validStartsByDog: Record<string, Set<string>> = Object.fromEntries(
    lines.map((l) => [l.dogId, new Set<string>()]),
  );

  function search(index: number, currentBookings: Booking[], chosen: Array<{ dogId: string; slot: string }>): boolean {
    if (index === lines.length) {
      for (const item of chosen) {
        validStartsByDog[item.dogId].add(item.slot);
      }
      return true;
    }

    const line = lines[index];
    const size = toDogSize(line.authoritativeSize ?? line.size)!;
    let foundAny = false;
    for (const slot of perDogRaw[line.dogId] ?? []) {
      const check = canBookSlot(currentBookings, slot, size, activeSlots, {
        overrides: overrides[slot],
        staffOverride,
      });
      if (!check.allowed) continue;

      const added = syntheticOccupantBooking(slot, size, 1000 + index, date);
      const ok = search(index + 1, [...currentBookings, added], [...chosen, { dogId: line.dogId, slot }]);
      if (ok) foundAny = true;
    }
    return foundAny;
  }

  const canFit = search(0, baseBookings, []);
  const slotsByDogId: Record<string, string[]> = {};
  for (const line of lines) {
    slotsByDogId[line.dogId] = [...validStartsByDog[line.dogId]];
  }

  return {
    canFitWholeVisit: canFit,
    slotsByDogId,
    reasonIfUnavailable: canFit ? null : "Cannot fit every dog in this visit together on this date.",
  };
}

// ── Deterministic offline / demo store (sample data & local E2E testing) ─────

const DEMO_STORAGE_KEY = "smarter_dog_demo_emergency_rebooking_v1";

interface DemoState {
  closures: EmergencyClosureDashboard[];
  invitations: Record<string, { closureId: string; visitId: string; token: string }>;
}

const memoryDemoState: DemoState = {
  closures: [],
  invitations: {},
};

function readDemoState(): DemoState {
  if (typeof window !== "undefined" && window.sessionStorage) {
    try {
      const raw = window.sessionStorage.getItem(DEMO_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as DemoState;
        if (parsed && Array.isArray(parsed.closures) && parsed.invitations) {
          return parsed;
        }
      }
    } catch {
      // Fallback cleanly to memory state
    }
  }
  return memoryDemoState;
}

function writeDemoState(next: DemoState): void {
  memoryDemoState.closures = next.closures;
  memoryDemoState.invitations = next.invitations;
  if (typeof window !== "undefined" && window.sessionStorage) {
    try {
      window.sessionStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Storage may be disabled
    }
  }
}

export function resetDemoEmergencyRebookingStore(): void {
  writeDemoState({ closures: [], invitations: {} });
}

function isNormallyOpenDefault(dateStr: string): boolean {
  const [y, m, d] = dateStr.split("-").map(Number);
  if (!y || !m || !d) return false;
  const dow = new Date(y, m - 1, d, 12, 0, 0).getDay();
  // Sun=0, Mon=1, Tue=2, Wed=3 -> Mon-Wed open by default
  return dow === 1 || dow === 2 || dow === 3;
}

function demoDayIsOpen(dateStr: string, daySettings: Record<string, DaySettings>): boolean {
  const ds = daySettings[dateStr];
  if (ds && typeof ds.isOpen === "boolean") return ds.isOpen;
  return isNormallyOpenDefault(dateStr);
}

function londonTodayStr(): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/London",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const byType = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  return `${byType.year}-${byType.month}-${byType.day}`;
}

export interface DemoStoreContext {
  bookingsByDate: BookingsByDate;
  daySettings: Record<string, DaySettings>;
  dogs: Record<string, Dog>;
  humans: Record<string, Human>;
  onMarkBookingUpdates?: (args: {
    closedDate?: string;
    openedDates?: string[];
    cancelledIds?: string[];
    createdBookings?: Array<{ date: string; booking: Booking }>;
  }) => void;
}

function computeDemoSummary(visits: EmergencyClosureVisit[]): EmergencyClosureSummaryCounts {
  return {
    totalVisits: visits.length,
    awaitingNotification: visits.filter(
      (v) => v.resolutionStatus !== "resolved" && v.notifications.some((n) => n.state === "awaiting_approval"),
    ).length,
    notificationPending: visits.filter(
      (v) =>
        v.resolutionStatus !== "resolved" &&
        v.notifications.some((n) => n.state === "pending" || n.state === "reserved" || n.state === "sending"),
    ).length,
    messageSentOrDelivered: visits.filter(
      (v) => v.resolutionStatus === "unresolved" && v.notifications.some((n) => n.state === "sent" || n.state === "delivered"),
    ).length,
    deliveryFailed: visits.filter(
      (v) => v.resolutionStatus !== "resolved" && v.notifications.some((n) => n.state === "failed" || n.state === "delivery_unknown"),
    ).length,
    awaitingCustomerResponse: visits.filter(
      (v) => v.resolutionStatus === "unresolved" && v.notifications.some((n) => n.state === "sent" || n.state === "delivered"),
    ).length,
    rebooked: visits.filter(
      (v) => v.displacementState === "rebooked_by_customer" || v.displacementState === "rebooked_by_staff",
    ).length,
    noneSuitable: visits.filter((v) => v.resolutionStatus === "none_suitable").length,
    needsManualAssistance: visits.filter((v) => v.resolutionStatus === "needs_manual_assistance").length,
    resolved: visits.filter((v) => v.resolutionStatus === "resolved").length,
  };
}

function maybeDemoAutoRelease(
  dash: EmergencyClosureDashboard,
  trigger: "all_visits_resolved_customer" | "all_visits_resolved_staff" | "zero_affected_visits",
): boolean {
  if (dash.closure.status !== "active") return false;
  if (trigger !== "zero_affected_visits" && dash.visits.some((v) => v.resolutionStatus !== "resolved")) {
    return false;
  }
  const now = new Date().toISOString();
  const reason = trigger === "zero_affected_visits" ? "zero_affected_visits" : "all_visits_resolved";
  dash.closure.status = "resolved";
  dash.closure.resolvedAt = now;
  dash.closure.resolutionTrigger = trigger;
  for (const r of dash.reservations) {
    if (r.status === "active") {
      r.status = "released";
      r.releasedAt = now;
      r.releaseReason = reason;
    }
  }
  for (const v of dash.visits) {
    if (v.invitation && v.invitation.status === "active") {
      v.invitation.status = "revoked";
    }
  }
  dash.events.unshift({
    id: crypto.randomUUID ? crypto.randomUUID() : `evt-${Date.now()}`,
    affectedVisitId: null,
    eventType: trigger === "zero_affected_visits" ? "zero_visits_auto_released" : "auto_release_completed",
    actorType: trigger === "all_visits_resolved_staff" ? "staff" : "system",
    payload: { trigger, releasedDates: dash.reservations.map((r) => r.reservedDate) },
    occurredAt: now,
  });
  return true;
}

export function previewDemoEmergencyClosure(
  ctx: DemoStoreContext,
  closureDate: string,
  replacementDates: string[],
): EmergencyClosurePreview {
  const state = readDemoState();
  const today = londonTodayStr();
  const dayBookings = ctx.bookingsByDate[closureDate] ?? [];

  const excludedBookings: PreviewExcludedBooking[] = [];
  const visitGroups = new Map<string, Booking[]>();

  for (const b of dayBookings) {
    if (
      b.status === BOOKING_STATUS.COMPLETED ||
      b.status === BOOKING_STATUS.CANCELLED ||
      b.status === BOOKING_STATUS.NO_SHOW
    ) {
      excludedBookings.push({
        bookingId: b.id,
        visitId: b._groupId || b.id,
        dogId: b._dogId,
        dogName: b.dogName,
        humanId: b._ownerId || "",
        humanName: b.owner,
        slot: b.slot,
        size: b.size,
        service: b.service,
        status: b.status,
      });
      continue;
    }

    const visitKey = b._groupId || b.id;
    const list = visitGroups.get(visitKey) ?? [];
    list.push(b);
    visitGroups.set(visitKey, list);
  }

  const affectedVisits: PreviewAffectedVisit[] = [];
  const flaggedVisits: PreviewFlaggedVisit[] = [];
  let totalAffectedDogs = 0;

  for (const [visitId, list] of visitGroups.entries()) {
    const ownerId = list[0]._ownerId || list[0].id;
    const human = Object.values(ctx.humans).find((h) => h.id === ownerId);
    const lines: AffectedVisitLine[] = list.map((b) => {
      const dog = Object.values(ctx.dogs).find((d) => d.id === b._dogId);
      return {
        bookingId: b.id,
        dogId: b._dogId,
        dogName: b.dogName,
        breed: b.breed,
        slot: b.slot,
        size: dog?.size || b.size,
        service: b.service,
        addons: b.addons || [],
        status: b.status,
        payment: b.payment || null,
        depositRequired: b.depositRequired,
        depositAmount: b.depositAmount,
        paidAmount: b.paidAmount,
        confirmationChannel: b.confirmationChannel || "auto",
        isPregnant: dog?.isPregnant ?? false,
      };
    });

    const sortedSlots = [...lines].sort((a, b) => a.slot.localeCompare(b.slot));
    const hasStarted = list.some(
      (b) => b.status !== BOOKING_STATUS.BOOKED && b.status !== BOOKING_STATUS.RECONFIRMED,
    );
    const hasUnconfirmedSize = lines.some((l) => !toDogSize(l.size));
    const hasPregnant = lines.some((l) => Boolean(l.isPregnant));

    if (hasStarted || hasUnconfirmedSize || lines.length > 4) {
      flaggedVisits.push({
        visitId,
        humanId: ownerId,
        humanName: human?.fullName || list[0].owner,
        dogCount: lines.length,
        firstSlot: sortedSlots[0].slot,
        lines,
        flagReason: hasStarted
          ? "already_started"
          : hasUnconfirmedSize
            ? "dog_size_unconfirmed"
            : "visit_exceeds_group_limit",
      });
      continue;
    }

    if (hasPregnant) {
      flaggedVisits.push({
        visitId,
        humanId: ownerId,
        humanName: human?.fullName || list[0].owner,
        dogCount: lines.length,
        firstSlot: sortedSlots[0].slot,
        lines,
        flagReason: "pregnant_dog_requires_staff_arrangement",
      });
    }

    const warnings: string[] = [];
    if (hasPregnant) warnings.push("pregnant_dog");
    if (lines.some((l) => l.confirmationChannel === "none")) warnings.push("notifications_suppressed_by_booking");
    if (!human?.phone && !human?.email) warnings.push("missing_contact_details");

    totalAffectedDogs += lines.length;
    affectedVisits.push({
      visitId,
      humanId: ownerId,
      humanName: human?.fullName || list[0].owner,
      dogCount: lines.length,
      firstSlot: sortedSlots[0].slot,
      hasLargeDog: lines.some((l) => toDogSize(l.size) === DOG_SIZE.LARGE),
      lines: sortedSlots,
      warnings,
    });
  }

  const uniqueDates = [...new Set(replacementDates.filter(Boolean))].sort();
  let totalRemainingCapacity = 0;
  let anyLargeFit = false;
  const assessments: ReplacementDateAssessment[] = uniqueDates.map((d) => {
    const existingRows = (ctx.bookingsByDate[d] ?? []).filter(
      (b) => b.status !== BOOKING_STATUS.CANCELLED && b.status !== BOOKING_STATUS.NO_SHOW,
    );
    const wasClosed = !demoDayIsOpen(d, ctx.daySettings);
    const activeResClosure = state.closures.find(
      (c) =>
        c.closure.status === "active" &&
        c.reservations.some((r) => r.reservedDate === d && r.status === "active"),
    );
    const reasons: string[] = [];
    if (d <= today) reasons.push("date_must_be_future");
    if (d === closureDate) reasons.push("same_as_closure_date");
    if (activeResClosure) reasons.push("already_reserved_by_closure");
    if (wasClosed) reasons.push("normally_closed_requires_staffing_auth");

    const validBaseDate = d > today && d !== closureDate && !activeResClosure;
    const remainingDailyCapacity = validBaseDate
      ? Math.max(DAILY_DOG_CAP - existingRows.length, 0)
      : 0;
    const slotsCheck = computeEligibleSlotsForVisit({
      date: d,
      occupancy: existingRows.map((b) => ({ slot: b.slot, size: b.size })),
      overrides: ctx.daySettings[d]?.overrides,
      lines: [
        {
          bookingId: "probe",
          dogId: "probe",
          dogName: "Probe",
          slot: "08:30",
          size: "large",
          service: "full-groom",
          addons: [],
          status: "Booked",
          payment: null,
        },
      ],
    });
    const largeDogCanFit = validBaseDate && remainingDailyCapacity > 0 && slotsCheck.canFitWholeVisit;
    if (validBaseDate) {
      totalRemainingCapacity += remainingDailyCapacity;
      if (largeDogCanFit) anyLargeFit = true;
    }

    return {
      date: d,
      validBaseDate,
      wasNormallyClosed: wasClosed,
      isHolidayConflict: false,
      alreadyReservedClosureId: activeResClosure?.closure.id ?? null,
      existingBookingsCount: existingRows.length,
      dailyDogCap: DAILY_DOG_CAP,
      remainingDailyCapacity,
      blockedSeatsCount: 0,
      largeDogCanFit,
      reasons,
    };
  });

  const existingActive = state.closures.find(
    (c) => c.closure.closureDate === closureDate && c.closure.status === "active",
  );
  const hasLargeAffected = affectedVisits.some((v) => v.hasLargeDog);

  return {
    closureDate,
    diaryFingerprint: `demo-${closureDate}-${totalAffectedDogs}`,
    existingActiveClosureId: existingActive?.closure.id ?? null,
    dailyDogCap: DAILY_DOG_CAP,
    affectedVisits,
    excludedBookings,
    flaggedVisits,
    totalAffectedVisits: affectedVisits.length,
    totalAffectedDogs,
    flaggedReviewCount: flaggedVisits.length,
    replacementDateAssessments: assessments,
    totalRemainingCapacity,
    capacitySufficient:
      totalAffectedDogs === 0 ||
      (totalRemainingCapacity >= totalAffectedDogs && (!hasLargeAffected || anyLargeFit)),
  };
}

export function activateDemoEmergencyClosure(
  ctx: DemoStoreContext,
  input: {
    idempotencyKey: string;
    closureDate: string;
    reasonCode: EmergencyClosureReason;
    internalNote?: string;
    replacementDates: ReplacementDateSelection[];
    allowPartialManualResolution?: boolean;
  },
): EmergencyClosureDashboard {
  const state = readDemoState();
  if (input.replacementDates.length < 1 || input.replacementDates.length > 3) {
    throw new Error("Choose between one and three replacement dates.");
  }

  const preview = previewDemoEmergencyClosure(
    ctx,
    input.closureDate,
    input.replacementDates.map((d) => d.date),
  );
  if (preview.existingActiveClosureId) {
    throw new Error("An active emergency closure already exists for this date.");
  }

  for (const sel of input.replacementDates) {
    const a = preview.replacementDateAssessments.find((x) => x.date === sel.date);
    if (!a || !a.validBaseDate) {
      throw new Error(`Replacement date ${sel.date} cannot be used.`);
    }
    if (a.wasNormallyClosed && !sel.staffingAuthorised) {
      throw new Error(`Normally closed date ${sel.date} requires explicit staffing authorisation.`);
    }
  }

  if (preview.totalAffectedDogs > 0 && !preview.capacitySufficient && !input.allowPartialManualResolution) {
    throw new Error("Selected replacement dates do not have enough capacity for all affected dogs.");
  }

  const now = new Date().toISOString();
  const closureId = crypto.randomUUID ? crypto.randomUUID() : `emg-${Date.now()}`;
  const reservations: EmergencyClosureReservation[] = input.replacementDates.map((sel, i) => {
    const a = preview.replacementDateAssessments.find((x) => x.date === sel.date)!;
    return {
      id: `${closureId}-res-${i + 1}`,
      reservedDate: sel.date,
      position: i + 1,
      status: "active",
      wasNormallyClosed: a.wasNormallyClosed,
      staffingAuthorised: a.wasNormallyClosed ? true : Boolean(sel.staffingAuthorised),
      staffingNote: sel.staffingNote || null,
      releasedAt: null,
      releaseReason: null,
    };
  });

  const visits: EmergencyClosureVisit[] = preview.affectedVisits.map((v, idx) => {
    const human = Object.values(ctx.humans).find((h) => h.id === v.humanId);
    const visitRowId = `${closureId}-visit-${idx + 1}`;
    const needsManual = v.warnings.some((w) =>
      ["pregnant_dog", "pending_square_deposit", "missing_contact_details"].includes(w),
    );
    const channelSuppressed = v.lines.some((l) => l.confirmationChannel === "none");
    return {
      id: visitRowId,
      originalVisitId: v.visitId,
      humanId: v.humanId,
      humanName: v.humanName,
      originalBookingIds: v.lines.map((l) => l.bookingId),
      dogIds: v.lines.map((l) => l.dogId),
      originalLines: v.lines,
      displacementState: "displaced",
      resolutionStatus: needsManual ? "needs_manual_assistance" : "unresolved",
      resolutionOutcome: null,
      resolutionNote: null,
      replacementVisitId: null,
      replacementBookingIds: [],
      replacementDate: null,
      replacementSlots: [],
      followupTodoId: null,
      resolvedAt: null,
      customerRespondedAt: null,
      invitation: null,
      notifications: [
        {
          id: `${visitRowId}-notif-1`,
          recipientId: v.humanId,
          recipientName: human?.fullName || v.humanName,
          state: channelSuppressed ? "suppressed" : "awaiting_approval",
          preferredChannel: "auto",
          activeChannel: null,
          attemptCount: 0,
          attemptedAt: null,
          deliveredAt: null,
          providerMessageId: null,
          failureCode: null,
          approvedAt: null,
          reconciledAt: null,
          reconciliationNote: null,
        },
      ],
    };
  });

  const dash: EmergencyClosureDashboard = {
    closure: {
      id: closureId,
      closureDate: input.closureDate,
      reasonCode: input.reasonCode,
      internalNote: input.internalNote || null,
      status: "active",
      expectedVisitCount: visits.length,
      flaggedReviewCount: preview.flaggedReviewCount,
      flaggedReviewSnapshot: preview.flaggedVisits,
      capacitySummary: {
        dailyDogCap: preview.dailyDogCap,
        totalAffectedDogs: preview.totalAffectedDogs,
      },
      allowPartialManualResolution: Boolean(input.allowPartialManualResolution),
      activatedAt: now,
      notificationsConfirmedAt: null,
      resolvedAt: null,
      resolutionTrigger: null,
    },
    reservations,
    visits,
    summary: computeDemoSummary(visits),
    events: [
      {
        id: `${closureId}-evt-1`,
        affectedVisitId: null,
        eventType: "closure_activated",
        actorType: "staff",
        payload: { closureDate: input.closureDate, reasonCode: input.reasonCode },
        occurredAt: now,
      },
    ],
  };

  const openedDates =
    visits.length > 0
      ? reservations.filter((r) => r.wasNormallyClosed && r.staffingAuthorised).map((r) => r.reservedDate)
      : [];

  if (visits.length === 0) {
    maybeDemoAutoRelease(dash, "zero_affected_visits");
  }
  dash.summary = computeDemoSummary(dash.visits);

  state.closures.unshift(dash);
  writeDemoState(state);
  ctx.onMarkBookingUpdates?.({ closedDate: input.closureDate, openedDates });
  return dash;
}

export function listDemoEmergencyClosures(): EmergencyClosureListItem[] {
  return readDemoState().closures.map((d) => ({
    id: d.closure.id,
    closureDate: d.closure.closureDate,
    reasonCode: d.closure.reasonCode,
    internalNote: d.closure.internalNote,
    status: d.closure.status,
    expectedVisitCount: d.closure.expectedVisitCount,
    flaggedReviewCount: d.closure.flaggedReviewCount,
    activatedAt: d.closure.activatedAt,
    resolvedAt: d.closure.resolvedAt,
    resolutionTrigger: d.closure.resolutionTrigger,
    unresolvedCount: d.visits.filter((v) => v.resolutionStatus !== "resolved").length,
    reservations: d.reservations.map((r) => ({
      id: r.id,
      reservedDate: r.reservedDate,
      position: r.position,
      status: r.status,
      wasNormallyClosed: r.wasNormallyClosed,
      staffingAuthorised: r.staffingAuthorised,
      releasedAt: r.releasedAt,
      releaseReason: r.releaseReason,
    })),
  }));
}

export function getDemoEmergencyClosureDashboard(
  closureId?: string | null,
): EmergencyClosureDashboard | null {
  const state = readDemoState();
  const dash = closureId
    ? state.closures.find((c) => c.closure.id === closureId)
    : state.closures[0];
  if (!dash) return null;
  dash.summary = computeDemoSummary(dash.visits);
  return dash;
}

export function approveDemoEmergencyNotifications(
  closureId: string,
  visitIds: string[] | null,
): EmergencyClosureDashboard | null {
  const state = readDemoState();
  const dash = state.closures.find((c) => c.closure.id === closureId);
  if (!dash) return null;
  const now = new Date().toISOString();
  dash.closure.notificationsConfirmedAt = dash.closure.notificationsConfirmedAt || now;

  let approvedCount = 0;
  for (const v of dash.visits) {
    if (visitIds && !visitIds.includes(v.id)) continue;
    for (const n of v.notifications) {
      if (n.state === "awaiting_approval" && v.resolutionStatus !== "resolved") {
        approvedCount += 1;
        const token = `demo-rebook-${v.id}`;
        const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
        n.state = "sent";
        n.activeChannel = "whatsapp";
        n.approvedAt = now;
        n.attemptedAt = now;
        n.attemptCount += 1;
        n.providerMessageId = `demo-wamid-${v.id}`;
        v.displacementState =
          v.displacementState === "displaced" ? "awaiting_customer_response" : v.displacementState;
        v.demoInvitationToken = token;
        v.invitation = {
          id: `inv-${v.id}`,
          status: "active",
          issuedAt: now,
          expiresAt,
          lastViewedAt: null,
          viewCount: 0,
        };
        state.invitations[token] = { closureId: dash.closure.id, visitId: v.id, token };
      }
    }
  }

  if (approvedCount > 0) {
    dash.events.unshift({
      id: `evt-approve-${Date.now()}`,
      affectedVisitId: null,
      eventType: "notifications_approved",
      actorType: "staff",
      payload: { approvedCount, mode: "demo_synthetic" },
      occurredAt: now,
    });
  }
  dash.summary = computeDemoSummary(dash.visits);
  writeDemoState(state);
  return dash;
}

export function demoRetryOrReconcileNotification(
  notificationId: string,
  action: "retry" | "reconcile_delivered" | "reconcile_confirmed_unsent" | "suppress",
): void {
  const state = readDemoState();
  const now = new Date().toISOString();
  for (const dash of state.closures) {
    for (const v of dash.visits) {
      const n = v.notifications.find((item) => item.id === notificationId);
      if (!n) continue;
      if (action === "retry") {
        n.state = "sent";
        n.attemptCount += 1;
        n.attemptedAt = now;
        n.failureCode = null;
      } else if (action === "reconcile_delivered") {
        n.state = "sent";
        n.reconciledAt = now;
      } else if (action === "reconcile_confirmed_unsent") {
        n.state = "pending";
        n.reconciledAt = now;
      } else if (action === "suppress") {
        n.state = "suppressed";
      }
      dash.summary = computeDemoSummary(dash.visits);
      writeDemoState(state);
      return;
    }
  }
}

export function demoStaffRebookVisit(
  ctx: DemoStoreContext,
  affectedVisitId: string,
  targetDate: string,
  allocations: RebookAllocation[],
  note?: string | null,
): EmergencyClosureDashboard | null {
  const state = readDemoState();
  const dash = state.closures.find((c) => c.visits.some((v) => v.id === affectedVisitId));
  if (!dash) return null;
  const visit = dash.visits.find((v) => v.id === affectedVisitId)!;
  const now = new Date().toISOString();

  const newBookings: Array<{ date: string; booking: Booking }> = allocations.map((a, idx) => {
    const orig = visit.originalLines.find((l) => l.bookingId === a.bookingId) ?? visit.originalLines[0];
    return {
      date: targetDate,
      booking: {
        id: `rebook-${Date.now()}-${idx}`,
        dogName: orig.dogName,
        breed: orig.breed || "",
        size: (toDogSize(orig.size) || DOG_SIZE.SMALL) as DogSize,
        service: orig.service as Booking["service"],
        owner: visit.humanName || "Customer",
        status: BOOKING_STATUS.BOOKED,
        slot: a.slot,
        addons: orig.addons || [],
        pickupBy: "",
        payment: orig.payment || "Due at Pick-up",
        depositRequired: orig.depositRequired,
        depositAmount: orig.depositAmount,
        paidAmount: orig.paidAmount,
        confirmed: false,
        dogNameSnapshot: null,
        breedSnapshot: null,
        ownerNameSnapshot: null,
        whatsappConversationId: null,
        whatsappMessageId: null,
        staffCapacityOverride: false,
        staffCapacityOverrideBy: null,
        staffCapacityOverrideAt: null,
        reminderConfirmedAt: null,
        source: "emergency_rebooking_staff",
        _dogId: a.dogId,
        _ownerId: visit.humanId,
        _pickupById: null,
        _bookingDate: targetDate,
        _groupId: allocations.length > 1 ? `rebook-grp-${visit.id}` : null,
      },
    };
  });

  visit.displacementState = "rebooked_by_staff";
  visit.resolutionStatus = "resolved";
  visit.resolutionOutcome = "staff_rebooked";
  visit.resolutionNote = note || null;
  visit.replacementDate = targetDate;
  visit.replacementSlots = allocations.map((a) => a.slot);
  visit.replacementBookingIds = newBookings.map((x) => x.booking.id);
  visit.resolvedAt = now;
  if (visit.invitation) visit.invitation.status = "revoked";

  dash.events.unshift({
    id: `evt-rebook-${Date.now()}`,
    affectedVisitId: visit.id,
    eventType: "staff_manual_rebooked",
    actorType: "staff",
    payload: { targetDate, slots: visit.replacementSlots },
    occurredAt: now,
  });

  maybeDemoAutoRelease(dash, "all_visits_resolved_staff");
  dash.summary = computeDemoSummary(dash.visits);
  writeDemoState(state);
  ctx.onMarkBookingUpdates?.({
    cancelledIds: visit.originalBookingIds,
    createdBookings: newBookings,
  });
  return dash;
}

export function demoStaffResolveVisit(
  ctx: DemoStoreContext,
  affectedVisitId: string,
  outcome: EmergencyResolutionOutcome,
  note: string,
  cancelOriginalAsSalon: boolean,
): EmergencyClosureDashboard | null {
  const state = readDemoState();
  const dash = state.closures.find((c) => c.visits.some((v) => v.id === affectedVisitId));
  if (!dash) return null;
  const visit = dash.visits.find((v) => v.id === affectedVisitId)!;
  const now = new Date().toISOString();

  visit.displacementState = outcome === "staff_rebooked" ? "rebooked_by_staff" : "manual_resolved";
  visit.resolutionStatus = "resolved";
  visit.resolutionOutcome = outcome;
  visit.resolutionNote = note;
  visit.resolvedAt = now;
  if (visit.invitation) visit.invitation.status = "revoked";

  dash.events.unshift({
    id: `evt-resolve-${Date.now()}`,
    affectedVisitId: visit.id,
    eventType: "staff_resolved_visit",
    actorType: "staff",
    payload: { outcome },
    occurredAt: now,
  });

  maybeDemoAutoRelease(dash, "all_visits_resolved_staff");
  dash.summary = computeDemoSummary(dash.visits);
  writeDemoState(state);
  if (cancelOriginalAsSalon) {
    ctx.onMarkBookingUpdates?.({ cancelledIds: visit.originalBookingIds });
  }
  return dash;
}

export function demoStaffMarkManualAssistance(affectedVisitId: string, note?: string | null): void {
  const state = readDemoState();
  const dash = state.closures.find((c) => c.visits.some((v) => v.id === affectedVisitId));
  if (!dash) return;
  const visit = dash.visits.find((v) => v.id === affectedVisitId)!;
  visit.resolutionStatus = "needs_manual_assistance";
  if (note) visit.resolutionNote = note;
  dash.summary = computeDemoSummary(dash.visits);
  writeDemoState(state);
}

export function resolveDemoCustomerInvitation(
  token: string,
  bookingsByDate: BookingsByDate,
  daySettings: Record<string, DaySettings>,
): CustomerInvitationResolution {
  const state = readDemoState();
  const link = state.invitations[token];
  if (!link) return { status: "unavailable" };
  const dash = state.closures.find((c) => c.closure.id === link.closureId);
  const visit = dash?.visits.find((v) => v.id === link.visitId);
  if (!dash || !visit) return { status: "unavailable" };

  if (
    visit.resolutionStatus === "resolved" &&
    (visit.displacementState === "rebooked_by_customer" || visit.displacementState === "rebooked_by_staff") &&
    visit.replacementDate
  ) {
    return {
      status: "rebooked",
      closureDate: dash.closure.closureDate,
      reasonCode: dash.closure.reasonCode,
      customerFirstName: visit.humanName?.split(" ")[0] || "there",
      originalLines: visit.originalLines,
      replacementDate: visit.replacementDate,
      replacementSlots: visit.replacementSlots,
      displacementState: visit.displacementState,
    };
  }

  if (visit.resolutionStatus === "none_suitable") {
    return {
      status: "declined",
      closureDate: dash.closure.closureDate,
      reasonCode: dash.closure.reasonCode,
      customerFirstName: visit.humanName?.split(" ")[0] || "there",
      originalLines: visit.originalLines,
    };
  }

  if (dash.closure.status !== "active" || visit.resolutionStatus === "resolved" || visit.invitation?.status !== "active") {
    return { status: "unavailable" };
  }

  const activeReservations = dash.reservations.filter((r) => r.status === "active");
  return {
    status: "active",
    closureId: dash.closure.id,
    affectedVisitId: visit.id,
    closureDate: dash.closure.closureDate,
    reasonCode: dash.closure.reasonCode,
    expiresAt: visit.invitation.expiresAt,
    customerFirstName: visit.humanName?.split(" ")[0] || "there",
    blockedSlots: [],
    dailyDogCap: DAILY_DOG_CAP,
    lines: visit.originalLines,
    reservedDates: activeReservations.map((r) => ({
      date: r.reservedDate,
      activeSlots: [...SALON_SLOTS],
      occupancy: (bookingsByDate[r.reservedDate] ?? [])
        .filter((b) => b.status !== BOOKING_STATUS.CANCELLED && b.status !== BOOKING_STATUS.NO_SHOW)
        .map((b) => ({ slot: b.slot, size: b.size })),
      overrides: daySettings[r.reservedDate]?.overrides ?? {},
    })),
  };
}

export function submitDemoCustomerChoice(params: {
  token: string;
  action: "rebook" | "decline_dates";
  targetDate?: string;
  allocations?: RebookAllocation[];
  note?: string;
}): {
  status: "rebooked" | "declined";
  closureAutoReleased: boolean;
  replacementDate?: string;
  replacementSlots?: string[];
} {
  const state = readDemoState();
  const link = state.invitations[params.token];
  if (!link) throw new Error("This invitation is no longer available.");
  const dash = state.closures.find((c) => c.closure.id === link.closureId);
  const visit = dash?.visits.find((v) => v.id === link.visitId);
  if (!dash || !visit || dash.closure.status !== "active" || visit.resolutionStatus === "resolved") {
    throw new Error("This invitation is no longer available.");
  }

  const now = new Date().toISOString();
  if (params.action === "decline_dates") {
    visit.displacementState = "declined_dates";
    visit.resolutionStatus = "none_suitable";
    visit.resolutionNote = params.note || null;
    visit.customerRespondedAt = now;
    dash.summary = computeDemoSummary(dash.visits);
    writeDemoState(state);
    return { status: "declined", closureAutoReleased: false };
  }

  if (!params.targetDate || !params.allocations?.length) {
    throw new Error("Please choose a replacement date and slot.");
  }
  const activeRes = dash.reservations.find(
    (r) => r.reservedDate === params.targetDate && r.status === "active",
  );
  if (!activeRes) {
    throw new Error("That replacement date is no longer reserved for this closure.");
  }

  visit.displacementState = "rebooked_by_customer";
  visit.resolutionStatus = "resolved";
  visit.resolutionOutcome = "customer_rebooked";
  visit.replacementDate = params.targetDate;
  visit.replacementSlots = params.allocations.map((a) => a.slot);
  visit.customerRespondedAt = now;
  visit.resolvedAt = now;
  if (visit.invitation) visit.invitation.status = "consumed";

  dash.events.unshift({
    id: `evt-cust-rebook-${Date.now()}`,
    affectedVisitId: visit.id,
    eventType: "customer_rebooked",
    actorType: "customer_invitation",
    payload: { targetDate: params.targetDate, slots: visit.replacementSlots },
    occurredAt: now,
  });

  const closureAutoReleased = maybeDemoAutoRelease(dash, "all_visits_resolved_customer");
  dash.summary = computeDemoSummary(dash.visits);
  writeDemoState(state);

  return {
    status: "rebooked",
    closureAutoReleased,
    replacementDate: params.targetDate,
    replacementSlots: visit.replacementSlots,
  };
}
