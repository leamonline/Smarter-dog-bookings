import { describe, expect, it } from "vitest";
import { shouldPinToVisualViewport } from "./useVisualViewportFrame.js";

const win = ({ coarse, visualViewport = {} }) => ({
  visualViewport,
  matchMedia: (query) => ({ matches: query === "(pointer: coarse)" ? coarse : false }),
});

describe("shouldPinToVisualViewport", () => {
  it("pins on a touch device with a visual viewport (iPad, iPhone)", () => {
    expect(shouldPinToVisualViewport(win({ coarse: true }))).toBe(true);
  });

  it("leaves a mouse-driven desktop alone", () => {
    expect(shouldPinToVisualViewport(win({ coarse: false }))).toBe(false);
  });

  it("does nothing without the VisualViewport API or a window", () => {
    expect(shouldPinToVisualViewport(win({ coarse: true, visualViewport: null }))).toBe(false);
    expect(shouldPinToVisualViewport(undefined)).toBe(false);
  });
});
