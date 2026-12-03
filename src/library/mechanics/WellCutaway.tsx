import React from "react";
import { interpolate } from "remotion";
import type { StoryScene } from "../../types";
import { PALETTES } from "../backgrounds/palettes";
import { Person } from "../people/Person";
import { POSES, mix, type PoseParams } from "../people/poses";
import { cutawaySpan, holdsFrom, wellProgress } from "./well";
import { ANIMALS, Animal } from "../animals/Animal";

/**
 * Mechanic: a well seen in cross-section (scene.cutaway, kind "well"), for stories where someone climbs down a
 * well and back up (first used for "The Thirsty Dog", Bukhari 2363). Sky and surface at the top, the stone-lined
 * shaft cut open through the earth, water at the bottom above the captions. The figure climbs with alternating
 * arms and legs, kneels at the water, and can be given an item (the filled shoe) at a moment.
 * Drawn over the normal world, fading in and out on its lines. Scene and frame in 30-fps base frames.
 */
const SURFACE = 360;
const BOTTOM = 710;
const SHAFT = { left: 300, right: 420 };
const CENTRE = (SHAFT.left + SHAFT.right) / 2;
const BESIDE = 500;
const FIGURE = 0.55;
const FADE = 8;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Climbing: the raised arm and knee swap sides in a steady rhythm. */
const climbAt = (frame: number): PoseParams => {
  const a = POSES.climb;
  const b: PoseParams = { ...a, nearArm: a.farArm, nearElbow: a.farElbow, farArm: a.nearArm, farElbow: a.nearElbow, nearThigh: a.farThigh, nearKnee: a.farKnee, farThigh: a.nearThigh, farKnee: a.nearKnee };
  return mix(a, b, (Math.sin(frame / 5) + 1) / 2);
};

export const WellCutaway: React.FC<{ scene: StoryScene; frame: number }> = ({ scene, frame }) => {
  const c = scene.cutaway;
  if (!c || c.kind !== "well") return null;
  const { from, to } = cutawaySpan(scene, c);
  if (frame < from || frame >= to) return null;
  const opacity = Math.min(interpolate(frame, [from, from + FADE], [0, 1], clamp), interpolate(frame, [to - FADE, to], [1, 0], clamp));
  const pal = PALETTES[scene.time];
  const { p, moving } = wellProgress(scene, c, frame);

  // Along the path: step over to the shaft at the surface, then straight down to the water.
  const x = p < 0.15 ? interpolate(p, [0, 0.15], [BESIDE, CENTRE]) : CENTRE;
  const feet = p < 0.15 ? SURFACE : interpolate(p, [0.15, 1], [SURFACE + 30, BOTTOM]);
  const pose: PoseParams = moving && p > 0.02 && p < 0.98 ? climbAt(frame) : p >= 0.98 ? POSES.kneel : POSES.stand;
  const holdsAt = holdsFrom(scene, c);
  const ripple = Math.sin(frame / 9);

  const waiting = c.waiting ? ANIMALS[c.waiting] : undefined;
  const animalScale = waiting ? 1.1 * waiting.scale : 0;

  return (
    <div style={{ position: "absolute", inset: 0, opacity }}>
      <svg viewBox="0 0 720 1280" width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="well-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={pal.skyTop} />
            <stop offset="1" stopColor={pal.skyBottom} />
          </linearGradient>
          <linearGradient id="well-earth" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#9A7A54" />
            <stop offset="1" stopColor="#5E4630" />
          </linearGradient>
        </defs>
        {/* Sky and the land at the surface */}
        <rect width="720" height={SURFACE} fill="url(#well-sky)" />
        <circle cx="580" cy="150" r="46" fill={pal.light} opacity="0.85" />
        <path d={"M0 " + (SURFACE - 26) + "Q160 " + (SURFACE - 60) + " 300 " + (SURFACE - 30) + "T720 " + (SURFACE - 36) + "V" + SURFACE + "H0Z"} fill={pal.distant} opacity="0.7" />
        {/* The earth cut open, with layers and stones */}
        <rect y={SURFACE} width="720" height={1280 - SURFACE} fill="url(#well-earth)" />
        <rect y={SURFACE} width="720" height="16" fill={pal.floor} />
        <g stroke="#4E3A28" strokeWidth="3" opacity="0.35" fill="none">
          {[420, 520, 610, 740].map((y, i) => <path key={y} d={"M0 " + y + "Q180 " + (y + (i % 2 ? 14 : -12)) + " 360 " + y + "T720 " + y} />)}
        </g>
        <g fill="#7A6248">
          {[[120, 460, 18], [600, 560, 22], [80, 650, 14], [640, 700, 16], [210, 760, 12]].map(([cx, cy, r]) => <ellipse key={cx + "-" + cy} cx={cx} cy={cy} rx={r} ry={r * 0.6} />)}
        </g>
        {/* The shaft, lined with stone */}
        <rect x={SHAFT.left} y={SURFACE} width={SHAFT.right - SHAFT.left} height={BOTTOM + 30 - SURFACE} fill="#2A1E14" />
        {Array.from({ length: 12 }, (_, row) => {
          const y = SURFACE + 8 + row * 28;
          const off = row % 2 ? 6 : 0;
          return (
            <g key={row} fill="#7A6650" stroke="#4A3A2A" strokeWidth="1.5">
              <rect x={SHAFT.left - 18 + off} y={y} width="22" height="24" rx="3" />
              <rect x={SHAFT.right - 4 - off} y={y} width="22" height="24" rx="3" />
            </g>
          );
        })}
        {/* Water at the bottom */}
        <rect x={SHAFT.left} y={BOTTOM - 22} width={SHAFT.right - SHAFT.left} height="52" fill={pal.water} />
        <path d={"M" + SHAFT.left + " " + (BOTTOM - 22) + "Q" + (CENTRE - 30) + " " + (BOTTOM - 26 + ripple * 3) + " " + CENTRE + " " + (BOTTOM - 22) + "T" + SHAFT.right + " " + (BOTTOM - 22)} stroke="white" strokeOpacity="0.55" strokeWidth="3" fill="none" />
        {/* The well's parapet at the surface */}
        <rect x={SHAFT.left - 22} y={SURFACE - 34} width="26" height="38" rx="4" fill="#9C8466" stroke="#6E5B45" strokeWidth="2" />
        <rect x={SHAFT.right - 4} y={SURFACE - 34} width="26" height="38" rx="4" fill="#9C8466" stroke="#6E5B45" strokeWidth="2" />
      </svg>
      {waiting && c.waiting ? (
        <svg width={300 * animalScale} height={220 * animalScale} viewBox="0 0 300 220" style={{ position: "absolute", left: 190 - 150 * animalScale, top: SURFACE - 210 * animalScale, overflow: "visible" }}>
          <Animal kind={c.waiting} frame={frame} moving={false} thirsty={c.waitingThirsty} />
        </svg>
      ) : null}
      <svg width={200 * FIGURE} height={460 * FIGURE} viewBox="0 0 200 460" style={{ position: "absolute", left: x - 100 * FIGURE, top: feet - 460 * FIGURE, overflow: "visible", transform: "scaleX(-1)" }}>
        <Person role={c.role} pose={pose} walking={false} speaking={false} frame={frame} holds={frame >= holdsAt ? c.holds?.item : undefined} uid={"well-" + scene.id} />
      </svg>
    </div>
  );
};
