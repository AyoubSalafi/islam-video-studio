/**
 * Areas of a 720 × 1280 frame that TikTok / Reels / Shorts cover with their own UI.
 * shortcut: one conservative set for all platforms, from commonly cited guides (not measured); tighten per platform if needed.
 */
export const SAFE_AREA = {
  top: 150, // tabs / search bar
  bottom: 300, // username, description, music ticker
  left: 60,
  right: 110 // like / comment / share buttons
} as const;
