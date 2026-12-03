/** Base frames (30 fps) a rising prop takes to grow from the ground to full size. */
export const RISE_FRAMES = 36;

/** How far a rising prop (scene.props rise: true) has grown, 0..1, eased, from its first frame. */
export const riseAt = (frame: number, start: number) => {
  const t = Math.min(1, Math.max(0, (frame - start) / RISE_FRAMES));
  return t * t * (3 - 2 * t);
};
