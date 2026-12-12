// Offsets in the resting deck and in the visible workspace while a card is open.
export const STACK_STRIP_HEIGHT = 72;
export const STACK_OVERLAP = 8;
export const PILE_TAP_MIN = 44;
const PILE_EDGE = 8;
const PILE_MAX_EDGES = 4;
const REFRESH_GAP = 12;

export interface LiftFrame {
  top: number;
  bottom: number;
}

export function stackLayout({
  heights,
  liftedIndex = -1,
  frame = null,
  pullProgress = 0,
}: {
  heights: number[];
  liftedIndex?: number;
  frame?: LiftFrame | null;
  pullProgress?: number;
}) {
  const pull = Math.min(1, Math.max(0, pullProgress));
  const spacing = (STACK_OVERLAP + REFRESH_GAP) * pull;
  let height = 0;
  const resting = heights.map((stripHeight) => {
    const top = height;
    height += stripHeight + spacing;
    return top;
  });
  height = Math.max(0, height - spacing);

  if (liftedIndex < 0 || !frame) {
    return { positions: resting, height, pile: null };
  }

  const count = heights.length - 1;
  const edges = Math.min(count, PILE_MAX_EDGES);
  const depth = count ? (edges - 1) * PILE_EDGE + PILE_TAP_MIN : 0;
  const top = frame.bottom - depth;
  let pileIndex = 0;
  const positions = heights.map((_, index) => {
    if (index === liftedIndex) return frame.top;
    const slot = Math.max(0, pileIndex - (count - edges));
    pileIndex += 1;
    return top + slot * PILE_EDGE;
  });

  return { positions, height, pile: count ? { top, height: depth, count } : null };
}
