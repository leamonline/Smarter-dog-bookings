import { describe, it, expect, beforeEach } from "vitest";
import { webcrypto } from "node:crypto";
import { generatePassphrase } from "./passphrase";

describe("generatePassphrase", () => {
  beforeEach(() => {
    if (!globalThis.crypto?.getRandomValues) {
      Object.defineProperty(globalThis, "crypto", {
        value: webcrypto,
        configurable: true,
      });
    }
  });

  it("matches three lowercase words and a two-digit number joined by hyphens", () => {
    for (let i = 0; i < 20; i++) {
      const value = generatePassphrase();
      expect(value).toMatch(/^[a-z]+-[a-z]+-[a-z]+-\d{2}$/);
      expect(value.length).toBeGreaterThanOrEqual(14);
      const parts = value.split("-");
      const words = parts.slice(0, 3);
      expect(new Set(words).size).toBe(3);
      const num = Number(parts[3]);
      expect(num).toBeGreaterThanOrEqual(10);
      expect(num).toBeLessThanOrEqual(99);
    }
  });

  it("produces varied outputs across consecutive calls", () => {
    const generated = new Set(Array.from({ length: 12 }, () => generatePassphrase()));
    expect(generated.size).toBe(12);
  });
});
