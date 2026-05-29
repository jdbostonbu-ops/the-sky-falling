// palette.ts
// ============================================================
// THE COLOR SYSTEM — explained
//
// Why a dark navy background (#0A0E1A)?
//   A near-black navy makes every bright object "pop" with high
//   contrast. On a light background the same colors would look
//   washed out; on pure black they would feel harsh. Navy keeps
//   the scene readable but soft, and reads as a night sky — which
//   fits a game literally called "The Sky is Falling".
//
// Why these six colors?
//   They are spaced around the color wheel (blue, teal, orange,
//   pink, gold, purple) so any two characters are easy to tell
//   apart at a glance. They are all high-saturation but share a
//   similar brightness, so no single character visually dominates
//   — the cast feels like one harmonious set, not a random mix.
//
// Why cool blue + warm orange lights?
//   Lighting an object from two opposite temperatures (a cool key
//   light and a warm fill) gives it dimension: one side reads cool,
//   the other warm, and the rounded forms of the dinosaurs show a
//   clear gradient across them. A single white light would make
//   everything look flat.
// ============================================================

export const BACKGROUND = "#0A0E1A"; // dark navy — the night sky
export const GRID_COLOR = "#2ECCB6"; // teal grid lines on the floor
export const STAR_COLOR = "#8899BB"; // soft blue-grey stars

// The shared 6-color palette. Characters and shapes both draw
// from this same array, which is what makes the world feel unified.
export const PALETTE: readonly string[] = [
  "#4DA3FF", // blue
  "#2ECCB6", // teal
  "#FF8A3D", // orange
  "#FF5CAD", // pink
  "#FFD166", // gold
  "#9B5DE5", // purple
] as const;

// The two light colors.
export const COOL_LIGHT = "#66BBFF"; // cool blue key light
export const WARM_LIGHT = "#FF8855"; // warm orange fill light

// Pick a random color from the palette.
export const randomColor = (): string =>
  PALETTE[Math.floor(Math.random() * PALETTE.length)];
