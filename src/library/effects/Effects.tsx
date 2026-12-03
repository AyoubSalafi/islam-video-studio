import React from "react";
import { AbsoluteFill, random } from "remotion";

/**
 * Scene-wide atmosphere. Deterministic (seeded random), so every render is identical.
 * Behind the people: lightRays (soft beams from above), clouds (drifting clouds), shootingStars.
 * In front of the people: dust, fireflies, rain, storm (rain, darkness and lightning), sandstorm,
 * fog, smoke, embers, leaves, nur (motes of soft light), flood (rising water), vignette.
 * quake shakes the camera (StoryScene uses quakeOffset).
 * Subjects the Quran mentions carry their reference in references.ts (EFFECT_REFERENCES).
 * To add an effect: add the name to EFFECTS, then draw it in BackEffects or FrontEffects.
 */
export const EFFECTS = [
  "dust", "fireflies", "lightRays", "vignette",
  "rain", "storm", "sandstorm", "fog", "clouds", "shootingStars", "embers", "leaves", "nur", "smoke", "flood", "quake"
] as const;
export type EffectName = (typeof EFFECTS)[number];

type Props = { effects?: EffectName[]; frame: number };

export { quakeOffset } from "./quake";

const r = random;

/** Effects that sit behind the people. */
export const BackEffects: React.FC<Props> = ({ effects, frame }) => {
  if (!effects?.some((e) => e === "lightRays" || e === "clouds" || e === "shootingStars")) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg viewBox="0 0 720 1280" width="100%" height="100%">
        <defs>
          <linearGradient id="ray" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFF1CC" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#FFF1CC" stopOpacity="0" />
          </linearGradient>
        </defs>
        {effects.includes("lightRays") ? (
          <g style={{ mixBlendMode: "screen" }}>
            {[0, 1, 2, 3].map((i) => (
              <path
                key={i}
                d={"M" + (380 + i * 90) + " -40L" + (460 + i * 90) + " -40L" + (180 + i * 120) + " 900L" + (60 + i * 120) + " 900Z"}
                fill="url(#ray)"
                opacity={0.55 + 0.25 * Math.sin(frame / 40 + i * 1.7)}
              />
            ))}
          </g>
        ) : null}
        {effects.includes("clouds")
          ? [0, 1, 2, 3].map((i) => {
              const x = ((r("cl-x" + i) * 900 + frame * (0.3 + i * 0.12)) % 1000) - 200;
              const y = 120 + i * 90 + r("cl-y" + i) * 40;
              const s = 0.8 + r("cl-s" + i) * 0.6;
              return (
                <g key={"c" + i} transform={"translate(" + x + " " + y + ") scale(" + s + ")"} fill="#F7F1E6" opacity="0.75">
                  <ellipse cx="0" cy="0" rx="90" ry="26" />
                  <ellipse cx="-40" cy="-16" rx="44" ry="28" />
                  <ellipse cx="30" cy="-24" rx="52" ry="34" />
                </g>
              );
            })
          : null}
        {effects.includes("shootingStars")
          ? [0, 1, 2].map((i) => {
              const period = 70 + i * 23;
              const t = ((frame + i * 37) % period) / 16; // visible for the first 16 frames of each period
              if (t > 1) return null;
              const x0 = 120 + r("ss-x" + i + Math.floor((frame + i * 37) / period)) * 480;
              const y0 = 80 + r("ss-y" + i) * 220;
              return <path key={"s" + i} d={"M" + (x0 + 160 * t) + " " + (y0 + 60 * t) + "l-70 -26"} stroke="#FFF4D0" strokeWidth="2.5" strokeLinecap="round" opacity={1 - t} />;
            })
          : null}
      </svg>
    </AbsoluteFill>
  );
};

/** Effects that sit in front of the people. */
export const FrontEffects: React.FC<Props> = ({ effects, frame }) => {
  if (!effects?.length) return null;
  const has = (e: EffectName) => effects.includes(e);
  const raining = has("rain") || has("storm");
  // A lightning flash every ~2.5 s during a storm: bright for 3 frames, then a quick fade.
  const flashT = frame % 75;
  const flash = has("storm") && flashT < 8 ? (flashT < 3 ? 0.55 : 0.55 * (1 - (flashT - 3) / 5)) : 0;
  const boltX = 120 + r("bolt" + Math.floor(frame / 75)) * 480;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg viewBox="0 0 720 1280" width="100%" height="100%">
        {has("storm") ? <rect width="720" height="1280" fill="#10131C" opacity="0.4" /> : has("rain") ? <rect width="720" height="1280" fill="#3E4A5A" opacity="0.18" /> : null}
        {flash > 0 ? (
          <>
            <rect width="720" height="1280" fill="#EAF2FF" opacity={flash} />
            <path d={"M" + boltX + " 0L" + (boltX - 30) + " 160L" + (boltX + 10) + " 170L" + (boltX - 40) + " 380"} stroke="#FFFFFF" strokeWidth="4" fill="none" opacity={flash * 1.6} />
          </>
        ) : null}
        {raining
          ? Array.from({ length: has("storm") ? 90 : 60 }, (_, i) => {
              const speed = 28 + r("rn-s" + i) * 14;
              const x = (r("rn-x" + i) * 900 - frame * 4) % 900;
              const y = ((r("rn-y" + i) * 1400 + frame * speed) % 1400) - 100;
              return <path key={"r" + i} d={"M" + (x < 0 ? x + 900 : x) + " " + y + "l-8 34"} stroke="#7E92A8" strokeWidth="2" opacity="0.7" />;
            })
          : null}
        {has("sandstorm") ? (
          <>
            <rect width="720" height="1280" fill="#C9A066" opacity="0.32" />
            {Array.from({ length: 70 }, (_, i) => {
              const x = ((r("sd-x" + i) * 1000 + frame * (14 + r("sd-s" + i) * 12)) % 1000) - 150;
              const y = 200 + r("sd-y" + i) * 900 + Math.sin(frame / 9 + i) * 8;
              return <path key={"sd" + i} d={"M" + x + " " + y + "h" + (30 + r("sd-l" + i) * 60)} stroke="#E6C890" strokeWidth={1 + r("sd-w" + i) * 2} opacity="0.5" strokeLinecap="round" />;
            })}
          </>
        ) : null}
        {has("fog")
          ? [0, 1, 2].map((i) => {
              const x = ((frame * (0.4 + i * 0.2) + i * 300) % 1200) - 400;
              return <ellipse key={"fg" + i} cx={x + 360} cy={620 + i * 90} rx="520" ry="70" fill="#E8E6E2" opacity="0.28" />;
            })
          : null}
        {has("smoke")
          ? Array.from({ length: 14 }, (_, i) => {
              const life = ((frame + r("sm-o" + i) * 200) % 200) / 200;
              const x = 300 + r("sm-x" + i) * 120 + Math.sin(life * 6 + i) * 30;
              return <circle key={"sm" + i} cx={x} cy={760 - life * 640} r={20 + life * 70} fill="#5E5A56" opacity={0.35 * (1 - life)} />;
            })
          : null}
        {has("embers")
          ? Array.from({ length: 30 }, (_, i) => {
              const life = ((frame + r("em-o" + i) * 120) % 120) / 120;
              const x = 200 + r("em-x" + i) * 320 + Math.sin(life * 9 + i) * 26;
              return <circle key={"em" + i} cx={x} cy={800 - life * 520} r={1.5 + r("em-r" + i) * 2} fill="#F6A04A" opacity={1 - life} />;
            })
          : null}
        {has("leaves")
          ? Array.from({ length: 16 }, (_, i) => {
              const y = ((r("lf-y" + i) * 1300 + frame * (1.6 + r("lf-s" + i))) % 1300) - 60;
              const x = r("lf-x" + i) * 720 + Math.sin(frame / 20 + i) * 40;
              return <ellipse key={"lf" + i} cx={x} cy={y} rx="9" ry="4" fill={i % 3 ? "#7A8A3A" : "#B4843A"} transform={"rotate(" + (frame * 3 + i * 40) + " " + x + " " + y + ")"} opacity="0.85" />;
            })
          : null}
        {has("nur") ? (
          <>
            <defs>
              <radialGradient id="nur-glow" cx="50%" cy="35%" r="60%">
                <stop offset="0%" stopColor="#FFF6DC" stopOpacity={0.35 + 0.08 * Math.sin(frame / 20)} />
                <stop offset="100%" stopColor="#FFF6DC" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="720" height="1280" fill="url(#nur-glow)" />
            {Array.from({ length: 24 }, (_, i) => {
              const x = r("nr-x" + i) * 720 + Math.sin(frame / 30 + i) * 20;
              const y = ((r("nr-y" + i) * 1000 - frame * (0.6 + r("nr-s" + i))) % 1000 + 1000) % 1000;
              return <circle key={"nr" + i} cx={x} cy={y} r={1.5 + r("nr-r" + i) * 2.5} fill="#FFF8E6" opacity={0.3 + 0.5 * Math.abs(Math.sin(frame / 15 + i))} />;
            })}
          </>
        ) : null}
        {has("flood") ? (
          // Water rises over the first 4 seconds, then swells.
          (() => {
            const level = 1280 - Math.min(1, frame / 120) * 480 + Math.sin(frame / 12) * 6;
            const wave = Array.from({ length: 9 }, (_, k) => (k ? "L" : "M") + k * 90 + " " + (level + Math.sin(frame / 8 + k) * 10)).join("") + "V1280H0Z";
            return <path d={wave} fill="#3E5E7A" opacity="0.8" />;
          })()
        ) : null}
        {has("dust")
          ? Array.from({ length: 26 }, (_, i) => {
              const speed = 0.4 + r("dust-s" + i) * 0.9;
              const x = ((r("dust-x" + i) * 820 + frame * speed) % 820) - 50;
              const y = 300 + r("dust-y" + i) * 560 + Math.sin(frame / 25 + i) * 12;
              return <circle key={"d" + i} cx={x} cy={y} r={1.2 + r("dust-r" + i) * 2.2} fill="#F3E2B8" opacity={0.25 + 0.35 * r("dust-o" + i)} />;
            })
          : null}
        {has("fireflies")
          ? Array.from({ length: 14 }, (_, i) => {
              const x = 40 + r("ff-x" + i) * 640 + Math.sin(frame / (30 + i * 3) + i) * 30;
              const y = 420 + r("ff-y" + i) * 360 + Math.cos(frame / (26 + i * 2) + i) * 24;
              const glow = 0.3 + 0.7 * Math.max(0, Math.sin(frame / 12 + i * 2.1));
              return (
                <g key={"f" + i} opacity={glow}>
                  <circle cx={x} cy={y} r="9" fill="#F6D98A" opacity="0.25" />
                  <circle cx={x} cy={y} r="2.5" fill="#FFF4D0" />
                </g>
              );
            })
          : null}
        {has("vignette") ? (
          <>
            <defs>
              <radialGradient id="vignette" cx="50%" cy="45%" r="75%">
                <stop offset="55%" stopColor="#0A0C14" stopOpacity="0" />
                <stop offset="100%" stopColor="#0A0C14" stopOpacity="0.7" />
              </radialGradient>
            </defs>
            <rect width="720" height="1280" fill="url(#vignette)" />
          </>
        ) : null}
      </svg>
    </AbsoluteFill>
  );
};
