import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import type { StoryScene, TwoLands } from "../../types";

// Above the lying man, so both lands stay visible behind him.
const HORIZON_Y = 650;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Small standing worshippers outside the land he set out for. */
const Worshippers: React.FC = () => (
  <g fill="#F1ECE0" opacity="0.85">
    {[-38, -22, 26, 42].map((x) => (
      <g key={x} transform={"translate(" + x + " 0)"}>
        <rect x="-4" y="-22" width="8" height="22" rx="3" />
        <circle cx="0" cy="-26" r="4" />
      </g>
    ))}
  </g>
);

type Props = { lands: TwoLands; scene: StoryScene; frame: number };

/** The land he left (left, dark) and the land he set out for (right, lit), on the horizon. */
export const TwoLandsLayer: React.FC<Props> = ({ lands, scene, frame }) => {
  const cueStart = (index?: number) => (index === undefined ? Infinity : scene.captions[index]?.startFrame ?? Infinity);
  const approachStart = cueStart(lands.approachFromCue);
  const measureStart = cueStart(lands.measureFromCue);
  const approach = Number.isFinite(approachStart) ? interpolate(frame, [approachStart, approachStart + 45], [0, 1], clamp) : 0;
  const measure = Number.isFinite(measureStart) ? interpolate(frame, [measureStart, measureStart + 30], [0, 1], clamp) : 0;

  const leftX = 110 - 40 * approach;
  const rightX = 610 - 70 * approach;
  const fromX = lands.fromX ?? 360;

  return (
    <AbsoluteFill>
      <svg viewBox="0 0 720 1280" width="100%" height="100%" aria-label="Two lands on the horizon">
        <defs>
          <radialGradient id="land-glow">
            <stop offset="0%" stopColor="#F6D98A" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#F6D98A" stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* The land he left: dark, unlit. */}
        <g transform={"translate(" + leftX + " " + HORIZON_Y + ") scale(" + (1 - 0.3 * approach) + ")"} fill="#3A3752">
          <rect x="-70" y="-60" width="46" height="60" />
          <rect x="-20" y="-84" width="40" height="84" />
          <rect x="24" y="-50" width="50" height="50" />
          <path d="M60 -50L66 -90" stroke="#3A3752" strokeWidth="4" />
          <path d="M66 -90L52 -104M66 -90L78 -102" stroke="#3A3752" strokeWidth="3" />
        </g>
        {/* The land he set out for: warm light, worshippers. */}
        <g transform={"translate(" + rightX + " " + HORIZON_Y + ") scale(" + (1 + 0.35 * approach) + ")"}>
          <ellipse cx="0" cy="-50" rx="140" ry="90" fill="url(#land-glow)" />
          <g fill="#4A4660">
            <rect x="-80" y="-56" width="52" height="56" />
            <rect x="-26" y="-74" width="52" height="74" />
            <path d="M-20 -74Q0 -110 20 -74Z" />
            <rect x="30" y="-48" width="50" height="48" />
          </g>
          <g fill="#E9BE69">
            <rect x="-62" y="-40" width="8" height="14" rx="4" />
            <rect x="-4" y="-52" width="8" height="16" rx="4" />
            <rect x="48" y="-34" width="8" height="12" rx="4" />
          </g>
          <g transform="translate(0 18) scale(0.9)">
            <Worshippers />
          </g>
        </g>
        {/* The measuring: dotted lines from where he lies to each land. */}
        {measure > 0 ? (
          <g stroke="#E9C979" strokeWidth="2.5" strokeDasharray="3 9" strokeLinecap="round" opacity={0.85 * measure}>
            <path d={"M" + fromX + " 752L" + (fromX + (leftX - fromX) * measure) + " " + (752 + (HORIZON_Y - 20 - 752) * measure)} />
            <path d={"M" + fromX + " 752L" + (fromX + (rightX - fromX) * measure) + " " + (752 + (HORIZON_Y - 20 - 752) * measure)} />
          </g>
        ) : null}
      </svg>
    </AbsoluteFill>
  );
};
