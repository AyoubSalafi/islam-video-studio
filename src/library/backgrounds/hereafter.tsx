import React from "react";
import type { SettingProps } from "./settings";

/**
 * Settings of the Hereafter, kept abstract on purpose:
 * the Fire only as a glowing chasm with flames and smoke on the horizon (Muslim 187: "burnt by the Fire"),
 * Paradise only as its gate with light beyond ("at the gate of the Paradise"). Never show inside Paradise.
 */

/** The edge of the Fire: dark hills, a burning chasm on the horizon to the left, smoke above it; the plain runs on to the right. */
export const FireEdge: React.FC<SettingProps> = ({ frame }) => (
  <g>
    <ellipse cx="130" cy="690" rx="330" ry="140" fill="#FF7A2A" opacity="0.28" />
    {[0, 1, 2].map((i) => {
      const rise = ((frame * 0.6 + i * 53) % 320) / 320;
      return <circle key={i} cx={40 + i * 130} cy={660 - rise * 260} r={40 + rise * 50} fill="#3A302E" opacity={0.5 * (1 - rise)} />;
    })}
    <path d="M0 668Q90 640 180 664T360 656T540 668T720 650V700H0Z" fill="#2E2422" />
    <rect y="684" width="330" height="16" fill="#FF6A1E" />
    {Array.from({ length: 7 }, (_, i) => {
      const h = 34 + ((i * 37) % 30) + Math.sin(frame * 0.35 + i * 2.1) * 8;
      const x = 10 + i * 52;
      return (
        <g key={i}>
          <path d={"M" + (x - 14) + " 698Q" + (x - 10) + " " + (698 - h * 0.6) + " " + x + " " + (698 - h) + "Q" + (x + 10) + " " + (698 - h * 0.6) + " " + (x + 14) + " 698Z"} fill="#FF8A2E" />
          <path d={"M" + (x - 6) + " 698Q" + x + " " + (698 - h * 0.5) + " " + (x + 6) + " 698Z"} fill="#FFD27A" />
        </g>
      );
    })}
  </g>
);

/** Scorched ground with glowing cracks. */
export const FireEdgeFloor: React.FC<SettingProps> = ({ frame }) => (
  <g>
    <rect y="700" width="720" height="580" fill="#3A2E2A" opacity="0.85" />
    {[[90, 760, 120], [430, 730, 150], [250, 800, 90], [560, 790, 110]].map(([x, y, w], i) => (
      <path key={i} d={"M" + x + " " + y + "l" + w / 3 + " -6l" + w / 3 + " 8l" + w / 3 + " -4"} stroke="#FF8A3A" strokeWidth="3" fill="none" opacity={0.6 + 0.3 * Math.sin(frame * 0.2 + i)} />
    ))}
  </g>
);

const WALL = "#F2E4BE";
const GOLD = "#D9B45E";

/** The gate of Paradise: a long wall with a tall arched gateway, light pouring through; nothing inside is shown. */
export const ParadiseGate: React.FC<SettingProps> = ({ frame }) => {
  const pulse = 0.85 + Math.sin(frame / 40) * 0.15;
  return (
    <g>
      <rect y="480" width="720" height="220" fill={WALL} />
      <rect y="470" width="720" height="10" fill={GOLD} />
      <rect x="250" y="380" width="220" height="320" fill={WALL} />
      <rect x="244" y="372" width="232" height="10" fill={GOLD} />
      <ellipse cx="360" cy="560" rx={150 * pulse} ry={210 * pulse} fill="#FFF1C8" opacity="0.45" />
      <path d="M290 700V520A70 70 0 0 1 430 520V700Z" fill="#FFF6DA" stroke={GOLD} strokeWidth="7" />
    </g>
  );
};

/** A meadow before the gate with a pale stone path leading to it. */
export const ParadiseGateFloor: React.FC = () => (
  <g>
    <rect y="700" width="720" height="580" fill="#CFE3A8" opacity="0.35" />
    <path d="M296 700H424L540 1280H180Z" fill="#EADCB8" opacity="0.8" />
  </g>
);
