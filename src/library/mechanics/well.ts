import type { Cutaway, CutawayMove, StoryScene } from "../../types.ts";
import { ease } from "../people/poses.ts";

/** Pure timing for the well cutaway (WellCutaway.tsx). Scene and frame in 30-fps base frames. */
const cueStart = (scene: StoryScene, i: number) => scene.captions[i]?.startFrame ?? scene.durationInFrames;
const moveStart = (scene: StoryScene, m: CutawayMove) => cueStart(scene, m.atCue) + (m.delay ?? 0);

/** Base frames the cutaway is on screen. */
export const cutawaySpan = (scene: StoryScene, c: Cutaway) => ({
  from: cueStart(scene, c.fromCue),
  to: c.untilCue === undefined ? scene.durationInFrames : cueStart(scene, c.untilCue) + (c.untilDelay ?? 0)
});

/** Where the figure is: 0 standing beside the well, 1 kneeling at the water; moving while a climb runs. */
export const wellProgress = (scene: StoryScene, c: Cutaway, frame: number) => {
  let p = c.start === "bottom" ? 1 : 0;
  let moving = false;
  for (const m of [...c.moves].sort((a, b) => moveStart(scene, a) - moveStart(scene, b))) {
    const start = moveStart(scene, m);
    if (frame < start) break;
    const t = Math.min(1, (frame - start) / (m.frames ?? 50));
    moving = t < 1;
    p = p + ((m.to === "bottom" ? 1 : 0) - p) * ease(t);
  }
  return { p, moving };
};

/** Base frame from which the figure holds the cutaway's item. */
export const holdsFrom = (scene: StoryScene, c: Cutaway) => (c.holds ? cueStart(scene, c.holds.atCue) + (c.holds.delay ?? 0) : Infinity);
