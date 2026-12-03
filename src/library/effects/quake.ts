/** Earthquake camera shake in px (several fast sines, so it never looks regular). Pure: shared by 2D and 3D. */
export const quakeOffset = (frame: number) => ({
  x: 9 * Math.sin(frame * 1.7) + 5 * Math.sin(frame * 3.1 + 1),
  y: 6 * Math.sin(frame * 2.3 + 2) + 3 * Math.sin(frame * 4.7)
});
