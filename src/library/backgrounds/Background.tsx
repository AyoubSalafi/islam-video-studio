import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { baseFrame } from "../time";
import { STAGE } from "../stage";
import { PALETTES, type TimeOfDay } from "./palettes";
import { SETTINGS, type SettingName } from "./settings";

type Props = { setting: SettingName; time: TimeOfDay };

const STARS: [number, number, number][] = [[90, 150, 2.5], [210, 90, 2], [330, 210, 1.8], [420, 120, 2.2], [660, 420, 2], [130, 330, 1.6], [300, 380, 1.8], [690, 140, 1.6], [40, 420, 1.5], [560, 90, 1.7]];

/** Sky (by time of day) + back scenery (by setting) + a continuous floor the figures stand on. */
export const Background: React.FC<Props> = ({ setting, time }) => {
  const frame = baseFrame(useCurrentFrame(), useVideoConfig().fps);
  const p = PALETTES[time];
  const { back: Back, floor: FloorDetails } = SETTINGS[setting];
  const H = STAGE.horizonY;

  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: p.skyTop }}>
      <svg viewBox="0 0 720 1280" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" role="img" aria-label={"Stylized " + setting + " at " + time}>
        <defs>
          <linearGradient id={"sky-" + time} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={p.skyTop} />
            <stop offset="55%" stopColor={p.skyBottom} />
          </linearGradient>
          <linearGradient id={"floor-" + time} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={p.floorFar} />
            <stop offset="35%" stopColor={p.floor} />
          </linearGradient>
          <mask id="crescent">
            <circle cx="548" cy="250" r="62" fill="white" />
            <circle cx="574" cy="232" r="54" fill="black" />
          </mask>
        </defs>
        <rect width="720" height="1280" fill={"url(#sky-" + time + ")"} />
        {time === "night" ? (
          <>
            <g fill={p.light}>
              {STARS.map(([cx, cy, r]) => <circle key={cx + "-" + cy} cx={cx} cy={cy} r={r} opacity={0.5 + 0.3 * Math.sin(frame / 20 + cx)} />)}
            </g>
            <circle cx="548" cy="250" r="62" fill={p.light} mask="url(#crescent)" />
          </>
        ) : time === "day" ? (
          <circle cx="548" cy="250" r="82" fill={p.light} opacity="0.85" />
        ) : (
          // Low sun at dusk and dawn.
          <circle cx="540" cy="610" r="110" fill={p.light} opacity="0.9" />
        )}
        {/* Distant hills behind the scenery */}
        <path d="M0 640Q170 560 350 650T720 620V700H0Z" fill={p.distant} opacity="0.6" />
        <Back p={p} frame={frame} />
        {/* Floor: one continuous surface from the scenery's base down. */}
        <path d={"M0 " + H + "H720V1280H0Z"} fill={"url(#floor-" + time + ")"} />
        <g stroke={p.floorFar} strokeWidth="3" opacity="0.5" fill="none">
          <path d="M40 760Q160 750 260 762" />
          <path d="M430 790Q560 778 690 792" />
          <path d="M120 850Q260 838 380 852" />
        </g>
        <g fill={p.rockShade} opacity="0.35">
          <circle cx="100" cy="742" r="4" />
          <circle cx="535" cy="736" r="4" />
          <circle cx="300" cy="812" r="5" />
        </g>
        {FloorDetails ? (
          <FloorDetails p={p} frame={frame} />
        ) : null}
      </svg>
    </AbsoluteFill>
  );
};
