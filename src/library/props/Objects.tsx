import React from "react";
import type { ObjectKind } from "../references";

/**
 * Objects mentioned in the Quran and Sunnah (sources in references.ts: OBJECT_REFERENCES),
 * each drawn standing on its floor spot at (0, 0), in the flat house style. Staged in scene.props.
 * To add one: give it a source in OBJECT_REFERENCES and draw it here.
 */
const WOOD = "#7A5136";
const WOOD_DARK = "#5A3A24";
const GOLD = "#D9B45E";
const IRON = "#6E7378";
const CLAY = "#A86A40";

/**
 * A shade tree with a spring at its root (Muslim 187: "take shelter in its shade and drink of its water"),
 * finer each time: blossoms on the second, golden fruit and a glow on the third.
 */
const ShadeTree: React.FC<{ h: number; leaves: string[]; lobes: number; blossom?: string; fruit?: string; glow?: boolean }> = ({ h, leaves, lobes, blossom, fruit, glow }) => {
  const r = h * 0.3;
  const top = -h * 0.72;
  const crown = Array.from({ length: lobes }, (_, i) => (i === 0 ? [0, 0, 1] : [Math.cos(i * 2.4) * 0.8, Math.sin(i * 1.7) * 0.35 - 0.1, 0.62 + (i % 3) * 0.08]));
  const dots = (n: number, k: number) => Array.from({ length: n }, (_, i) => [Math.cos(i * 2.4 + k) * r * 0.95, top + (((i * 0.37 + k) % 1) * 1.1 - 0.55) * r]);
  return (
    <g>
      {glow ? <circle cx="0" cy={top} r={r * 1.9} fill="#FFE6A8" opacity="0.3" /> : null}
      <ellipse cx="30" cy="10" rx="44" ry="9" fill="#5FA9C9" stroke="#A8977C" strokeWidth="4" />
      <path d={"M-" + h * 0.05 + " 0L-" + h * 0.03 + " " + -h * 0.6 + "H" + h * 0.03 + "L" + h * 0.05 + " 0Z"} fill={WOOD} />
      <path d={"M0 " + -h * 0.45 + "L-" + h * 0.12 + " " + -h * 0.62 + "M0 " + -h * 0.5 + "L" + h * 0.12 + " " + -h * 0.66} stroke={WOOD} strokeWidth={h * 0.025} strokeLinecap="round" />
      {crown.map(([x, y, s], i) => <circle key={i} cx={x * r} cy={top + y * r} r={r * s} fill={leaves[i % leaves.length]} />)}
      {blossom ? dots(14, 0.2).map(([x, y], i) => <circle key={"b" + i} cx={x} cy={y} r={h * 0.012} fill={blossom} />) : null}
      {fruit ? dots(10, 0.55).map(([x, y], i) => <circle key={"f" + i} cx={x} cy={y} r={h * 0.022} fill={fruit} />) : null}
    </g>
  );
};

export const OBJECTS: Record<ObjectKind, React.FC> = {
  // A large wooden ship (Quran 11:37): hull, mast and furled sail.
  ship: () => (
    <g>
      <path d="M-200 -40H200L160 10H-160Z" fill={WOOD} />
      <path d="M-200 -40H200" stroke={WOOD_DARK} strokeWidth="6" />
      <path d="M-150 -20H150" stroke={WOOD_DARK} strokeWidth="2" opacity="0.6" />
      <path d="M0 -40V-260" stroke={WOOD_DARK} strokeWidth="8" />
      <path d="M0 -250Q80 -170 0 -70Z" fill="#E6DCC4" />
      <path d="M-120 -40V-90H-40V-40" fill={WOOD_DARK} />
    </g>
  ),
  // Tent of animal hides (Quran 16:80).
  tent: () => (
    <g>
      <path d="M-150 0L-110 -120H110L150 0Z" fill="#4E3E30" />
      <path d="M-110 -120L0 -150L110 -120" fill="#5E4A38" />
      <path d="M-30 0V-90H30V0Z" fill="#1E1812" />
      <path d="M-150 0L-110 -120M150 0L110 -120" stroke="#3A2E24" strokeWidth="3" />
    </g>
  ),
  well: () => (
    <g>
      <rect x="-50" y="-60" width="100" height="60" rx="6" fill="#9C8466" />
      <ellipse cx="0" cy="-60" rx="50" ry="11" fill="#6E5B45" />
      <ellipse cx="0" cy="-60" rx="36" ry="7" fill="#1E1812" />
      <path d="M-40 -60V-140M40 -60V-140M-48 -138H48" stroke={WOOD} strokeWidth="7" strokeLinecap="round" />
      <path d="M0 -138V-96" stroke="#C9B48A" strokeWidth="2" />
      <rect x="-10" y="-98" width="20" height="18" rx="3" fill={WOOD_DARK} />
    </g>
  ),
  // Fire on stacked wood (Quran 21:69).
  fire: () => (
    <g>
      <path d="M-40 -4L40 -16M-40 -16L40 -4" stroke={WOOD_DARK} strokeWidth="9" strokeLinecap="round" />
      <ellipse cx="0" cy="-40" rx="60" ry="50" fill="#F6B04A" opacity="0.18" />
      <path d="M0 -10Q-34 -40 -10 -90Q-4 -60 6 -70Q30 -40 0 -10Z" fill="#E9862E" />
      <path d="M0 -12Q-16 -34 -2 -60Q6 -40 14 -46Q20 -28 0 -12Z" fill="#F6D06A" />
    </g>
  ),
  // A lamp in glass, in a wall niche (Quran 24:35).
  lamp: () => (
    <g>
      <path d="M-50 0V-140Q0 -200 50 -140V0Z" fill="#C4AC86" />
      <circle cx="0" cy="-70" r="46" fill="#F6D98A" opacity="0.3" />
      <path d="M-16 -40Q-24 -80 0 -100Q24 -80 16 -40Z" fill="#EAF2F6" opacity="0.6" stroke="#C9C2B4" strokeWidth="2" />
      <path d="M0 -50Q-6 -62 0 -76Q6 -62 0 -50Z" fill="#FFE6A0" />
      <rect x="-20" y="-40" width="40" height="8" rx="3" fill={CLAY} />
    </g>
  ),
  // Large stationary cooking kettle (Quran 34:13).
  kettle: () => (
    <g>
      <path d="M-60 -70Q-70 -10 -30 0H30Q70 -10 60 -70Z" fill="#3E3A36" />
      <ellipse cx="0" cy="-70" rx="62" ry="12" fill="#2A2724" />
      <path d="M-50 0L-56 10M50 0L56 10M0 0V10" stroke="#2A2724" strokeWidth="6" />
    </g>
  ),
  pitcher: () => (
    <g>
      <path d="M-20 0Q-34 -40 -16 -70V-86H16V-70Q34 -40 20 0Z" fill={CLAY} />
      <path d="M16 -82Q34 -86 26 -60" stroke={CLAY} strokeWidth="5" fill="none" />
      <path d="M-16 -86L-24 -92" stroke={CLAY} strokeWidth="5" strokeLinecap="round" />
    </g>
  ),
  cup: () => <path d="M-16 0L-20 -40H20L16 0Z" fill="#C9C2B4" stroke="#9A948A" strokeWidth="2" />,
  // A balance with two pans (Quran 55:9).
  scale: () => (
    <g>
      <path d="M0 0V-140M-30 0H30" stroke={WOOD_DARK} strokeWidth="7" strokeLinecap="round" />
      <path d="M-80 -130H80" stroke={GOLD} strokeWidth="5" strokeLinecap="round" />
      <path d="M-80 -130L-96 -80M-80 -130L-64 -80M80 -130L64 -80M80 -130L96 -80" stroke="#8A7A5A" strokeWidth="2" />
      <path d="M-104 -80Q-80 -62 -56 -80Z M56 -80Q80 -62 104 -80Z" fill={GOLD} />
    </g>
  ),
  // Reed pen and inkwell beside a scroll (Quran 68:1).
  pen: () => (
    <g>
      <rect x="-70" y="-14" width="100" height="14" rx="7" fill="#EAD9B0" />
      <path d="M40 0Q30 -24 44 -30H64Q78 -24 68 0Z" fill="#2A2724" />
      <path d="M48 -26L20 -90" stroke="#C9A66B" strokeWidth="4" strokeLinecap="round" />
    </g>
  ),
  // Two stone tablets with written lines (Quran 7:145).
  tablets: () => (
    <g>
      {[-38, 38].map((x) => (
        <g key={x}>
          <path d={"M" + (x - 32) + " 0V-100Q" + x + " -136 " + (x + 32) + " -100V0Z"} fill="#9C9488" />
          {[-90, -72, -54, -36, -18].map((y) => <path key={y} d={"M" + (x - 20) + " " + y + "H" + (x + 20)} stroke="#6E685E" strokeWidth="3" />)}
        </g>
      ))}
    </g>
  ),
  // A great throne (Quran 27:23).
  throne: () => (
    <g>
      <path d="M-60 0V-60H60V0" fill={WOOD} />
      <path d="M-56 -60V-190Q0 -230 56 -190V-60Z" fill="#5A2E4A" stroke={GOLD} strokeWidth="6" />
      <path d="M-76 -60H76V-80H-76Z" fill={GOLD} />
      <path d="M-76 -80V-120M76 -80V-120" stroke={GOLD} strokeWidth="10" strokeLinecap="round" />
      <circle cx="0" cy="-170" r="10" fill={GOLD} />
    </g>
  ),
  cradle: () => (
    <g>
      <path d="M-70 -20Q0 20 70 -20" stroke={WOOD_DARK} strokeWidth="8" fill="none" />
      <path d="M-60 -30H60L54 -70H-54Z" fill={WOOD} />
      <path d="M-40 -66Q0 -86 40 -66Z" fill="#EDE4D0" />
    </g>
  ),
  // Prayer chamber niche (Quran 3:37).
  mihrab: () => (
    <g>
      <path d="M-90 0V-200Q0 -300 90 -200V0Z" fill="#E8DCC4" stroke={GOLD} strokeWidth="6" />
      <path d="M-60 0V-180Q0 -250 60 -180V0Z" fill="#C4AC86" />
      <path d="M-60 -180Q0 -250 60 -180" stroke="#2E5E6E" strokeWidth="5" fill="none" />
    </g>
  ),
  // Spindle with spun thread (Quran 16:92).
  spindle: () => (
    <g>
      <path d="M0 0V-110" stroke={WOOD_DARK} strokeWidth="4" />
      <ellipse cx="0" cy="-20" rx="22" ry="7" fill={WOOD} />
      <ellipse cx="0" cy="-70" rx="14" ry="22" fill="#E6DCC4" />
      <path d="M0 -110Q40 -120 60 -90" stroke="#E6DCC4" strokeWidth="2" fill="none" />
    </g>
  ),
  // Gold and silver coins (Quran 3:75; 12:20).
  coins: () => (
    <g>
      {[[-24, -6, GOLD], [0, -10, "#C9C2B4"], [22, -4, GOLD], [-8, -20, GOLD], [12, -24, "#C9C2B4"]].map(([x, y, c], i) => (
        <ellipse key={i} cx={x as number} cy={y as number} rx="16" ry="6" fill={c as string} stroke="#8A6A2A" strokeWidth="1.5" />
      ))}
    </g>
  ),
  // A coat of mail on a stand (Quran 34:11).
  mailCoat: () => (
    <g>
      <path d="M0 0V-40M-20 0H20" stroke={WOOD_DARK} strokeWidth="6" />
      <path d="M-50 -40L-60 -150Q-30 -170 0 -160Q30 -170 60 -150L50 -40Z" fill={IRON} />
      <g stroke="#8A8F94" strokeWidth="1.5" fill="none">
        {[-140, -120, -100, -80, -60].map((y) => <path key={y} d={"M-50 " + y + "Q0 " + (y + 8) + " 50 " + y} />)}
      </g>
    </g>
  ),
  // Anvil and hammer: iron made pliable (Quran 34:10).
  anvil: () => (
    <g>
      <path d="M-24 0V-40H24V0Z" fill={WOOD_DARK} />
      <path d="M-70 -40H50Q60 -60 40 -70H-40Q-70 -66 -70 -40Z" fill="#3E3A36" />
      <path d="M10 -76L40 -110" stroke={WOOD} strokeWidth="6" strokeLinecap="round" />
      <rect x="30" y="-124" width="28" height="14" rx="3" fill="#5E6266" transform="rotate(-50 44 -117)" />
    </g>
  ),
  // Cushions lined up (Quran 88:15).
  cushions: () => (
    <g>
      {[-90, -30, 30, 90].map((x, i) => <rect key={x} x={x - 28} y="-44" width="56" height="44" rx="14" fill={["#A8443A", "#2E5E6E", "#A8443A", "#C9A44C"][i]} />)}
    </g>
  ),
  // Adorned couch (Quran 18:31).
  couch: () => (
    <g>
      <path d="M-120 0V-50H120V0" fill={WOOD} />
      <rect x="-124" y="-74" width="248" height="28" rx="10" fill="#2E5E3E" />
      <path d="M-124 -74V-110Q-100 -120 -96 -74Z M124 -74V-110Q100 -120 96 -74Z" fill="#2E5E3E" />
      <path d="M-110 -60H110" stroke={GOLD} strokeWidth="3" strokeDasharray="6 6" />
    </g>
  ),
  // A plain shirt hanging on a peg (Quran 12:93).
  shirt: () => (
    <g>
      <path d="M0 -150V-160" stroke={WOOD_DARK} strokeWidth="5" />
      <path d="M-30 -150L-70 -120L-56 -100L-36 -112V0H36V-112L56 -100L70 -120L30 -150Q0 -136 -30 -150Z" fill="#EDE4D0" />
    </g>
  ),
  // The Ka'bah, the Sacred House (Quran 5:97): black covering with a gold band and door, seen at an angle.
  kaaba: () => (
    <g>
      <path d="M-150 0V-220L-30 -250V-20Z" fill="#141210" />
      <path d="M-30 -20V-250L130 -224V0Z" fill="#1E1A16" />
      <path d="M-150 -170L-30 -196L130 -172" stroke={GOLD} strokeWidth="14" fill="none" />
      <path d="M40 -10V-110H90V-6Z" fill={GOLD} opacity="0.9" />
      <path d="M-150 -220L-30 -250L130 -224L10 -236Z" fill="#2A2622" />
    </g>
  ),
  // Pulpit with steps (Sahih Muslim 1917).
  minbar: () => (
    <g>
      <path d="M-80 0V-40H-40V-80H0V-120H40V0Z" fill={WOOD} stroke={WOOD_DARK} strokeWidth="3" />
      <path d="M40 0V-200M0 -120V-200M0 -200H40" stroke={WOOD_DARK} strokeWidth="6" />
      <path d="M-6 -200Q20 -240 46 -200Z" fill={GOLD} />
    </g>
  ),
  // A piece of wood, hollowed and sealed with money inside (Sahih al-Bukhari 2291).
  log: () => (
    <g>
      <rect x="-80" y="-30" width="160" height="30" rx="14" fill={WOOD} />
      <path d="M-62 -20H40M-50 -9H58" stroke={WOOD_DARK} strokeWidth="2" opacity="0.7" />
      <ellipse cx="80" cy="-15" rx="9" ry="15" fill="#B8865A" stroke={WOOD_DARK} strokeWidth="2" />
      <rect x="-10" y="-34" width="22" height="8" rx="3" fill={WOOD_DARK} />
    </g>
  ),
  // The same wood sawn open: the coins and the rolled letter inside (Sahih al-Bukhari 2291).
  logOpen: () => (
    <g>
      <path d="M-80 0V-18Q-80 -30 -66 -30H-6V0Z" fill={WOOD} />
      <path d="M6 0V-30H66Q80 -30 80 -18V0Z" fill={WOOD} />
      <path d="M-60 -24H-14M14 -24H60" stroke="#3E2818" strokeWidth="6" strokeLinecap="round" />
      {[[-46, -32], [-30, -36], [-16, -31], [24, -34], [40, -31]].map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y} rx="9" ry="4" fill={GOLD} stroke="#8A6A2A" strokeWidth="1.2" />
      ))}
      <rect x="48" y="-46" width="30" height="12" rx="6" fill="#EDE3CC" stroke="#B8A27A" strokeWidth="1.5" />
    </g>
  ),
  // An open book on a folding wooden stand (Quran 52:2-3: parchment spread open).
  book: () => (
    <g>
      <path d="M-46 0L30 -62M46 0L-30 -62" stroke={WOOD_DARK} strokeWidth="7" strokeLinecap="round" />
      <path d="M0 -40Q-30 -58 -66 -52L-60 -88Q-28 -94 0 -76Q28 -94 60 -88L66 -52Q30 -58 0 -40Z" fill="#EDE3CC" stroke="#8A7458" strokeWidth="2" />
      <path d="M0 -76V-40" stroke="#8A7458" strokeWidth="2" />
      <g stroke="#A8957A" strokeWidth="1.5" opacity="0.8">
        {[-80, -72, -64].map((y) => <path key={y} d={"M-52 " + (y + 4) + "Q-28 " + (y - 2) + " -8 " + (y + 8) + "M8 " + (y + 8) + "Q28 " + (y - 2) + " 52 " + (y + 4)} fill="none" />)}
      </g>
    </g>
  ),
  // The three trees raised up for the last man to enter Paradise (Muslim 187).
  shadeTree: () => <ShadeTree h={300} leaves={["#4E8A3E", "#5A9646"]} lobes={5} />,
  fairTree: () => <ShadeTree h={340} leaves={["#4F9A44", "#63AA50", "#58A04A"]} lobes={7} blossom="#F6D8E0" />,
  gateTree: () => <ShadeTree h={380} leaves={["#55A84A", "#6CB956", "#5FAF4E"]} lobes={9} blossom="#FFF2D6" fruit="#E8B84A" glow />,
  // An earthenware jar with gold in it (Sahih al-Bukhari 3472): wide clay belly, gold heaped at the mouth, a soft glint.
  goldJar: () => (
    <g>
      <ellipse cx="0" cy="-70" rx="44" ry="30" fill="#FFE6A8" opacity="0.35" />
      <path d="M-26 0Q-48 -34 -30 -62L-22 -70H22L30 -62Q48 -34 26 0Z" fill={CLAY} />
      <path d="M-34 -40Q0 -30 34 -40" stroke="#7E4426" strokeWidth="3" fill="none" />
      <ellipse cx="0" cy="-70" rx="22" ry="6" fill="#5A3420" />
      {[[-10, -72], [6, -74], [-2, -78], [12, -70], [-14, -68]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx="7" ry="3" fill={GOLD} stroke="#8A6A2A" strokeWidth="1" />)}
    </g>
  )
};
