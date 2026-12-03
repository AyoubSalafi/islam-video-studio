import React from "react";
import type { SettingProps } from "./settings";

/**
 * The two gardens of Surah al-Kahf (18:32-33): grapevines on trellises, bordered by date palms,
 * crops between them and a river running through. "vineyard-ruin" is the same place after
 * 18:42, collapsed on its trellises with its fruit gone. How it was ruined is not shown,
 * because the Quran does not say. Back scenery stands on y = 700.
 */
const GRAPES = "#5E3A5E";
const DATES = "#8E4A2A";
const GOLD_CROP = "#C9A85A";

type Ruin = { ruined?: boolean };

const DatePalm: React.FC<SettingProps & Ruin & { x: number; h: number; lean: number }> = ({ p, frame, x, h, lean, ruined }) => {
  const tx = x + lean;
  const ty = 700 - h;
  const sway = ruined ? 0 : Math.sin(frame / 40 + x) * 3;
  // Ruined fronds hang down; living ones spread out.
  const angles = ruined ? [50, 70, 90, 110, 130] : [-165, -125, -85, -45, -5, 25, 200];
  return (
    <g>
      <path d={"M" + x + " 700Q" + (x + lean * 0.2) + " " + (700 - h / 2) + " " + tx + " " + ty} stroke={p.trunk} strokeWidth={Math.max(5, h * 0.045)} strokeLinecap="round" fill="none" />
      <g fill={ruined ? p.rockShade : p.foliage} transform={"rotate(" + sway + " " + tx + " " + ty + ")"}>
        {angles.map((a) => (
          <ellipse key={a} cx={tx + h * 0.2} cy={ty} rx={h * 0.22} ry={h * 0.045} transform={"rotate(" + a + " " + tx + " " + ty + ")"} />
        ))}
      </g>
      {ruined ? null : [-1, 1].map((s) => <ellipse key={s} cx={tx + s * h * 0.035} cy={ty + h * 0.06} rx={h * 0.025} ry={h * 0.04} fill={DATES} />)}
    </g>
  );
};

/** A run of grapevine trellis from x0 to x1: posts, a beam, leafy vines and hanging clusters. */
const Trellis: React.FC<SettingProps & Ruin & { x0: number; x1: number; top: number }> = ({ p, frame, x0, x1, top, ruined }) => {
  const posts = Array.from({ length: Math.round((x1 - x0) / 75) + 1 }, (_, i) => x0 + ((x1 - x0) * i) / Math.round((x1 - x0) / 75));
  if (ruined) {
    // Collapsed on its trellises: posts tilted, the beam fallen in pieces, bare vines.
    return (
      <g>
        {posts.map((x, i) => (
          <path key={x} d={"M" + x + " 700L" + (x + (i % 2 ? 34 : -28)) + " " + (top + 70)} stroke={p.trunk} strokeWidth="7" strokeLinecap="round" />
        ))}
        {posts.slice(1).map((x, i) => (
          <path key={"b" + x} d={"M" + (posts[i] + 8) + " " + (i % 2 ? 660 : 684) + "L" + (x - 6) + " " + (i % 2 ? 690 : 650)} stroke={p.trunk} strokeWidth="6" strokeLinecap="round" />
        ))}
        <g stroke={p.rockShade} strokeWidth="2.5" fill="none" opacity="0.9">
          {posts.slice(1).map((x, i) => (
            <path key={"v" + x} d={"M" + posts[i] + " 696Q" + (posts[i] + 20) + " 660 " + (x - 30) + " 680T" + (x - 4) + " 664"} />
          ))}
        </g>
      </g>
    );
  }
  return (
    <g>
      {posts.map((x) => <path key={x} d={"M" + x + " 700V" + top} stroke={p.trunk} strokeWidth="7" strokeLinecap="round" />)}
      <path d={"M" + (x0 - 10) + " " + top + "H" + (x1 + 10)} stroke={p.trunk} strokeWidth="6" strokeLinecap="round" />
      {/* Vines climbing the posts */}
      <g stroke={p.foliage} strokeWidth="3" fill="none">
        {posts.map((x) => <path key={"c" + x} d={"M" + x + " 700Q" + (x + 10) + " " + (top + 90) + " " + (x - 6) + " " + (top + 40) + "T" + x + " " + top} />)}
      </g>
      {/* Leafy canopy along the beam */}
      <g fill={p.foliage}>
        <rect x={x0 - 18} y={top - 16} width={x1 - x0 + 36} height="24" rx="12" />
        {Array.from({ length: Math.round((x1 - x0) / 34) + 1 }, (_, i) => {
          const x = x0 + i * 34;
          const lift = Math.sin(frame / 50 + i) * 1.5;
          return <ellipse key={i} cx={x} cy={top - 6 + (i % 2) * 8 + lift} rx="26" ry="15" />;
        })}
      </g>
      {/* Grape clusters hanging between the posts */}
      {posts.slice(1).map((x, i) => {
        const cx = (posts[i] + x) / 2 + (i % 2 ? 8 : -6);
        const swing = Math.sin(frame / 35 + i) * 1.2;
        return (
          <g key={"g" + x} fill={GRAPES} transform={"rotate(" + swing + " " + cx + " " + (top + 6) + ")"}>
            {[[0, 14], [-6, 22], [6, 22], [-3, 30], [4, 30], [0, 37]].map(([dx, dy], k) => <circle key={k} cx={cx + dx} cy={top + dy} r="5" />)}
          </g>
        );
      })}
    </g>
  );
};

/** Crops between the two gardens: standing grain, or flattened after the ruin. */
const Crops: React.FC<SettingProps & Ruin & { x0: number; x1: number }> = ({ p, frame, x0, x1, ruined }) => (
  <g stroke={ruined ? p.rockShade : GOLD_CROP} strokeWidth="2.5" strokeLinecap="round" fill="none">
    {Array.from({ length: Math.round((x1 - x0) / 9) }, (_, i) => {
      const x = x0 + i * 9;
      if (ruined) return <path key={i} d={"M" + x + " 700L" + (x + 18) + " " + (690 + (i % 3) * 2)} />;
      const h = 46 + (i % 3) * 8;
      const bend = Math.sin(frame / 30 + i * 0.7) * 3;
      return (
        <g key={i}>
          <path d={"M" + x + " 700Q" + x + " " + (700 - h / 2) + " " + (x + bend) + " " + (700 - h)} />
          <ellipse cx={x + bend} cy={700 - h - 5} rx="2.5" ry="7" fill={GOLD_CROP} stroke="none" />
        </g>
      );
    })}
  </g>
);

const TwoGardens: React.FC<SettingProps & Ruin> = (props) => (
  <g>
    {/* A distant row of palms all around: "We bordered them with date palms" (18:32). */}
    {[80, 200, 330, 450, 560, 660].map((x, i) => (
      <DatePalm key={x} {...props} x={x} h={205 + (i % 3) * 20} lean={i % 2 ? 10 : -10} />
    ))}
    <Trellis {...props} x0={30} x1={300} top={560} />
    <Trellis {...props} x0={420} x1={690} top={560} />
    <Crops {...props} x0={318} x1={404} />
    {/* Tall palms at the edges, in front. */}
    <DatePalm {...props} x={14} h={330} lean={26} />
    <DatePalm {...props} x={706} h={300} lean={-24} />
  </g>
);

export const Vineyard: React.FC<SettingProps> = (props) => <TwoGardens {...props} />;
export const VineyardRuin: React.FC<SettingProps> = (props) => <TwoGardens {...props} ruined />;

/** "We caused a river to gush forth between them" (18:33): a river across the floor, behind the near figures. */
const RiverFloor: React.FC<SettingProps & Ruin> = ({ p, frame, ruined }) => (
  <g>
    <rect y="700" width="720" height="580" fill={ruined ? p.rockShade : p.foliage} opacity={ruined ? 0.25 : 0.4} />
    <path d="M0 716Q180 706 360 720T720 714V738Q540 748 360 734T0 742Z" fill={p.water} />
    {[0, 1, 2].map((i) => (
      <path key={i} d={"M" + (((frame * 1.6 + i * 250) % 780) - 40) + " " + (724 + i * 5) + "h26"} stroke="white" strokeOpacity="0.4" strokeWidth="2" />
    ))}
    {ruined ? (
      // Fallen pieces of trellis on the ground.
      <g stroke={p.trunk} strokeWidth="6" strokeLinecap="round">
        <path d="M70 758L150 748" />
        <path d="M580 762L660 750" />
      </g>
    ) : null}
  </g>
);

export const VineyardFloor: React.FC<SettingProps> = (props) => <RiverFloor {...props} />;
export const VineyardRuinFloor: React.FC<SettingProps> = (props) => <RiverFloor {...props} ruined />;
