/** Times of day. Any setting can be shown at any time. */
export type TimeOfDay = "day" | "dusk" | "night" | "dawn";

export type Palette = {
  skyTop: string;
  skyBottom: string;
  /** Sun or moon. */
  light: string;
  distant: string;
  floor: string;
  floorFar: string;
  structure: string;
  structureShade: string;
  /** Doors and windows: dark by day, lit at dusk and night. */
  openings: string;
  trunk: string;
  foliage: string;
  rock: string;
  rockShade: string;
  water: string;
  /** Scene heading drawn on the sky. */
  heading: string;
  dark: boolean;
};

const DAY: Palette = {
  skyTop: "#D9C39D", skyBottom: "#F0D8AD", light: "#F6DE9C", distant: "#B89A70",
  floor: "#D6B887", floorFar: "#C5A276", structure: "#947958", structureShade: "#725C47", openings: "#5C4B3A",
  trunk: "#554735", foliage: "#58664A", rock: "#9C8466", rockShade: "#6E5B45", water: "#7FA3A8",
  heading: "#3E3428", dark: false
};

export const PALETTES: Record<TimeOfDay, Palette> = {
  day: DAY,
  dusk: {
    skyTop: "#5E4566", skyBottom: "#E59A6B", light: "#F4B26A", distant: "#8A6070",
    floor: "#B88A6A", floorFar: "#9E7465", structure: "#6E5058", structureShade: "#4F3A45", openings: "#F2B866",
    trunk: "#3E2E30", foliage: "#4A4A3E", rock: "#7A5E5E", rockShade: "#523E44", water: "#9A7FA0",
    heading: "#FBE7CF", dark: true
  },
  // Dark navy and gold from the house style.
  night: {
    skyTop: "#141A2B", skyBottom: "#2C3350", light: "#E9C979", distant: "#262C44",
    floor: "#4D4862", floorFar: "#353850", structure: "#454660", structureShade: "#363750", openings: "#E9BE69",
    trunk: "#1E1F2A", foliage: "#2B3540", rock: "#3E3D55", rockShade: "#2A293D", water: "#2E3B5A",
    heading: "#E9C979", dark: true
  },
  dawn: { ...DAY, skyTop: "#E2A985", skyBottom: "#F7DDB4", light: "#FFE1A0", distant: "#C29A7C", heading: "#4A3524" }
};
