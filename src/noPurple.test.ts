/**
 * "No purple" is one of the owner's fixed design rules (docs/ux/design-decisions.md).
 * This fails if a Tailwind purple or a purple hex reaches the app's screens or styles.
 * Old token names such as brand-purple are fine: they resolve to charcoal.
 */
import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

const SRC = __dirname;
const PURPLE_CLASS = /-(?:purple|violet|fuchsia)-\d{2,3}\b/g;
const HEX = /#([0-9a-f]{6})\b/gi;

function isPurple(hex: string): boolean {
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const light = (max + min) / 2;
  if (max === min || light < 0.05 || light > 0.98) return false;
  const saturation = (max - min) / (1 - Math.abs(2 * light - 1));
  let hue = 60 * (max === r ? (g - b) / (max - min) : max === g ? 2 + (b - r) / (max - min) : 4 + (r - g) / (max - min));
  if (hue < 0) hue += 360;
  return saturation > 0.15 && hue >= 245 && hue <= 325;
}

function findPurple(text: string): string[] {
  return [
    ...(text.match(PURPLE_CLASS) ?? []),
    ...[...text.matchAll(HEX)].filter((m) => isPurple(m[1])).map((m) => m[0]),
  ];
}

describe("no purple", () => {
  it("recognises purple, and leaves the brand and status colours alone", () => {
    expect(findPurple("bg-purple-400 text-violet-900 #7C3AED #E5D8F4")).toHaveLength(4);
    expect(findPurple("bg-brand-purple text-brand-purple-light #2A62A8 #E7546C #1F1F1F")).toEqual([]);
  });

  it("does not appear in the app's screens or styles", () => {
    const files = readdirSync(SRC, { recursive: true, encoding: "utf8" })
      .filter((f) => /\.(jsx?|tsx?|css)$/.test(f) && !/\.test\./.test(f));
    expect(files.length).toBeGreaterThan(200);
    const found = files.flatMap((f) =>
      findPurple(readFileSync(join(SRC, f), "utf8")).map((hit) => `${relative(SRC, join(SRC, f))}: ${hit}`));
    expect(found).toEqual([]);
  });
});
