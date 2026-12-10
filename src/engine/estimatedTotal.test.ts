import { describe, expect, it } from "vitest";
import { DOG_SIZES } from "../constants/salon";
import { SERVICES } from "../constants/salon";
import type { ServiceId, WizardDog } from "../types/index";
import { resolveServicePricePence } from "./bookingRules";
import { estimatedTotalPounds } from "./estimatedTotal";

const dog = (id: string, size = "small"): WizardDog => ({ dogId: id, name: id, size }) as WizardDog;

function priced(size: string): ServiceId {
  const s = SERVICES.find((x) => resolveServicePricePence(x.id, size) != null);
  if (!s) throw new Error(`no priced service for ${size}`);
  return s.id as ServiceId;
}

function unpriced(): { service: ServiceId; size: string } | null {
  for (const s of SERVICES) {
    for (const size of DOG_SIZES) {
      if (resolveServicePricePence(s.id, size) == null) return { service: s.id as ServiceId, size };
    }
  }
  return null;
}

describe("estimatedTotalPounds", () => {
  it("is null when no dog has a service yet", () => {
    expect(estimatedTotalPounds([dog("a")], {})).toBeNull();
  });

  it("is null with no dogs at all", () => {
    expect(estimatedTotalPounds([], { a: priced("small") })).toBeNull();
  });

  it("converts one dog's price from pence to pounds", () => {
    const service = priced("small");
    const pence = resolveServicePricePence(service, "small") as number;
    expect(estimatedTotalPounds([dog("a")], { a: service })).toBe(pence / 100);
  });

  it("adds every priced dog together", () => {
    const small = priced("small");
    const total =
      ((resolveServicePricePence(small, "small") as number) * 2) / 100;
    expect(estimatedTotalPounds([dog("a"), dog("b")], { a: small, b: small })).toBe(total);
  });

  it("skips a dog with no service but still totals the rest", () => {
    const service = priced("small");
    const pence = resolveServicePricePence(service, "small") as number;
    expect(estimatedTotalPounds([dog("a"), dog("b")], { a: service })).toBe(pence / 100);
  });

  it("skips a service that has no price for that dog's size", () => {
    const gap = unpriced();
    if (!gap) return; // every service is priced for every size: nothing to skip
    expect(estimatedTotalPounds([dog("a", gap.size)], { a: gap.service })).toBeNull();
  });
});
