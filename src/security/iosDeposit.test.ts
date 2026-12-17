// The iPhone app states the deposit itself, because the database leaves `deposit_amount` empty on
// a deposit booking. Its figure (BookingDeposit.perDogPence in BookingConfirm.swift) is a copy of
// the website's, so this fails if the two drift apart.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { DEPOSIT_PER_DOG_PENCE } from "../constants/salon";

const swift = readFileSync(join(__dirname, "..", "..", "ios/SmarterDog/BookingConfirm.swift"), "utf8");

describe("iPhone deposit figure", () => {
  it("matches the website's flat per-dog deposit", () => {
    const match = swift.match(/static let perDogPence = (\d+)/);
    expect(match, "BookingDeposit.perDogPence not found").not.toBeNull();
    expect(Number(match![1])).toBe(DEPOSIT_PER_DOG_PENCE);
  });
});
