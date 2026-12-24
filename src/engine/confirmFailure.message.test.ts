import { describe, expect, it } from "vitest";
import { confirmErrorMessage } from "./confirmFailure";

describe("confirmErrorMessage", () => {
  it("names a known reschedule refusal, even when a gate message exists", () => {
    expect(confirmErrorMessage("SDC04", "Slot full")).toMatch(/same dog or dogs/);
  });
  it("uses the friendly refusal for a gate or account refusal", () => {
    expect(confirmErrorMessage("P0001", "That time has gone")).toBe("That time has gone");
  });
  it("falls back to a retryable message for anything else", () => {
    expect(confirmErrorMessage(null, null)).toMatch(/try again, or message us/);
  });
});
