import { describe, expect, it } from "vitest";
import { stackLayout, STACK_STRIP_HEIGHT } from "./stackLayout";

const strip = STACK_STRIP_HEIGHT;
const frame = { top: -40, bottom: 620 };

describe("the resting stack", () => {
  it("allows taller household strips and ends at the final strip's bottom", () => {
    expect(stackLayout({ heights: [strip, 124, strip] })).toEqual({
      positions: [0, 72, 196], height: 268, pile: null,
    });
  });

  it("fits a one-card or empty day", () => {
    expect(stackLayout({ heights: [strip] })).toEqual({ positions: [0], height: strip, pile: null });
    expect(stackLayout({ heights: [] })).toEqual({ positions: [], height: 0, pile: null });
  });

  it("spreads with pull-to-refresh and settles back when it ends", () => {
    const heights = [strip, strip, strip];
    const half = stackLayout({ heights, pullProgress: 0.5 });
    const full = stackLayout({ heights, pullProgress: 1.5 });
    expect(half.positions[1]).toBeGreaterThan(strip);
    expect(full.positions[1]).toBeGreaterThan(half.positions[1]);
    expect(full).toEqual(stackLayout({ heights, pullProgress: 1 }));
    expect(stackLayout({ heights }).positions[1]).toBe(strip);
  });
});

describe("a lifted card", () => {
  it("moves to the top of the viewport even above the list, without shrinking its resting flow", () => {
    const layout = stackLayout({ heights: [strip, strip, 130], liftedIndex: 2, frame });
    expect(layout.positions[2]).toBe(frame.top);
    expect(layout.height).toBe(274);
  });

  it("tucks the other cards in order against the bottom of the viewport", () => {
    const { positions, pile } = stackLayout({ heights: [strip, strip, strip, strip], liftedIndex: 2, frame });
    expect(pile?.count).toBe(3);
    expect(pile!.top + pile!.height).toBe(frame.bottom);
    expect(positions[0]).toBe(pile!.top);
    expect(positions[1]).toBeGreaterThan(positions[0]);
    expect(positions[3] + 44).toBe(frame.bottom);
  });

  it("keeps a long day's pile shallow with a 44px front card", () => {
    const { positions, pile } = stackLayout({ heights: Array(12).fill(strip), liftedIndex: 0, frame });
    expect(pile!.height).toBe(68);
    expect(new Set(positions.slice(1)).size).toBe(4);
  });

  it("has no pile for a single appointment", () => {
    expect(stackLayout({ heights: [strip], liftedIndex: 0, frame }).pile).toBeNull();
  });
});
