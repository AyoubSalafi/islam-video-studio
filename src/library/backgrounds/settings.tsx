import React from "react";
import { STAGE } from "../stage";
import type { Palette } from "./palettes";
import { Camp, CampFloor, Farm, FarmFloor, Garden, GardenFloor, Mosque, MosqueInteriorBack, MosqueInteriorFloor, Mountain } from "./places";
import { Vineyard, VineyardFloor, VineyardRuin, VineyardRuinFloor } from "./gardens";
import { FireEdge, FireEdgeFloor, ParadiseGate, ParadiseGateFloor } from "./hereafter";
import { HomeBack, HomeFloor, HumbleHomeBack, HumbleHomeFloor, PalaceBack, PalaceFloor, RichHomeBack, RichHomeFloor } from "./interiors";

/**
 * Back scenery for each setting, standing on STAGE.horizonY (700) in a 720 × 1280 frame.
 * To add a setting: write a component here and register it in SETTINGS.
 */
export type SettingProps = { p: Palette; frame: number };

const H = STAGE.horizonY;

const PalmTree: React.FC<{ x: number; height: number; lean: number; p: Palette; frame: number }> = ({ x, height, lean, p, frame }) => {
  const topX = x + lean;
  const topY = H - height;
  const sway = Math.sin(frame / 40 + x) * 3;
  return (
    <g>
      <path d={"M" + x + " " + H + "Q" + (x + lean * 0.2) + " " + (H - height / 2) + " " + topX + " " + topY} stroke={p.trunk} strokeWidth="12" strokeLinecap="round" fill="none" />
      <g fill={p.foliage} transform={"rotate(" + sway + " " + topX + " " + topY + ")"}>
        {[-150, -110, -70, -30, 10, 200].map((angle) => (
          <ellipse key={angle} cx={topX + 52} cy={topY} rx="58" ry="13" transform={"rotate(" + angle + " " + topX + " " + topY + ")"} />
        ))}
      </g>
    </g>
  );
};

const ShadeTree: React.FC<SettingProps> = ({ p }) => (
  <g>
    <g stroke={p.trunk} strokeWidth="13" strokeLinecap="round" fill="none">
      <path d="M610 700V420" />
      <path d="M610 430Q520 375 510 325" />
      <path d="M610 430Q680 360 695 310" />
      <path d="M610 430Q560 320 575 280" />
      <path d="M610 430Q660 305 650 265" />
    </g>
    <g fill={p.foliage}>
      <ellipse cx="535" cy="336" rx="60" ry="22" transform="rotate(28 535 336)" />
      <ellipse cx="676" cy="340" rx="62" ry="22" transform="rotate(-32 676 340)" />
      <ellipse cx="578" cy="295" rx="54" ry="20" transform="rotate(75 578 295)" />
      <ellipse cx="650" cy="285" rx="55" ry="20" transform="rotate(-65 650 285)" />
    </g>
  </g>
);

const Openings: React.FC<{ p: Palette; spots: [number, number][] }> = ({ p, spots }) => (
  <g fill={p.openings} opacity={p.dark ? 0.9 : 0.75}>
    {spots.map(([x, y]) => <rect key={x + "-" + y} x={x} y={y} width="34" height="78" rx="17" />)}
  </g>
);

const Courtyard: React.FC<SettingProps> = (props) => (
  <g>
    <g fill={props.p.structure}>
      <path d="M0 700V500H180V700Z" />
      <path d="M35 500Q90 395 145 500Z" />
      <path d="M170 700V455H390V700Z" />
      <path d="M210 455Q270 345 330 455Z" />
      <path d="M390 700V520H720V700Z" />
      <path d="M455 520Q555 395 665 520Z" />
    </g>
    <Openings p={props.p} spots={[[76, 560], [263, 540], [510, 585]]} />
    <ShadeTree {...props} />
  </g>
);

const Village: React.FC<SettingProps> = (props) => (
  <g>
    <g fill={props.p.structure}>
      <path d="M35 700V450L145 365L255 450V700Z" />
      <path d="M220 700V505L315 430L410 505V700Z" />
      <path d="M420 700V465L535 380L650 465V700Z" />
    </g>
    <g fill={props.p.structureShade}>
      <path d="M35 450L145 365L255 450L145 420Z" />
      <path d="M420 465L535 380L650 465L535 430Z" />
    </g>
    <Openings p={props.p} spots={[[76, 560], [298, 590], [510, 575]]} />
    <ShadeTree {...props} />
  </g>
);

const Desert: React.FC<SettingProps> = ({ p, frame }) => (
  <g>
    <path d="M0 700Q120 650 260 690T520 670T720 690V700H0Z" fill={p.floorFar} />
    <PalmTree x={640} height={150} lean={-18} p={p} frame={frame} />
    <PalmTree x={90} height={110} lean={14} p={p} frame={frame} />
  </g>
);

const Market: React.FC<SettingProps> = ({ p }) => {
  const stalls = [
    { x: 20, awning: "#9B4A3A" },
    { x: 260, awning: "#3F5A6B" },
    { x: 500, awning: "#7A6A2E" }
  ];
  return (
    <g>
      {/* Back arcade wall */}
      <path d="M0 700V470H720V700Z" fill={p.structureShade} />
      <g fill={p.structure}>
        {[0, 120, 240, 360, 480, 600].map((x) => (
          <path key={x} d={"M" + x + " 470H" + (x + 120) + "V700H" + (x + 96) + "V560Q" + (x + 60) + " 500 " + (x + 24) + " 560V700H" + x + "Z"} />
        ))}
      </g>
      {stalls.map(({ x, awning }) => (
        <g key={x}>
          <rect x={x + 10} y="560" width="8" height="140" fill={p.trunk} />
          <rect x={x + 182} y="560" width="8" height="140" fill={p.trunk} />
          <path d={"M" + x + " 560L" + (x + 20) + " 520H" + (x + 180) + "L" + (x + 200) + " 560Z"} fill={awning} />
          <g fill="#EDE4D0" opacity="0.85">
            {[0, 1, 2, 3].map((i) => <path key={i} d={"M" + (x + 30 + i * 40) + " 520L" + (x + 22 + i * 44) + " 560H" + (x + 40 + i * 44) + "L" + (x + 46 + i * 40) + " 520Z"} />)}
          </g>
          <rect x={x + 10} y="640" width="180" height="22" fill={p.structureShade} />
          <g>
            <circle cx={x + 50} cy="632" r="10" fill="#C98A3A" />
            <circle cx={x + 70} cy="634" r="9" fill="#8E3B2E" />
            <path d={"M" + (x + 120) + " 640Q" + (x + 112) + " 610 " + (x + 130) + " 604Q" + (x + 148) + " 610 " + (x + 140) + " 640Z"} fill="#B07A4A" />
          </g>
          {p.dark ? <circle cx={x + 100} cy="590" r="7" fill={p.openings} /> : null}
        </g>
      ))}
    </g>
  );
};

const Oasis: React.FC<SettingProps> = ({ p, frame }) => (
  <g>
    <path d="M0 700Q160 660 360 690T720 680V700H0Z" fill={p.floorFar} />
    <PalmTree x={70} height={230} lean={20} p={p} frame={frame} />
    <PalmTree x={170} height={180} lean={-16} p={p} frame={frame} />
    <PalmTree x={680} height={210} lean={-22} p={p} frame={frame} />
    {/* Well */}
    <g>
      <rect x="540" y="640" width="90" height="62" rx="6" fill={p.rock} />
      <ellipse cx="585" cy="640" rx="45" ry="10" fill={p.rockShade} />
      <path d="M550 640V570M620 640V570M544 572H626" stroke={p.trunk} strokeWidth="7" strokeLinecap="round" />
      <path d="M585 572V612" stroke="#C9B48A" strokeWidth="2" />
      <rect x="576" y="610" width="18" height="16" rx="3" fill={p.trunk} />
    </g>
  </g>
);

const Cave: React.FC<SettingProps> = ({ p }) => (
  <g>
    <path d="M0 700V430Q120 330 260 360Q420 300 560 420Q650 480 720 470V700Z" fill={p.rock} />
    <path d="M0 700V520Q140 470 230 520Q120 560 60 700Z" fill={p.rockShade} opacity="0.6" />
    <path d="M520 700Q560 560 720 540V700Z" fill={p.rockShade} opacity="0.6" />
    {/* Cave mouth */}
    <path d="M200 700Q196 540 300 515Q404 540 400 700Z" fill="#14110F" />
    <path d="M220 700Q218 560 300 538" stroke={p.rockShade} strokeWidth="6" fill="none" />
  </g>
);

/** Open sea to the horizon; a distant sail. */
const Sea: React.FC<SettingProps> = ({ p, frame }) => (
  <g>
    <path d={"M" + (520 + Math.sin(frame / 60) * 6) + " 690L" + (548 + Math.sin(frame / 60) * 6) + " 640L" + (556 + Math.sin(frame / 60) * 6) + " 690Z"} fill={p.structureShade} opacity="0.7" />
  </g>
);

const SeaFloor: React.FC<SettingProps> = ({ p, frame }) => (
  <g>
    <rect y="700" width="720" height="580" fill={p.water} />
    <rect y="700" width="720" height="580" fill={p.skyTop} opacity="0.25" />
    <g stroke="white" strokeOpacity="0.3" strokeWidth="3" fill="none">
      {[730, 790, 870, 970].map((y, i) => (
        <path key={y} d={Array.from({ length: 9 }, (_, k) => (k ? "Q" : "M") + (k * 90 - 40 + Math.sin(frame / 20 + i) * 20) + " " + (y + (k % 2 ? -6 : 6))).join(" ").replace(/Q/g, "L")} />
      ))}
    </g>
  </g>
);

/** A beach: open sea to the horizon with no ship in sight, a low headland at the side. */
const Shore: React.FC<SettingProps> = ({ p }) => (
  <g>
    <path d="M-10 700Q30 652 96 662Q150 668 190 700Z" fill={p.rockShade} opacity="0.8" />
  </g>
);

/** The sea along the horizon, foam where it meets the sand; near figures stand on the beach. */
const ShoreFloor: React.FC<SettingProps> = ({ p, frame }) => {
  const swell = Math.sin(frame / 40) * 3;
  return (
    <g>
      <rect y="700" width="720" height={48 + swell} fill={p.water} />
      <rect y="700" width="720" height={48 + swell} fill={p.skyTop} opacity="0.2" />
      <path d={"M0 " + (748 + swell) + Array.from({ length: 10 }, (_, k) => "Q" + (k * 80 + 40) + " " + (754 + swell + (k % 2 ? 4 : -2)) + " " + (k * 80 + 80) + " " + (748 + swell)).join(" ")} stroke="white" strokeOpacity="0.55" strokeWidth="4" fill="none" />
      <rect y={752 + swell} width="720" height="10" fill={p.rockShade} opacity="0.18" />
    </g>
  );
};

/** Details lying on the floor, drawn over it (roads, pools, stones). */
const DesertFloor: React.FC<SettingProps> = ({ p }) => (
  <g>
    {/* Open road running to the horizon. */}
    <path d="M338 700L382 700L540 1280H180Z" fill={p.skyBottom} opacity="0.22" />
    <g fill={p.rock}>
      <path d="M470 720Q490 700 512 718Z" />
      <path d="M180 760Q205 735 236 758Z" />
    </g>
  </g>
);

const OasisFloor: React.FC<SettingProps> = ({ p }) => (
  <g>
    {/* Pool on the floor, behind the near figures. */}
    <ellipse cx="200" cy="728" rx="150" ry="18" fill={p.water} />
    <ellipse cx="200" cy="724" rx="110" ry="8" fill="white" opacity="0.15" />
  </g>
);

const CaveFloor: React.FC<SettingProps> = ({ p }) => (
  <g fill={p.rockShade}>
    <path d="M420 720Q450 690 488 716Z" />
    <path d="M120 712Q140 692 166 712Z" />
  </g>
);

export type SettingName = "courtyard" | "village" | "desert" | "market" | "oasis" | "cave" | "palace" | "rich-home" | "home" | "humble-home" | "sea" | "shore"
  | "mosque" | "mosque-interior" | "mountain" | "garden" | "camp" | "farm" | "vineyard" | "vineyard-ruin" | "fire-edge" | "paradise-gate";

export const SETTINGS: Record<SettingName, { back: React.FC<SettingProps>; floor?: React.FC<SettingProps> }> = {
  courtyard: { back: Courtyard },
  village: { back: Village },
  desert: { back: Desert, floor: DesertFloor },
  market: { back: Market },
  oasis: { back: Oasis, floor: OasisFloor },
  cave: { back: Cave, floor: CaveFloor },
  // Interiors (interiors.tsx)
  palace: { back: PalaceBack, floor: PalaceFloor },
  "rich-home": { back: RichHomeBack, floor: RichHomeFloor },
  home: { back: HomeBack, floor: HomeFloor },
  "humble-home": { back: HumbleHomeBack, floor: HumbleHomeFloor },
  sea: { back: Sea, floor: SeaFloor },
  shore: { back: Shore, floor: ShoreFloor },
  // More places (places.tsx)
  mosque: { back: Mosque },
  "mosque-interior": { back: MosqueInteriorBack, floor: MosqueInteriorFloor },
  mountain: { back: Mountain },
  garden: { back: Garden, floor: GardenFloor },
  camp: { back: Camp, floor: CampFloor },
  farm: { back: Farm, floor: FarmFloor },
  // The two gardens of Surah al-Kahf (gardens.tsx)
  vineyard: { back: Vineyard, floor: VineyardFloor },
  "vineyard-ruin": { back: VineyardRuin, floor: VineyardRuinFloor },
  // The Hereafter, abstract only (hereafter.tsx)
  "fire-edge": { back: FireEdge, floor: FireEdgeFloor },
  "paradise-gate": { back: ParadiseGate, floor: ParadiseGateFloor }
};
