import type { StoryScene } from "../types";

/**
 * All library motion (walk cycle, poses, sways, effects, flashes, fades) is designed in frames at 30 fps.
 * At another frame rate, scenes count time in these 30-fps "base frames" (fractional at 60 fps), so
 * everything keeps its speed and simply gets smoother. Audio Sequences convert back to real frames.
 */
export const BASE_FPS = 30;

/** A real frame number as base frames (30 fps). */
export const baseFrame = (frame: number, fps: number) => (frame * BASE_FPS) / fps;

/** A base frame (30 fps) as a whole real frame, for Sequence starts and audio trims. */
export const realFrame = (base: number, fps: number) => Math.round((base * fps) / BASE_FPS);

/** The scene with its length and caption frames in base frames; unchanged at 30 fps. */
export const sceneInBaseFrames = (scene: StoryScene, fps: number): StoryScene => {
  if (fps === BASE_FPS) return scene;
  const b = (f: number) => baseFrame(f, fps);
  return {
    ...scene,
    durationInFrames: b(scene.durationInFrames),
    captions: scene.captions.map((c) => ({
      ...c,
      startFrame: b(c.startFrame),
      endFrame: b(c.endFrame),
      audio: c.audio ? { ...c.audio, from: b(c.audio.from), frames: c.audio.frames === undefined ? undefined : b(c.audio.frames) } : undefined
    }))
  };
};
