// Use the layout viewport. The visual viewport shrinks while typing.
// Leave the folded cover (including 678 × 466 landscape) on phone navigation.
export const UNFOLDED = "(any-pointer: coarse) and (600px <= width < 1400px) and (height >= 520px)";
export const UNFOLDED_LANDSCAPE = UNFOLDED + " and (orientation: landscape) and (width >= 48rem)";
export const SINGLE_THREAD = "(width < 48rem), " + UNFOLDED + " and (orientation: portrait)";
