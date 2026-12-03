/**
 * One shared stage so backgrounds, figures and effects agree where the ground is.
 * Back scenery (buildings, stalls, rocks) stands on horizonY; the floor runs from there down.
 */
export const STAGE = {
  width: 720,
  height: 1280,
  /** Where the floor meets the back scenery. */
  horizonY: 700,
  /** Feet of near figures: on the floor, above the tallest caption. */
  groundY: 770,
  /** Feet of far (background) figures: just in front of the back scenery. */
  farGroundY: 714
} as const;
