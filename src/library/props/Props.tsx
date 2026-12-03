import React from "react";
import type { FoodKind } from "../references";

/**
 * Objects on the floor: prayer mats and food. Each is drawn around (0, 0) = its spot on the floor.
 * Prayer mats are drawn flat (seen from above) and laid onto the floor with a rotation (direction)
 * and a vertical squash, so any direction works. Food sits upright on the floor.
 * To add a prop: draw it here and register it in MATS or FOODS.
 */

export type MatStyle = "classic" | "round" | "khumra" | "saff";
export type MatColor = "red" | "green" | "navy" | "brown";

const MAT_COLORS: Record<MatColor, { field: string; border: string; accent: string }> = {
  red: { field: "#8E2E2E", border: "#5E1E1E", accent: "#D9B45E" },
  green: { field: "#2E5E3E", border: "#1E3E2A", accent: "#D9B45E" },
  navy: { field: "#28345A", border: "#1A2240", accent: "#E9C979" },
  brown: { field: "#7A5136", border: "#4E3424", accent: "#E6D3B3" }
};

/** One mihrab arch panel pointing toward +x (the qibla side), seen from above. */
const ArchPanel: React.FC<{ x: number; w: number; h: number; c: (typeof MAT_COLORS)[MatColor] }> = ({ x, w, h, c }) => (
  <g>
    <rect x={x} y={-h / 2} width={w} height={h} rx="4" fill={c.border} />
    <rect x={x + 6} y={-h / 2 + 6} width={w - 12} height={h - 12} rx="3" fill={c.field} />
    <path d={"M" + (x + 16) + " " + (-h / 2 + 16) + "H" + (x + w * 0.6) + "Q" + (x + w - 14) + " 0 " + (x + w * 0.6) + " " + (h / 2 - 16) + "H" + (x + 16) + "Z"} fill="none" stroke={c.accent} strokeWidth="3" />
    <circle cx={x + w * 0.45} cy="0" r="6" fill={c.accent} />
  </g>
);

const MatTop: React.FC<{ style: MatStyle; color: MatColor }> = ({ style, color }) => {
  const c = MAT_COLORS[color];
  switch (style) {
    case "round":
      return (
        <g>
          <circle r="70" fill={c.border} />
          <circle r="62" fill={c.field} />
          <circle r="44" fill="none" stroke={c.accent} strokeWidth="3" />
          <path d="M-20 -30Q46 0 -20 30" fill="none" stroke={c.accent} strokeWidth="3" />
          {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={53 * Math.cos((i * Math.PI) / 6)} cy={53 * Math.sin((i * Math.PI) / 6)} r="3" fill={c.accent} />)}
        </g>
      );
    case "khumra":
      // Small woven palm-leaf mat.
      return (
        <g>
          <rect x="-34" y="-26" width="68" height="52" rx="6" fill="#C9A66B" />
          {[-18, -6, 6, 18].map((y) => <path key={y} d={"M-30 " + y + "H30"} stroke="#9C7A42" strokeWidth="3" />)}
          {[-20, 0, 20].map((x) => <path key={x} d={"M" + x + " -22V22"} stroke="#B08A50" strokeWidth="2" />)}
        </g>
      );
    case "saff":
      // A long shared row of prayer places.
      return (
        <g>
          {[-2, -1, 0, 1, 2].map((i) => (
            <g key={i} transform={"translate(0 " + i * 66 + ")"}>
              <ArchPanel x={-55} w={110} h={64} c={c} />
            </g>
          ))}
        </g>
      );
    default:
      return <ArchPanel x={-60} w={120} h={72} c={c} />;
  }
};

/**
 * A prayer mat on the floor. direction: degrees, 0 = the arch points to the right, 90 = away
 * from the viewer, 180 = left, 270 = toward the viewer.
 */
export const PrayerMat: React.FC<{ style: MatStyle; color: MatColor; direction: number }> = ({ style, color, direction }) => (
  <g transform="scale(1 0.32)">
    <g transform={"rotate(" + -direction + ")"}>
      <MatTop style={style} color={color} />
    </g>
  </g>
);

// ---- Food ----

const Bowl: React.FC<{ fill: React.ReactNode; color?: string }> = ({ fill, color = "#8A5A3A" }) => (
  <g>
    {fill}
    <path d="M-34 -14Q-30 14 0 16Q30 14 34 -14Z" fill={color} />
    <ellipse cx="0" cy="-14" rx="34" ry="6" fill="black" opacity="0.15" />
  </g>
);

const Plate: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <g>
    <ellipse cx="0" cy="0" rx="40" ry="10" fill="#B08A5A" />
    <ellipse cx="0" cy="-2" rx="34" ry="7" fill="#D9C39D" />
    {children}
  </g>
);

const dots = (n: number, color: string, r: number, w: number, h: number, y = -6) =>
  Array.from({ length: n }, (_, i) => <circle key={i} cx={((i * 37) % w) - w / 2 + r} cy={y - ((i * 13) % h)} r={r} fill={color} />);

export const FOODS: Record<FoodKind, React.FC> = {
  dates: () => <Plate>{[[-16, -6], [-4, -8], [8, -6], [20, -7], [-10, -14], [4, -15]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx="8" ry="5" fill="#6B3A22" />)}</Plate>,
  grapes: () => (
    <g>
      <path d="M0 -58V-46" stroke="#5A6A3A" strokeWidth="3" />
      {[[-10, -40], [2, -42], [-4, -30], [8, -30], [-14, -28], [2, -18], [-8, -16], [-2, -6]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="8" fill="#5E3A5E" />)}
    </g>
  ),
  pomegranate: () => (
    <g>
      <circle cx="0" cy="-20" r="20" fill="#A8323A" />
      <path d="M-6 -42L0 -36L6 -42L4 -34H-4Z" fill="#7A2228" />
    </g>
  ),
  olives: () => <Bowl fill={dots(10, "#5A6A2E", 5, 50, 8, -16)} color="#C9B48A" />,
  figs: () => <Plate>{[[-14, -10], [6, -12], [-4, -20]].map(([x, y], i) => <path key={i} d={"M" + x + " " + (y + 8) + "Q" + (x - 10) + " " + y + " " + x + " " + (y - 10) + "Q" + (x + 10) + " " + y + " " + x + " " + (y + 8) + "Z"} fill="#5E3A4A" />)}</Plate>,
  milk: () => (
    <g>
      <path d="M-14 0L-18 -40Q-18 -50 -8 -52L-6 -60H6L8 -52Q18 -50 18 -40L14 0Z" fill="#B07A4A" />
      <ellipse cx="0" cy="-58" rx="7" ry="3" fill="#F7F3EA" />
      <path d="M18 -44Q30 -40 18 -26" stroke="#B07A4A" strokeWidth="4" fill="none" />
    </g>
  ),
  honey: () => (
    <g>
      <rect x="-16" y="-38" width="32" height="38" rx="8" fill="#D99A2A" opacity="0.9" />
      <rect x="-18" y="-46" width="36" height="10" rx="3" fill="#8A5A3A" />
      <path d="M-8 -26Q0 -18 8 -26" stroke="#F6C860" strokeWidth="3" fill="none" />
    </g>
  ),
  bread: () => <g>{[0, 1, 2].map((i) => <ellipse key={i} cx={(i - 1) * 6} cy={-6 - i * 7} rx="30" ry="8" fill={i % 2 ? "#C9944E" : "#D9A862"} stroke="#9C6A30" strokeWidth="1.5" />)}</g>,
  fowl: () => (
    <Plate>
      <ellipse cx="0" cy="-14" rx="22" ry="13" fill="#B4703A" />
      <path d="M16 -18L30 -28M14 -10L28 -6" stroke="#B4703A" strokeWidth="7" strokeLinecap="round" />
    </Plate>
  ),
  cucumber: () => <g>{[-8, 8].map((x) => <path key={x} d={"M" + (x - 6) + " -4Q" + (x - 30) + " -40 " + (x + 4) + " -60"} stroke="#5E7A3A" strokeWidth="11" strokeLinecap="round" fill="none" />)}</g>,
  lentils: () => <Bowl fill={dots(18, "#B4703A", 3.5, 56, 6, -16)} />,
  onion: () => (
    <g>
      <path d="M0 0Q-22 -10 -16 -26Q-8 -36 0 -46Q8 -36 16 -26Q22 -10 0 0Z" fill="#B47A6A" />
      <path d="M0 -46V-56" stroke="#7A8A4A" strokeWidth="3" />
    </g>
  ),
  garlic: () => (
    <g>
      <path d="M0 0Q-20 -6 -14 -24Q-6 -32 0 -40Q6 -32 14 -24Q20 -6 0 0Z" fill="#EDE6D6" />
      <path d="M-6 -4Q-8 -20 0 -36M6 -4Q8 -20 0 -36" stroke="#C9C2B4" strokeWidth="1.5" fill="none" />
    </g>
  ),
  ginger: () => <path d="M-26 -6Q-20 -22 -6 -16Q0 -30 10 -22Q22 -28 24 -12Q30 -2 16 -2Z" fill="#C9A66B" />,
  gourd: () => (
    <g>
      <path d="M-6 0Q-30 -4 -24 -26Q-18 -40 -4 -40Q2 -58 8 -60Q6 -40 12 -36Q28 -26 20 -6Q14 2 -6 0Z" fill="#8A9A4A" />
    </g>
  ),
  tharid: () => (
    <Bowl
      fill={
        <g>
          <ellipse cx="0" cy="-16" rx="30" ry="10" fill="#C9944E" />
          {dots(6, "#8A5A3A", 4, 40, 6, -20)}
        </g>
      }
      color="#6E5A48"
    />
  ),
  melon: () => (
    <g>
      <ellipse cx="0" cy="-22" rx="30" ry="22" fill="#4E7A3A" />
      {[-16, -4, 8, 20].map((x) => <path key={x} d={"M" + x + " -42Q" + (x - 4) + " -22 " + x + " -2"} stroke="#2E5A2A" strokeWidth="4" fill="none" />)}
    </g>
  ),
  grain: () => (
    <g>
      <path d="M-26 0Q-30 -40 -14 -52H14Q30 -40 26 0Z" fill="#C9B48A" />
      <path d="M-14 -52Q0 -60 14 -52" stroke="#8A7A5A" strokeWidth="4" fill="none" />
      {dots(9, "#E6C878", 3, 22, 4, -54)}
    </g>
  ),
  apple: () => (
    <g>
      <circle cx="-4" cy="-18" r="16" fill="#A8323A" />
      <circle cx="8" cy="-18" r="16" fill="#A8323A" />
      <path d="M2 -32Q4 -44 10 -46" stroke="#5A4630" strokeWidth="3" fill="none" />
      <path d="M8 -42Q20 -48 22 -38Q14 -36 8 -42Z" fill="#5E7A3A" />
    </g>
  ),
  citron: () => (
    <g>
      <path d="M-24 -6Q-34 -30 -16 -48Q0 -56 16 -48Q34 -30 24 -6Q0 4 -24 -6Z" fill="#E6C43A" />
      <path d="M0 -50Q8 -64 22 -62Q14 -50 0 -50Z" fill="#5E7A3A" />
    </g>
  )
};
