import { createHash } from "node:crypto";
import {
  ADDON_PRICES,
  AVAILABLE_ADDONS,
  DAILY_DOG_CAP,
  DEPOSIT_PER_DOG_PENCE,
  DOG_SIZES,
  FROM_PRICED_SERVICES,
  SALON_SLOTS,
  depositForDogsPence,
  type DogSize,
} from "../src/constants/salon";
import {
  computeBookingPricing,
  getAllowedServicesForSize,
  getServicePriceLabel,
  resolveServicePricePence,
  type PricingConfig,
} from "../src/engine/bookingRules";
import { findGroupedSlots } from "../src/engine/capacity";
import { partitionSlotsForHuman, type HumanSlotRules } from "../src/engine/deposits";
import { allocationIsImmediate } from "../src/engine/immediateBooking";
import { buildSlotGrid } from "../src/engine/slotGrid";
import type { Booking, SlotAllocation, SlotOverrides } from "../src/types/index";

export interface McpDogRecord {
  id: string;
  name: string;
  breed: string | null;
  size: string | null;
  dob: string | null;
  is_pregnant: boolean;
  custom_price: number | null;
}

export interface EligibleServiceQuote {
  id: string;
  name: string;
  fromPriced: boolean;
  pricePounds: number;
  priceLabel: string;
  usesCustomPrice: boolean;
}

export function londonTodayIso(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/London",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function isConfirmedDogSize(size: string | null | undefined): size is DogSize {
  return typeof size === "string" && (DOG_SIZES as readonly string[]).includes(size);
}

export function dogBookingBlockReason(dog: McpDogRecord): string | null {
  if (dog.is_pregnant) return "pregnant_requires_salon_contact";
  if (!isConfirmedDogSize(dog.size)) return "size_unconfirmed";
  return null;
}

export function eligibleServicesForDog(
  dog: McpDogRecord,
  configPricing?: PricingConfig,
  now: Date = new Date(),
): EligibleServiceQuote[] {
  if (dogBookingBlockReason(dog) !== null || !isConfirmedDogSize(dog.size)) return [];

  // Mirror ServiceSelection.tsx puppy-groom < 6 months cutoff exactly.
  const cutoff = dog.dob ? new Date(`${dog.dob}T12:00:00`) : null;
  if (cutoff && !Number.isNaN(cutoff.getTime())) {
    cutoff.setMonth(cutoff.getMonth() + 6);
  }
  const hasValidCutoff = cutoff !== null && !Number.isNaN(cutoff.getTime());

  return getAllowedServicesForSize(dog.size)
    .filter((service) => service.id !== "puppy-groom" || !hasValidCutoff || cutoff > now)
    .map((service) => {
      const customPrice = dog.custom_price != null && dog.custom_price > 0 ? dog.custom_price : null;
      const pricing = computeBookingPricing({
        service: service.id,
        size: dog.size!,
        // Only the base service price is read here, and that has no date rule.
        bookingDate: null,
        customPrice,
        configPricing,
      });
      const guidePence = resolveServicePricePence(service.id, dog.size!, configPricing);
      const fromPriced = customPrice == null && FROM_PRICED_SERVICES.has(service.id);
      const priceLabel =
        customPrice != null
          ? `£${pricing.basePrice % 1 === 0 ? pricing.basePrice : pricing.basePrice.toFixed(2)}`
          : guidePence != null
            ? getServicePriceLabel(service.id, dog.size!, configPricing)
            : "Unavailable";

      return {
        id: service.id,
        name: service.name,
        fromPriced,
        pricePounds: pricing.basePrice,
        priceLabel,
        usesCustomPrice: customPrice != null,
      };
    });
}

export function buildAddonCatalogue() {
  return AVAILABLE_ADDONS.map((name) => ({
    name,
    pricePounds: ADDON_PRICES[name] ?? 0,
  }));
}

export function computeDepositSummary(dogCount: number, depositRequired: boolean) {
  const perDogPounds = DEPOSIT_PER_DOG_PENCE / 100;
  const totalPence = depositRequired ? depositForDogsPence(dogCount) : 0;
  return {
    depositRequired,
    perDogPounds,
    totalDepositPounds: totalPence / 100,
  };
}

export interface ComputeAvailabilityInput {
  dogs: McpDogRecord[];
  date: string;
  isOpen: boolean;
  bookings: Booking[];
  blockedSeats: Record<string, SlotOverrides>;
  immediateDate: string | null;
  immediateSlots: string[];
  humanRules?: HumanSlotRules;
  dailyDogCap?: number;
  now?: Date;
}

export interface ComputeAvailabilityResult {
  status: "available" | "closed" | "unavailable" | "no_slots";
  preferred: SlotAllocation[];
  rest: SlotAllocation[];
  isToday: boolean;
  reason?: string;
}

export function computeAvailableDropOffs(input: ComputeAvailabilityInput): ComputeAvailabilityResult {
  const now = input.now ?? new Date();
  const isToday = input.date === londonTodayIso(now);

  if (!input.isOpen) {
    return { status: "closed", preferred: [], rest: [], isToday, reason: "salon_closed" };
  }
  if (input.dogs.length === 0 || input.dogs.length > 4) {
    return { status: "unavailable", preferred: [], rest: [], isToday, reason: "invalid_dog_count" };
  }
  if (new Set(input.dogs.map((d) => d.id)).size !== input.dogs.length) {
    return { status: "unavailable", preferred: [], rest: [], isToday, reason: "duplicate_dog" };
  }
  for (const dog of input.dogs) {
    const blocked = dogBookingBlockReason(dog);
    if (blocked) {
      return { status: "unavailable", preferred: [], rest: [], isToday, reason: blocked };
    }
  }

  const engineDogs = input.dogs.map((d) => ({ id: d.id, size: d.size as DogSize }));
  const isImmediateDay = input.date === input.immediateDate;
  const activeSlots = isImmediateDay ? buildSlotGrid(input.immediateSlots) : SALON_SLOTS;
  const dailyCap = input.dailyDogCap ?? DAILY_DOG_CAP;

  let results = findGroupedSlots(
    engineDogs,
    input.bookings,
    activeSlots,
    dailyCap,
    input.blockedSeats,
  );

  // Fail closed on London today when immediate-slot data is missing or empty.
  if (isImmediateDay || isToday) {
    const flagged = new Set(isImmediateDay ? input.immediateSlots : []);
    results = results.filter((allocation) => allocationIsImmediate(allocation, flagged));
  }

  const { preferred, rest } = partitionSlotsForHuman(results, input.humanRules ?? {});
  const byTime = (a: SlotAllocation, b: SlotAllocation) => a.dropOffTime.localeCompare(b.dropOffTime);
  const sortedPreferred = [...preferred].sort(byTime);
  const sortedRest = [...rest].sort(byTime);

  return {
    status: sortedPreferred.length + sortedRest.length > 0 ? "available" : "no_slots",
    preferred: sortedPreferred,
    rest: sortedRest,
    isToday,
  };
}

function stableSortValue(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(stableSortValue);
  if (value && typeof value === "object") {
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(value as Record<string, unknown>).sort()) {
      sorted[key] = stableSortValue((value as Record<string, unknown>)[key]);
    }
    return sorted;
  }
  return value;
}

export function computeCanonicalActionHash(action: string, payload: unknown): string {
  const canonical = JSON.stringify({ action, payload: stableSortValue(payload) });
  return createHash("sha256").update(canonical).digest("hex");
}
