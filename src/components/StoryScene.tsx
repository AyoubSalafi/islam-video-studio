import React from "react";
import { AbsoluteFill, Html5Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import type { StoryScene as StorySceneData } from "../types";
import { BilingualCaptions } from "./BilingualCaptions";
import { Background } from "../library/backgrounds/Background";
import { PALETTES } from "../library/backgrounds/palettes";
import { CharacterLayer } from "../library/people/CharacterLayer";
import { TwoLandsLayer } from "../library/story/TwoLands";
import { PropLayer } from "../library/props/PropLayer";
import { SoundLayer } from "../library/sound/SoundLayer";
import { BackEffects, FrontEffects, quakeOffset } from "../library/effects/Effects";
import { WarmGrade } from "../library/effects/Cinematic";
import { LATIN_FONT_FAMILY } from "../fonts";
import { SAFE_AREA } from "../safeArea";
import { baseFrame, sceneInBaseFrames } from "../library/time";
import { Overlays } from "../library/overlays/Overlays";
import { WellCutaway } from "../library/mechanics/WellCutaway";

type Props = { scene: StorySceneData; /** The episode's first scene: every video opens cold, fully shown on frame 0. */ coldOpen?: boolean };

/** Frames to fade in from and out to the dark backdrop at each scene edge. */
const DIP_FRAMES = 10;

export const StoryScene: React.FC<Props> = ({ scene: realScene, coldOpen }) => {
  const realFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  // Motion runs in 30-fps base frames (see library/time.ts); captions and voice stay in real frames.
  const frame = baseFrame(realFrame, fps);
  const scene = sceneInBaseFrames(realScene, fps);
  // A cold open is fully shown on frame 0: no heading slide-in, no fade from dark.
  const entrance = coldOpen ? 1 : spring({ frame: realFrame, fps, config: { damping: 18, stiffness: 70 } });
  const titleY = interpolate(entrance, [0, 1], [34, 0]);
  const activeCue = realScene.captions.find((cue) => realFrame >= cue.startFrame && realFrame < cue.endFrame);
  // Plain min() instead of interpolate(): stays valid for scenes shorter than two dips.
  const dip = Math.max(0, Math.min(1, coldOpen ? 1 : (frame + 1) / DIP_FRAMES, (scene.durationInFrames - frame) / DIP_FRAMES));
  const camera = scene.camera ?? {};
  const drift = interpolate(frame, [0, Math.max(1, scene.durationInFrames - 1)], [camera.from ?? 1, camera.to ?? 1.06], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // Punch-in: a quick push (4 frames in) held for the key line, easing back over its last 10 frames.
  const punch = (camera.punchAtCues ?? []).reduce((p, index) => {
    const cue = scene.captions[index];
    if (!cue || frame < cue.startFrame || frame >= cue.endFrame) return p;
    const t = Math.min(1, (frame - cue.startFrame) / 4, (cue.endFrame - frame) / 10);
    return Math.max(p, 1 - (1 - t) * (1 - t));
  }, 0);
  const zoom = drift * (1 + 0.09 * punch);

  const shake = scene.effects?.includes("quake") ? quakeOffset(frame) : { x: 0, y: 0 };

  return (
    <AbsoluteFill style={{ opacity: dip, overflow: "hidden" }}>
      <SoundLayer scene={scene} fps={fps} />
      {realScene.captions.map((cue, i) =>
        cue.audio ? (
          <Sequence key={"voice-" + i} from={cue.audio.from} layout="none">
            <Html5Audio src={staticFile(cue.audio.src)} />
          </Sequence>
        ) : null
      )}
      {/* The world moves with the camera; heading and captions stay fixed. */}
      <AbsoluteFill style={{ transform: "translate(" + (Math.sin(frame / 90) * 4 + shake.x) + "px, " + (shake.y - (camera.liftY ?? 0)) + "px) scale(" + zoom + ")", transformOrigin: (camera.focusX ?? 360) + "px " + (camera.focusY ?? 640) + "px" }}>
        <Background setting={scene.setting} time={scene.time} />
        <BackEffects effects={scene.effects} frame={frame} />
        {scene.twoLands ? <TwoLandsLayer lands={scene.twoLands} scene={scene} frame={frame} /> : null}
        {scene.props ? <PropLayer scene={scene} frame={frame} /> : null}
        {/* No stand-in figure when a scene has no characters (user direction, 2026-12-01). */}
        {scene.characters ? <CharacterLayer scene={scene} frame={frame} /> : null}
        {/* Mechanics (library/mechanics) draw over the world on their lines. */}
        <WellCutaway scene={scene} frame={frame} />
        <FrontEffects effects={scene.effects} frame={frame} />
        <WarmGrade />
      </AbsoluteFill>
      {/* Checklists and labels stay fixed on screen.
          shortcut: one fixed spot; give overlays their own position if a scene needs another. */}
      <Overlays scene={scene} frame={frame} top={215} />
      {/* Platform side buttons sit lower down, so the heading only needs the left inset on both sides. */}
      <div style={{ position: "absolute", top: SAFE_AREA.top, left: SAFE_AREA.left, right: SAFE_AREA.left, textAlign: "center", color: PALETTES[scene.time].heading, fontFamily: '"' + LATIN_FONT_FAMILY + '", serif', fontSize: 34, letterSpacing: 1.5, opacity: entrance, transform: "translateY(" + titleY + "px)", textShadow: "0 1px 0 rgba(255,255,255,0.2)" }}>
        {scene.heading}
      </div>
      {/* Soft navy fade behind the captions instead of a box. */}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 600, background: "linear-gradient(to bottom, rgba(20, 26, 43, 0) 0%, rgba(20, 26, 43, 0.6) 40%, rgba(20, 26, 43, 0.9) 100%)" }} />
      <BilingualCaptions cue={activeCue} instant={coldOpen && activeCue?.startFrame === 0} />
    </AbsoluteFill>
  );
};
