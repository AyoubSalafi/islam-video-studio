import React from "react";
import { Html5Audio, Sequence, staticFile } from "remotion";
import type { StoryScene } from "../../types";
import { TICK_DELAY, itemStart, overlaySpan } from "../overlays/Overlays";
import { isAnimal } from "../animals/Animal";
import { ANIMATED, DYING_IMPACT, footfallFrames, type PoseName } from "../people/poses";
import type { SettingName } from "../backgrounds/settings";
import { BASE_FPS, baseFrame, realFrame } from "../time";

/**
 * Sound for a scene, placed automatically from what is on screen (no music, by choice).
 * Every file is a real CC0 recording in public/sounds (built by scripts/build-sounds.mjs; credits in
 * public/sounds/LICENSES.md).
 * - Actions from people's poses: sword draw, swing, body fall, and footsteps on the walk cycle's foot
 *   plants (sand, earth or carpet by setting).
 * - Beds: background loops chosen by setting, time of day and effects. They dip under the voice and fade
 *   at the scene edges. Thunder lands on the storm's lightning; a rooster crows when one is on screen.
 * - Editing accents: a soft impact on camera punch-ins and a riser into camera.riseToCue.
 */
const sound = (name: string) => staticFile("sounds/" + name + ".ogg");

const INDOOR: SettingName[] = ["palace", "rich-home", "home", "humble-home", "mosque-interior"];
/** Bare, windswept ground: sand footsteps and wind instead of birds (the ruined garden too). */
const SANDY: SettingName[] = ["desert", "camp", "oasis", "mountain", "vineyard-ruin", "shore"];
const WATERSIDE: SettingName[] = ["garden", "vineyard", "vineyard-ruin"];
/** Trees with a spring at the root (props): a soft stream under them. */
const SPRING_TREES = ["shadeTree", "fairTree", "gateTree"];

/** Length of each bed file in seconds (see scripts/build-sounds.mjs). */
const BED_SECONDS = { crickets: 60, birds: 60, wind: 44, sandstorm: 60, rain: 60, "rain-heavy": 50, fire: 32, waves: 60, stream: 60, rumble: 37, gulls: 60 } as const;
type BedName = keyof typeof BED_SECONDS;

const VOLUME = { draw: 0.55, swing: 0.6, fall: 0.75, step: 0.2, thunder: 0.9, rooster: 0.35, impact: 0.35, riser: 0.4, scene: 0.3, tick: 0.25, parchment: 0.3, label: 0.18 } as const;
const STEP_TAKES = 4;
/** Lightning flashes every 75 frames in the storm effect (Effects.tsx); thunder follows the first flash and every other one after it. */
export const STORM_FLASH_FRAMES = 75;
const RISER_FRAMES = 60;

/** Background beds for a scene: [name, volume]. */
export const sceneBeds = (scene: StoryScene): [BedName, number][] => {
  const has = (effect: string) => (scene.effects ?? []).some((e) => e === effect);
  const beds: [BedName, number][] = [];
  // A storm drowns out the calm beds (crickets, birds, river): heavy rain under a howling wind.
  if (has("storm")) return [["rain-heavy", 1], ["sandstorm", 0.55]];
  // The edge of the Fire: its roar and a hot wind, no crickets or birds.
  if (scene.setting === "fire-edge") beds.push(["fire", 0.8], ["wind", 0.5]);
  else if (!INDOOR.includes(scene.setting)) {
    if (has("sandstorm")) beds.push(["sandstorm", 0.9]);
    else if (SANDY.includes(scene.setting)) beds.push(["wind", 0.5]);
    // A beach has gulls over the waves instead of crickets or songbirds.
    if (scene.setting === "shore") {
      if (scene.time !== "night") beds.push(["gulls", 0.35]);
    }
    else if (scene.time === "night" || scene.time === "dusk") beds.push(["crickets", scene.time === "night" ? 0.6 : 0.35]);
    else if (!SANDY.includes(scene.setting)) beds.push(["birds", scene.time === "dawn" ? 0.5 : 0.3]);
    if (WATERSIDE.includes(scene.setting)) beds.push(["stream", 0.4]);
    if (scene.setting === "sea" || scene.setting === "shore") beds.push(["waves", 0.7]);
  }
  if (has("rain")) beds.push(["rain", 0.7]);
  if (has("flood") && scene.setting !== "sea" && scene.setting !== "shore") beds.push(["waves", 0.6]);
  if (has("quake")) beds.push(["rumble", 1]);
  if (scene.setting !== "fire-edge" && (has("embers") || scene.props?.some((p) => p.prop === "fire"))) beds.push(["fire", 0.45]);
  if (!WATERSIDE.includes(scene.setting) && scene.props?.some((p) => SPRING_TREES.includes(p.prop))) beds.push(["stream", 0.3]);
  return beds;
};

type Cue = { at: number; file: string; volume: number };

/** When each action sound lands, relative to the start of its pose. */
const actionCues = (pose: PoseName, start: number, end: number, appeared: number, far: boolean, surface: string): Cue[] => {
  const v = far ? 0.4 : 1;
  switch (pose) {
    case "unsheathe":
      return [{ at: start + Math.round(ANIMATED.unsheathe.frames * 0.3), file: sound("sword-draw"), volume: VOLUME.draw * v }];
    case "strike":
      // The swing recording peaks about 13 frames in: that lands on the blow.
      return [{ at: start, file: sound("sword-swing"), volume: VOLUME.swing * v }];
    case "dying":
      return [{ at: start + Math.round(ANIMATED.dying.frames * DYING_IMPACT) - 3, file: sound("body-fall"), volume: VOLUME.fall * v }];
    case "walk":
      // Alternate recorded steps so repeats don't sound identical.
      return footfallFrames(start - appeared, end - appeared).map((f, i) => ({ at: appeared + f, file: sound("step-" + surface + "-" + (i % STEP_TAKES)), volume: VOLUME.step * v }));
    default:
      return [];
  }
};

/** Deterministic per-scene start point inside a bed, so scenes sharing a bed don't repeat the same seconds. */
const bedOffset = (sceneId: string, bed: string, bedFrames: number, duration: number) => {
  const room = bedFrames - duration - 1;
  if (room <= 0) return 0;
  let h = 0;
  for (const ch of sceneId + bed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h % room;
};

/** scene: in 30-fps base frames (library/time.ts); fps: the video's real rate, for Sequence starts and trims. */
export const SoundLayer: React.FC<{ scene: StoryScene; fps?: number }> = ({ scene, fps = BASE_FPS }) => {
  const duration = scene.durationInFrames;
  const cueStart = (index: number) => scene.captions[index]?.startFrame ?? duration;
  const surface = INDOOR.includes(scene.setting) ? "indoor" : SANDY.includes(scene.setting) ? "sand" : "earth";

  const cues: Cue[] = (scene.characters ?? []).flatMap((c) => {
    if (c.role === "angel" || c.role === "prophetLight") return [];
    const visibleFrom = c.fromCue === undefined ? 0 : cueStart(c.fromCue);
    const visibleTo = c.untilCue === undefined ? duration : cueStart(c.untilCue);
    if (c.role === "rooster") return [{ at: visibleFrom + 20, file: sound("rooster"), volume: VOLUME.rooster }];
    if (isAnimal(c.role)) return [];
    const steps = [{ start: visibleFrom, pose: c.pose ?? "stand" }, ...(c.actions ?? []).map((a) => ({ start: cueStart(a.atCue), pose: a.pose }))];
    return steps
      .filter((step) => step.start < visibleTo)
      .flatMap((step, i) => actionCues(step.pose, step.start, Math.min(visibleTo, steps[i + 1]?.start ?? visibleTo), visibleFrom, c.depth === "far", surface));
  });
  if (scene.effects?.includes("storm")) {
    for (let flash = 0; flash < duration; flash += STORM_FLASH_FRAMES * 2) cues.push({ at: flash + 8, file: sound("thunder"), volume: VOLUME.thunder });
  }
  for (const index of scene.camera?.punchAtCues ?? []) cues.push({ at: cueStart(index), file: sound("impact"), volume: VOLUME.impact });
  if (scene.camera?.riseToCue !== undefined) cues.push({ at: cueStart(scene.camera.riseToCue) - RISER_FRAMES, file: sound("riser"), volume: VOLUME.riser });
  // Scene sounds on their lines (scene.sounds) and the on-screen devices (Overlays.tsx).
  for (const s of scene.sounds ?? []) cues.push({ at: cueStart(s.atCue) + (s.delay ?? 0), file: sound(s.sound), volume: s.volume ?? VOLUME.scene });
  for (const o of scene.overlays ?? []) {
    const { from } = overlaySpan(scene, o);
    if (o.kind === "label") cues.push({ at: from, file: sound("tick"), volume: VOLUME.label });
    else {
      cues.push({ at: from, file: sound("parchment"), volume: VOLUME.parchment });
      for (const item of o.items) cues.push({ at: itemStart(scene, item) + TICK_DELAY, file: sound("tick"), volume: VOLUME.tick });
    }
  }

  // Beds dip to 55% while a line is spoken, easing over 8 frames, and fade at the scene edges.
  const speech = scene.captions.flatMap((c) => (c.audio ? [[c.audio.from, c.audio.from + (c.audio.frames ?? c.endFrame - c.audio.from)] as const] : []));
  const bedVolume = (base: number) => (f: number) => {
    const gap = speech.reduce((d, [a, b]) => Math.min(d, f < a ? a - f : f > b ? f - b : 0), Infinity);
    const duck = 1 - 0.45 * Math.max(0, 1 - gap / 8);
    const edges = Math.max(0, Math.min(1, f / 15, (duration - f) / 15));
    return base * duck * edges;
  };

  return (
    <>
      {sceneBeds(scene).map(([bed, base]) => {
        const bedFrames = BED_SECONDS[bed] * BASE_FPS;
        const offset = bedOffset(scene.id, bed, bedFrames, duration);
        return <Html5Audio key={bed} src={sound("bed-" + bed)} trimBefore={realFrame(offset, fps)} loop={duration > bedFrames - offset} volume={(f) => bedVolume(base)(baseFrame(f, fps))} />;
      })}
      {cues
        .filter((cue) => cue.at >= 0 && cue.at < duration)
        .map((cue, i) => (
          <Sequence key={i} from={realFrame(cue.at, fps)} layout="none">
            <Html5Audio src={cue.file} volume={cue.volume} />
          </Sequence>
        ))}
    </>
  );
};
