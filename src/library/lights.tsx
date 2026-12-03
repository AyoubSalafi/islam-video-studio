import React from "react";
import { ARABIC_FONT_FAMILY } from "../fonts";

/**
 * Non-figurative light forms. No body, face or silhouette, by the user's direction:
 * - AngelLight: a soft core of light with wings (angels "having wings", Quran 35:1).
 * - ProphetLight: a glow with the Prophet's name in a circle; never a figure.
 */

const TONES = {
  mercy: { core: "#FFF8E6", glow: "#F6D98A", wing: "#FFF1CC" },
  punishment: { core: "#E6ECF5", glow: "#7F8DA8", wing: "#C9D2E2" }
} as const;

export type AngelTone = keyof typeof TONES;

/** Drawn in a 300 × 300 box, centred. */
export const AngelLight: React.FC<{ tone: AngelTone; frame: number }> = ({ tone, frame }) => {
  const t = TONES[tone];
  const flap = Math.sin(frame / 9) * 7;
  const hover = Math.sin(frame / 25) * 6;
  // A wing is a fan of long soft feathers.
  const feathers = [-58, -42, -26, -10, 6].map((angle, i) => (
    <ellipse key={angle} cx={150 + 72 - i * 6} cy="150" rx={78 - i * 8} ry="12" transform={"rotate(" + angle + " 150 150)"} />
  ));

  return (
    <g transform={"translate(0 " + hover + ")"}>
      <defs>
        <radialGradient id={"angel-glow-" + tone}>
          <stop offset="0%" stopColor={t.core} stopOpacity="0.95" />
          <stop offset="45%" stopColor={t.glow} stopOpacity="0.45" />
          <stop offset="100%" stopColor={t.glow} stopOpacity="0" />
        </radialGradient>
        <filter id="soft-light" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
      </defs>
      <circle cx="150" cy="150" r="140" fill={"url(#angel-glow-" + tone + ")"} />
      <g fill={t.wing} opacity="0.75" filter="url(#soft-light)">
        <g transform={"rotate(" + -flap + " 150 150)"}>{feathers}</g>
        <g transform={"translate(300 0) scale(-1 1) rotate(" + -flap + " 150 150)"}>{feathers}</g>
      </g>
      <ellipse cx="150" cy="152" rx="20" ry="46" fill={t.core} opacity="0.9" filter="url(#soft-light)" />
    </g>
  );
};

/** Drawn in a 360 × 360 box, centred. */
export const ProphetLight: React.FC<{ name: string; frame: number }> = ({ name, frame }) => {
  const turn = frame / 6;
  const pulse = 1 + Math.sin(frame / 18) * 0.03;

  return (
    <g>
      <defs>
        <radialGradient id="prophet-glow">
          <stop offset="0%" stopColor="#FFFBEF" stopOpacity="1" />
          <stop offset="50%" stopColor="#F3D27E" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#F3D27E" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="180" cy="180" r={170 * pulse} fill="url(#prophet-glow)" />
      <g transform={"rotate(" + turn + " 180 180)"} stroke="#F6E2A8" strokeWidth="2" opacity="0.6">
        {Array.from({ length: 16 }, (_, i) => (
          <path key={i} d="M180 62V30" transform={"rotate(" + i * 22.5 + " 180 180)"} />
        ))}
      </g>
      <circle cx="180" cy="180" r="96" fill="none" stroke="#D9B45E" strokeWidth="3" />
      <circle cx="180" cy="180" r="88" fill="#FFF8E6" fillOpacity="0.88" />
      <text x="180" y="196" textAnchor="middle" direction="rtl" fontFamily={'"' + ARABIC_FONT_FAMILY + '", serif'} fontSize="46" fill="#8A6A2A">
        {name}
      </text>
    </g>
  );
};
