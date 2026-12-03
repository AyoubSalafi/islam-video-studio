import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import type { PersonRole, SceneCharacter, StoryScene } from "../../types";
import { STAGE } from "../stage";
import { AngelLight, ProphetLight } from "../lights";
import { Person } from "./Person";
import { ANIMALS, Animal, isAnimal } from "../animals/Animal";
import { ANIMATED, DYING_FRAMES, DYING_IMPACT, STRIKE_SWING, poseAt } from "./poses";

const SCALE = 0.78;
const FAR_SCALE = 0.4;
const CHILD_SCALE = 0.62;
const FADE_FRAMES = 8;
const CHILDREN: PersonRole[] = ["boy", "girl"];

type Props = { scene: StoryScene; frame: number };

/** Places the scene's characters. Timing is by caption index, so it survives audio retiming. */
export const CharacterLayer: React.FC<Props> = ({ scene, frame }) => {
  const cueStarts = scene.captions.map((cue) => cue.startFrame);
  const cueStart = (index: number) => cueStarts[index] ?? scene.durationInFrames;
  const activeCue = scene.captions.findIndex((cue) => frame >= cue.startFrame && frame < cue.endFrame);
  // Far figures first so near ones stand in front.
  const ordered = (scene.characters ?? []).map((c, i) => ({ c, i })).sort((a, b) => Number(b.c.depth === "far") - Number(a.c.depth === "far"));

  return (
    <AbsoluteFill>
      {ordered.map(({ c: character, i }) => {
        const start = character.fromCue === undefined ? 0 : cueStart(character.fromCue);
        const end = character.untilCue === undefined ? scene.durationInFrames : cueStart(character.untilCue);
        if (frame < start || frame >= end) return null;

        // Present from the scene start: no fade-in (the scene's own dip covers it; a cold open shows it on frame 0).
        const opacity = Math.min(1, start === 0 ? 1 : (frame - start + 1) / FADE_FRAMES, (end - frame) / FADE_FRAMES);
        const x = character.toX === undefined || end - start < 2
          ? character.x
          : interpolate(frame, [start, end - 1], [character.x, character.toX], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const local = frame - start;

        if (character.role === "angel" || character.role === "prophetLight") {
          const size = character.role === "angel" ? 300 : 360;
          const y = character.y ?? 420;
          return (
            <svg key={i} width={size} height={size} viewBox={"0 0 " + size + " " + size} role="img" aria-label={character.role === "angel" ? "Abstract winged light" : "Light with a name in a circle"} style={{ position: "absolute", left: x - size / 2, top: y - size / 2, overflow: "visible", opacity }}>
              {character.role === "angel" ? <AngelLight tone={character.tone ?? "mercy"} frame={local} /> : <ProphetLight name={character.name ?? ""} frame={local} />}
            </svg>
          );
        }

        if (isAnimal(character.role)) {
          const spec = ANIMALS[character.role];
          const scale = SCALE * spec.scale * (character.scale ?? 1) * (character.depth === "far" ? FAR_SCALE / SCALE : 1);
          const ground = character.depth === "far" ? STAGE.farGroundY : STAGE.groundY;
          // Ground animals stand on the floor (box bottom 210 = feet); flyers and swimmers centre on y.
          const top = spec.ground && character.y === undefined ? ground - 210 * scale : (character.y ?? 520) - 110 * scale;
          return (
            <svg key={i} width={300 * scale} height={220 * scale} viewBox="0 0 300 220" role="img" aria-label={"Faceless animal: " + character.role} style={{ position: "absolute", left: x - 150 * scale, top, overflow: "visible", opacity: character.depth === "far" ? opacity * 0.85 : opacity, transform: character.facing === "left" ? "scaleX(-1)" : undefined }}>
              <Animal kind={character.role} frame={local} moving={character.pose === "walk"} thirsty={character.thirsty} />
            </svg>
          );
        }

        return (
          <PersonOnStage
            key={i}
            uid={scene.id + "-p" + i}
            character={character}
            role={character.role}
            x={x}
            opacity={opacity}
            frame={frame}
            local={local}
            start={start}
            cueStarts={cueStarts}
            speaking={(character.speaksAtCues?.includes(activeCue) ?? false) || (character.speaker !== undefined && scene.captions[activeCue]?.speaker === character.speaker)}
            glowing={character.glowFromCue !== undefined && frame >= cueStart(character.glowFromCue)}
          />
        );
      })}
    </AbsoluteFill>
  );
};

type PersonOnStageProps = {
  uid: string;
  character: SceneCharacter;
  role: PersonRole;
  x: number;
  opacity: number;
  frame: number;
  local: number;
  start: number;
  cueStarts: number[];
  speaking: boolean;
  glowing: boolean;
};

const PersonOnStage: React.FC<PersonOnStageProps> = ({ uid, character, role, x, opacity, frame, local, start, cueStarts, speaking, glowing }) => {
  const far = character.depth === "far";
  const scale = (far ? FAR_SCALE : SCALE) * (CHILDREN.includes(role) ? CHILD_SCALE : 1) * (character.scale ?? 1);
  const ground = far ? STAGE.farGroundY : STAGE.groundY;
  const { params, pose, local: sincePose } = poseAt(character.pose ?? "stand", character.actions, cueStarts, frame, start);
  const impactFrame = pose === "dying" ? sincePose - DYING_FRAMES * DYING_IMPACT : undefined;
  const strikeT = pose === "strike" ? sincePose / ANIMATED.strike.frames : -1;
  const swingTrail = strikeT >= STRIKE_SWING[0] && strikeT <= STRIKE_SWING[1] + 0.15 ? 1 - Math.max(0, strikeT - STRIKE_SWING[1]) / 0.15 : 0;

  return (
    <svg
      width={200 * scale}
      height={460 * scale}
      viewBox="0 0 200 460"
      role="img"
      aria-label={"Faceless figure: " + role}
      style={{
        position: "absolute",
        left: x - 100 * scale,
        top: ground - 460 * scale,
        overflow: "visible",
        opacity: far ? opacity * 0.85 : opacity,
        filter: far ? "saturate(0.6) brightness(0.92)" : undefined,
        transform: character.facing === "left" ? "scaleX(-1)" : undefined
      }}
    >
      {glowing ? (
        <>
          <defs>
            <radialGradient id={uid + "-glow"}>
              <stop offset="0%" stopColor="#FFF1CC" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#F6D98A" stopOpacity="0" />
            </radialGradient>
          </defs>
          <ellipse cx="100" cy={410 - 170 * (1 - params.lying)} rx={170 + 130 * params.lying} ry={280 - 150 * params.lying} fill={"url(#" + uid + "-glow)"} opacity={0.7 + Math.sin(frame / 15) * 0.15} />
        </>
      ) : null}
      <Person role={role} pose={params} walking={pose === "walk"} speaking={speaking} frame={local} holds={character.holds} uid={uid} impactFrame={impactFrame} swingTrail={swingTrail} />
    </svg>
  );
};
