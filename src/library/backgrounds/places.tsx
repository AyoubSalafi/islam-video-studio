import React from "react";
import type { SettingProps } from "./settings";

/**
 * More settings: mosque (outside and inside), mountain, garden with a river, a camp of hide tents
 * (Quran 16:80) and farmland. Same rules as settings.tsx: back scenery stands on y = 700,
 * floor details are drawn over the floor.
 */
const GOLD = "#D9B45E";

/** Round-topped fruit tree. */
const FruitTree: React.FC<SettingProps & { x: number; size: number }> = ({ p, frame, x, size }) => {
  const sway = Math.sin(frame / 45 + x) * 2;
  return (
    <g transform={"rotate(" + sway + " " + x + " 700)"}>
      <path d={"M" + x + " 700V" + (700 - size * 0.9)} stroke={p.trunk} strokeWidth={size * 0.12} strokeLinecap="round" />
      <circle cx={x} cy={700 - size} r={size * 0.55} fill={p.foliage} />
      <circle cx={x - size * 0.35} cy={700 - size * 0.8} r={size * 0.38} fill={p.foliage} />
      <circle cx={x + size * 0.35} cy={700 - size * 0.85} r={size * 0.4} fill={p.foliage} />
      {[[-0.2, -1.05], [0.25, -0.9], [-0.4, -0.75], [0.1, -0.7]].map(([dx, dy], i) => (
        <circle key={i} cx={x + dx * size} cy={700 + dy * size} r={size * 0.06} fill="#C9603A" />
      ))}
    </g>
  );
};

export const Mosque: React.FC<SettingProps> = ({ p }) => (
  <g>
    {/* Minarets */}
    {[90, 630].map((x) => (
      <g key={x} fill={p.structure}>
        <rect x={x - 22} y="300" width="44" height="400" />
        <rect x={x - 30} y="380" width="60" height="12" fill={p.structureShade} />
        <path d={"M" + (x - 22) + " 300Q" + x + " 240 " + (x + 22) + " 300Z"} />
        <path d={"M" + x + " 250V226"} stroke={GOLD} strokeWidth="4" />
        <circle cx={x} cy="222" r="5" fill={GOLD} />
      </g>
    ))}
    {/* Prayer hall with a great dome */}
    <rect x="150" y="480" width="420" height="220" fill={p.structure} />
    <path d="M230 480Q360 300 490 480Z" fill={p.structureShade} />
    <path d="M360 330V300" stroke={GOLD} strokeWidth="4" />
    <circle cx="360" cy="296" r="6" fill={GOLD} />
    {/* Arched doorways */}
    <g fill={p.openings} opacity={p.dark ? 0.9 : 0.75}>
      {[210, 290, 370, 450].map((x) => <path key={x} d={"M" + x + " 700V600Q" + (x + 30) + " 560 " + (x + 60) + " 600V700Z"} />)}
    </g>
  </g>
);

export const MosqueInteriorBack: React.FC<SettingProps> = ({ p }) => (
  <g>
    <rect width="720" height="700" fill="#EDE4D0" />
    {/* Rows of arches on columns */}
    {[0, 1, 2, 3].map((i) => (
      <path key={i} d={"M" + (i * 180) + " 700V380Q" + (i * 180 + 90) + " 250 " + (i * 180 + 180) + " 380V700"} fill="none" stroke="#C9A66B" strokeWidth="18" />
    ))}
    {[0, 180, 360, 540, 720].map((x) => <rect key={x} x={x - 14} y="370" width="28" height="330" fill="#D9C7A4" />)}
    {/* Mihrab in the centre of the qibla wall */}
    <path d="M300 700V520Q360 440 420 520V700Z" fill="#C4AC86" stroke={GOLD} strokeWidth="6" />
    <path d="M322 700V530Q360 476 398 530V700Z" fill="#B0966C" />
    {/* Minbar to its right */}
    <path d="M440 700V660H470V620H500V580H530V700Z" fill="#7A5136" />
    {/* Hanging lamps */}
    {[90, 270, 450, 630].map((x) => (
      <g key={x}>
        <path d={"M" + x + " 0V200"} stroke="#6E5A3A" strokeWidth="2" />
        {p.dark ? <circle cx={x} cy="220" r="40" fill="#F6D98A" opacity="0.25" /> : null}
        <path d={"M" + (x - 14) + " 200H" + (x + 14) + "L" + (x + 18) + " 226L" + x + " 242L" + (x - 18) + " 226Z"} fill="#B08A3A" />
      </g>
    ))}
    {p.dark ? <rect width="720" height="700" fill="#141A2B" opacity="0.35" /> : null}
  </g>
);

export const MosqueInteriorFloor: React.FC<SettingProps> = ({ p }) => (
  <g>
    <rect y="700" width="720" height="580" fill="#7A2E3A" />
    {/* Prayer rows woven into the carpet */}
    {[740, 800, 880, 980, 1100].map((y) => <path key={y} d={"M0 " + y + "H720"} stroke="#D9B45E" strokeWidth="3" opacity="0.6" />)}
    {p.dark ? <rect y="700" width="720" height="580" fill="#141A2B" opacity="0.35" /> : null}
  </g>
);

export const Mountain: React.FC<SettingProps> = ({ p }) => (
  <g>
    <path d="M0 700L120 380L230 520L380 240L520 470L620 360L720 520V700Z" fill={p.rock} />
    <path d="M380 240L330 330L380 310L420 360Z M120 380L90 450L130 430Z" fill={p.rockShade} opacity="0.7" />
    <path d="M0 700L180 560L320 640L480 580L720 660V700Z" fill={p.rockShade} opacity="0.6" />
  </g>
);

export const Garden: React.FC<SettingProps> = (props) => (
  <g>
    <FruitTree {...props} x={80} size={150} />
    <FruitTree {...props} x={230} size={120} />
    <FruitTree {...props} x={520} size={140} />
    <FruitTree {...props} x={660} size={110} />
  </g>
);

/** A river running across the garden floor ("gardens beneath which rivers flow", Quran 18:31). */
export const GardenFloor: React.FC<SettingProps> = ({ p, frame }) => (
  <g>
    <rect y="700" width="720" height="580" fill={p.foliage} opacity="0.55" />
    <path d="M0 735Q180 715 360 740T720 730V770Q540 780 360 760T0 775Z" fill={p.water} />
    {[0, 1, 2].map((i) => (
      <path key={i} d={"M" + ((frame * 2 + i * 240) % 760 - 40) + " " + (748 + i * 6) + "h30"} stroke="white" strokeOpacity="0.4" strokeWidth="2" />
    ))}
  </g>
);

/** Tents of animal hides (Quran 16:80). */
export const Camp: React.FC<SettingProps> = ({ p }) => (
  <g>
    {[[110, 1], [380, 1.3], [610, 0.9]].map(([x, s]) => (
      <g key={x} transform={"translate(" + x + " 700) scale(" + s + ")"}>
        <path d="M-130 0L-95 -110H95L130 0Z" fill="#4E3E30" />
        <path d="M-95 -110L0 -138L95 -110" fill="#5E4A38" />
        <path d="M-26 0V-80H26V0Z" fill={p.dark ? "#F2B866" : "#1E1812"} opacity={p.dark ? 0.8 : 1} />
      </g>
    ))}
  </g>
);

export const CampFloor: React.FC<SettingProps> = ({ p, frame }) => (
  <g transform="translate(250 790)">
    <ellipse cx="0" cy="0" rx="60" ry="12" fill="black" opacity="0.2" />
    <path d="M-34 -2L34 -12M-34 -12L34 -2" stroke={p.trunk} strokeWidth="8" strokeLinecap="round" />
    <path d={"M0 -6Q-26 -30 -8 " + (-70 - Math.sin(frame / 3) * 6) + "Q0 -44 6 -54Q24 -30 0 -6Z"} fill="#E9862E" />
    <path d="M0 -8Q-12 -24 -2 -44Q6 -30 10 -34Q14 -20 0 -8Z" fill="#F6D06A" />
  </g>
);

export const Farm: React.FC<SettingProps> = (props) => (
  <g>
    <path d="M0 700V650Q360 610 720 650V700Z" fill={props.p.foliage} opacity="0.7" />
    <FruitTree {...props} x={640} size={110} />
    {/* A small farmhouse */}
    <g fill={props.p.structure}>
      <rect x="60" y="590" width="140" height="110" />
      <path d="M50 594L130 540L210 594Z" fill={props.p.structureShade} />
    </g>
    <rect x="115" y="640" width="30" height="60" fill={props.p.openings} />
  </g>
);

/** Ploughed furrows and young crops. */
export const FarmFloor: React.FC<SettingProps> = ({ p }) => (
  <g>
    {Array.from({ length: 9 }, (_, i) => {
      const y = 715 + i * i * 4 + i * 10;
      return (
        <g key={i}>
          <path d={"M0 " + y + "H720"} stroke={p.rockShade} strokeWidth={2 + i * 0.6} opacity="0.5" />
          {i % 2 === 0 ? Array.from({ length: 12 }, (_, k) => <path key={k} d={"M" + (k * 62 + 20) + " " + (y - 2) + "q4 -" + (8 + i * 2) + " 8 0"} stroke={p.foliage} strokeWidth="3" fill="none" />) : null}
        </g>
      );
    })}
  </g>
);
