import React from "react";
import type { SettingProps } from "./settings";

/**
 * Indoor settings. The back wall fills the frame down to the horizon (700), hiding the sky;
 * windows and arches show the time-of-day sky colours, and lamps glow at dusk and night.
 * Each has a back (wall) and a floor (drawn over the plain floor).
 */

const WindowSky: React.FC<SettingProps & { d: string }> = ({ p, d }) => (
  <g>
    <path d={d} fill={p.skyBottom} />
    <path d={d} fill={p.skyTop} opacity="0.45" />
  </g>
);

const Lantern: React.FC<SettingProps & { x: number; y: number }> = ({ p, frame, x, y }) => {
  const swing = Math.sin(frame / 30 + x) * 2;
  return (
    <g transform={"rotate(" + swing + " " + x + " 0)"}>
      <path d={"M" + x + " 0V" + (y - 24)} stroke="#6E5A3A" strokeWidth="2" />
      {p.dark ? <circle cx={x} cy={y} r="46" fill="#F6D98A" opacity="0.25" /> : null}
      <path d={"M" + (x - 12) + " " + (y - 24) + "H" + (x + 12) + "L" + (x + 16) + " " + y + "L" + x + " " + (y + 18) + "L" + (x - 16) + " " + y + "Z"} fill="#B08A3A" />
      <circle cx={x} cy={y - 2} r="7" fill={p.dark ? "#FFE6A0" : "#E9D6A0"} />
    </g>
  );
};

// ---- Palace ----

export const PalaceBack: React.FC<SettingProps> = (props) => {
  const { p } = props;
  const arches = [60, 260, 460];
  return (
    <g>
      <rect width="720" height="700" fill="#E8DCC4" />
      <rect y="0" width="720" height="70" fill="#D9C7A4" />
      <path d="M0 70H720" stroke="#C9A44C" strokeWidth="6" />
      {arches.map((x) => (
        <g key={x}>
          <WindowSky {...props} d={"M" + (x + 30) + " 700V360Q" + (x + 100) + " 230 " + (x + 170) + " 360V700Z"} />
          <path d={"M" + (x + 30) + " 700V360Q" + (x + 100) + " 230 " + (x + 170) + " 360V700"} fill="none" stroke="#C9A44C" strokeWidth="8" />
        </g>
      ))}
      {/* Columns between the arches */}
      {[0, 230, 430, 640].map((x) => (
        <g key={x}>
          <rect x={x + 20} y="250" width="40" height="450" fill="#F3EBDA" />
          <rect x={x + 12} y="240" width="56" height="18" fill="#C9A44C" />
          <rect x={x + 12} y="684" width="56" height="16" fill="#C9A44C" />
        </g>
      ))}
      {/* Geometric frieze */}
      <g fill="#C9A44C" opacity="0.8">
        {Array.from({ length: 18 }, (_, i) => <path key={i} d={"M" + (20 + i * 40) + " 110l14 14l-14 14l-14 -14z"} />)}
      </g>
      <Lantern {...props} x={160} y={200} />
      <Lantern {...props} x={360} y={170} />
      <Lantern {...props} x={560} y={200} />
      {p.dark ? <rect width="720" height="700" fill="#141A2B" opacity="0.35" /> : null}
    </g>
  );
};

export const PalaceFloor: React.FC<SettingProps> = ({ p }) => (
  <g>
    <rect y="700" width="720" height="580" fill="#E6DED0" />
    {/* Marble tiles in perspective */}
    <g stroke="#C9BFAE" strokeWidth="2">
      {[720, 760, 820, 900, 1000].map((y) => <path key={y} d={"M0 " + y + "H720"} />)}
      {Array.from({ length: 13 }, (_, i) => <path key={i} d={"M" + (360 + (i - 6) * 60) + " 700L" + (360 + (i - 6) * 240) + " 1280"} />)}
    </g>
    {/* Long carpet runner */}
    <path d="M300 700H420L560 1280H160Z" fill="#8E2E2E" />
    <path d="M314 700H406L534 1280H186Z" fill="none" stroke="#D9B45E" strokeWidth="4" />
    {p.dark ? <rect y="700" width="720" height="580" fill="#141A2B" opacity="0.35" /> : null}
  </g>
);

// ---- High-class home ----

export const RichHomeBack: React.FC<SettingProps> = (props) => {
  const { p } = props;
  return (
    <g>
      <rect width="720" height="700" fill="#E9DCC0" />
      {/* Zellige tile band */}
      <rect y="560" width="720" height="140" fill="#2E5E6E" />
      <g fill="#E9DCC0" opacity="0.85">
        {Array.from({ length: 24 }, (_, i) => <path key={i} d={"M" + (15 + i * 30) + " 600l10 10l-10 10l-10 -10z M" + (15 + i * 30) + " 650l10 10l-10 10l-10 -10z"} />)}
      </g>
      <path d="M0 560H720" stroke="#C9A44C" strokeWidth="5" />
      {/* Arched window with lattice (mashrabiya) */}
      <WindowSky {...props} d="M440 520V300Q520 200 600 300V520Z" />
      <g stroke="#6E4A2E" strokeWidth="5" fill="none">
        <path d="M440 520V300Q520 200 600 300V520Z" strokeWidth="10" />
        {[470, 500, 530, 560].map((x) => <path key={x} d={"M" + x + " 250V520"} />)}
        {[300, 340, 380, 420, 460, 500].map((y) => <path key={y} d={"M440 " + y + "H600"} />)}
      </g>
      {/* Wall niche with a vase */}
      <path d="M120 470V330Q170 280 220 330V470Z" fill="#D2C2A2" />
      <path d="M160 470Q150 430 164 412V398H176V412Q190 430 180 470Z" fill="#2E5E6E" />
      <Lantern {...props} x={330} y={190} />
      {/* Floor cushions (majlis) along the wall */}
      <g>
        <rect x="0" y="640" width="720" height="60" rx="10" fill="#7A2E3A" />
        {[60, 200, 340, 480, 620].map((x) => <rect key={x} x={x} y="600" width="90" height="56" rx="16" fill="#A8443A" />)}
      </g>
      {p.dark ? <rect width="720" height="700" fill="#141A2B" opacity="0.35" /> : null}
    </g>
  );
};

export const RichHomeFloor: React.FC<SettingProps> = ({ p }) => (
  <g>
    <rect y="700" width="720" height="580" fill="#C9A878" />
    {/* Patterned rug */}
    <path d="M110 720H610L700 1000H20Z" fill="#7A2E3A" />
    <path d="M140 735H580L660 985H60Z" fill="none" stroke="#D9B45E" strokeWidth="5" />
    <path d="M360 760L420 860L360 960L300 860Z" fill="#2E5E6E" stroke="#D9B45E" strokeWidth="3" />
    {p.dark ? <rect y="700" width="720" height="580" fill="#141A2B" opacity="0.35" /> : null}
  </g>
);

// ---- Middle-class home ----

export const HomeBack: React.FC<SettingProps> = (props) => {
  const { p } = props;
  return (
    <g>
      <rect width="720" height="700" fill="#D8C3A0" />
      <rect y="640" width="720" height="60" fill="#B89E78" />
      {/* Window with wooden shutters */}
      <WindowSky {...props} d="M470 260H610V420H470Z" />
      <g fill="#7A5A3A">
        <path d="M470 260H610V268H470Z M470 412H610V420H470Z M536 260H544V420H536Z" />
        <path d="M440 262H468V418H440Z M612 262H640V418H612Z" />
      </g>
      {/* Shelf niche with clay pots */}
      <rect x="110" y="330" width="170" height="110" fill="#C4AC86" />
      <path d="M110 440H280" stroke="#7A5A3A" strokeWidth="6" />
      <path d="M140 438Q128 404 146 392V384H160V392Q176 404 166 438Z" fill="#A86A40" />
      <path d="M200 438Q192 412 206 404H226Q238 414 230 438Z" fill="#8A5A3A" />
      <path d="M246 438V410H266V438Z" fill="#6E5A48" />
      {/* Oil lamp on a wall bracket */}
      <path d="M360 380H400" stroke="#7A5A3A" strokeWidth="5" />
      {p.dark ? <circle cx="380" cy="366" r="44" fill="#F6D98A" opacity="0.28" /> : null}
      <path d="M366 378Q380 368 394 378Z" fill="#8A5A3A" />
      <path d="M380 370Q376 360 380 352Q384 360 380 370Z" fill="#F2B866" />
      {p.dark ? <rect width="720" height="700" fill="#141A2B" opacity="0.4" /> : null}
    </g>
  );
};

export const HomeFloor: React.FC<SettingProps> = ({ p }) => (
  <g>
    <rect y="700" width="720" height="580" fill="#BFA27A" />
    <path d="M150 730H570L630 930H90Z" fill="#6E4A3A" />
    <path d="M172 742H548L600 918H120Z" fill="none" stroke="#C9A66B" strokeWidth="3" />
    {p.dark ? <rect y="700" width="720" height="580" fill="#141A2B" opacity="0.4" /> : null}
  </g>
);

// ---- Low-class home ----

export const HumbleHomeBack: React.FC<SettingProps> = (props) => {
  const { p } = props;
  return (
    <g>
      <rect width="720" height="700" fill="#A88A64" />
      {/* Mud bricks */}
      <g stroke="#8E7050" strokeWidth="2" fill="none">
        {Array.from({ length: 17 }, (_, row) => (
          <g key={row}>
            <path d={"M0 " + (140 + row * 34) + "H720"} />
            {Array.from({ length: 9 }, (_, i) => <path key={i} d={"M" + ((i * 90 + (row % 2) * 45) % 720) + " " + (140 + row * 34) + "v34"} />)}
          </g>
        ))}
      </g>
      <path d="M520 200L540 260L528 300" stroke="#6E5236" strokeWidth="2" fill="none" />
      {/* Palm-trunk roof beams */}
      <rect width="720" height="120" fill="#6E5236" />
      {[40, 200, 360, 520, 680].map((x) => <rect key={x} x={x - 14} y="110" width="28" height="30" rx="6" fill="#5A4028" />)}
      {/* Small window opening */}
      <WindowSky {...props} d="M440 300H520V360H440Z" />
      {/* Oil lamp in a niche */}
      <path d="M150 460V400Q180 370 210 400V460Z" fill="#7E6446" />
      {p.dark ? <circle cx="180" cy="430" r="50" fill="#F6D98A" opacity="0.3" /> : null}
      <path d="M166 456Q180 446 194 456Z" fill="#8A5A3A" />
      <path d="M180 448Q176 438 180 430Q184 438 180 448Z" fill="#F2B866" />
      {/* Water jar */}
      <path d="M580 700Q556 650 574 610V594H606V610Q624 650 600 700Z" fill="#9C6A40" />
      {p.dark ? <rect width="720" height="700" fill="#141A2B" opacity="0.45" /> : null}
    </g>
  );
};

export const HumbleHomeFloor: React.FC<SettingProps> = ({ p }) => (
  <g>
    <rect y="700" width="720" height="580" fill="#9C8262" />
    {/* Reed mat on the dirt floor */}
    <path d="M190 720H530L580 880H140Z" fill="#C9A66B" />
    {Array.from({ length: 8 }, (_, i) => <path key={i} d={"M" + (180 - i * 6) + " " + (730 + i * 19) + "H" + (540 + i * 6)} stroke="#9C7A42" strokeWidth="2" />)}
    {p.dark ? <rect y="700" width="720" height="580" fill="#141A2B" opacity="0.45" /> : null}
  </g>
);
