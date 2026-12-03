// Run: npm test
import assert from "node:assert/strict";
import { DYING_FRAMES, POSES, TRANSITION_FRAMES, poseAt } from "../src/library/people/poses.ts";

const cueStarts = [0, 100, 200];
// Before any action: the initial pose, exactly.
assert.deepEqual(poseAt("stand", [{ atCue: 1, pose: "bow" }], cueStarts, 50).params, POSES.stand);
// Mid-transition: between the two poses.
const mid = poseAt("stand", [{ atCue: 1, pose: "bow" }], cueStarts, 100 + TRANSITION_FRAMES / 2).params;
assert.ok(mid.head > 0 && mid.head < POSES.bow.head);
// After the transition: the new pose, exactly.
assert.deepEqual(poseAt("stand", [{ atCue: 1, pose: "bow" }], cueStarts, 100 + TRANSITION_FRAMES).params, POSES.bow);
// Dying ends lying on the ground and reports its own clock.
const dead = poseAt("walk", [{ atCue: 1, pose: "dying" }], cueStarts, 100 + DYING_FRAMES);
assert.equal(dead.pose, "dying");
assert.equal(dead.params.lying, 1);
assert.equal(poseAt("walk", [{ atCue: 1, pose: "dying" }], cueStarts, 100).params.lying, 0);
// After dying, a later pose blends from the fallen pose.
assert.equal(poseAt("stand", [{ atCue: 1, pose: "dying" }, { atCue: 2, pose: "fallen" }], cueStarts, 200).params.lying, 1);
console.log("poses: all checks passed");

// Footfalls: a foot lands every π·5 ≈ 15.7 frames, first at 5·π/2 ≈ 8.
import { footfallFrames } from "../src/library/people/poses.ts";
assert.deepEqual(footfallFrames(0, 50), [8, 24, 39]);
assert.deepEqual(footfallFrames(20, 40), [24, 39]);
console.log("footfalls: all checks passed");

// Well cutaway (library/mechanics): down on its line, kneeling at the water, back up holding the item later.
{
  const { wellProgress, cutawaySpan, holdsFrom } = await import("../src/library/mechanics/well.ts");
  const scene = { durationInFrames: 300, captions: [{ startFrame: 0 }, { startFrame: 100 }, { startFrame: 200 }] };
  const c = { kind: "well", fromCue: 0, untilCue: 2, untilDelay: 20, role: "man", start: "top", moves: [{ atCue: 0, delay: 10, to: "bottom", frames: 50 }, { atCue: 1, to: "top", frames: 40 }], holds: { item: "shoe", atCue: 0, delay: 80 } };
  assert.deepEqual(wellProgress(scene, c, 5), { p: 0, moving: false });
  assert.ok(wellProgress(scene, c, 35).moving && wellProgress(scene, c, 35).p > 0 && wellProgress(scene, c, 35).p < 1);
  assert.deepEqual(wellProgress(scene, c, 90), { p: 1, moving: false });
  assert.deepEqual(wellProgress(scene, c, 150), { p: 0, moving: false });
  assert.deepEqual(cutawaySpan(scene, c), { from: 0, to: 220 });
  assert.equal(holdsFrom(scene, c), 80);
  console.log("well cutaway: all checks passed");
}

// Delayed pose actions (e.g. a stumble mid-line): base frames after the line starts, kept in time order.
{
  const acts = [{ atCue: 1, pose: "sit" }, { atCue: 0, delay: 40, pose: "kneel" }, { atCue: 0, delay: 70, pose: "walk" }];
  const starts = [0, 100];
  assert.equal(poseAt("walk", acts, starts, 39).pose, "walk");
  assert.equal(poseAt("walk", acts, starts, 40).pose, "kneel");
  assert.equal(poseAt("walk", acts, starts, 70).pose, "walk");
  assert.equal(poseAt("walk", acts, starts, 100).pose, "sit");
  console.log("pose delays: all checks passed");
}

// Props that rise from the ground (scene.props rise): 0 on their first frame, 1 once grown, never shrinking.
{
  const { RISE_FRAMES, riseAt } = await import("../src/library/props/rise.ts");
  assert.equal(riseAt(50, 50), 0);
  assert.equal(riseAt(50 + RISE_FRAMES, 50), 1);
  assert.equal(riseAt(500, 50), 1);
  const mid = riseAt(50 + RISE_FRAMES / 2, 50);
  assert.ok(mid > 0 && mid < 1);
  assert.ok(riseAt(51, 50) <= riseAt(52, 50));
  console.log("prop rise: all checks passed");
}
