import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { baseFrame } from "../library/time";
import type { CaptionCue } from "../types";
import { SAFE_AREA } from "../safeArea";
import { spokenWordIndex } from "../timings";
import { ARABIC_FONT_FAMILY, LATIN_FONT_FAMILY } from "../fonts";

const GOLD = "#E9C979";
const CREAM = "#F7EEDC";
const SHADOW = "0 2px 8px rgba(10, 12, 20, 0.75)";

/** Thin gold rule with an eight-pointed star in the middle. */
const StarDivider: React.FC = () => (
  <svg width="260" height="22" viewBox="0 0 260 22" style={{ display: "block", margin: "2px auto 6px" }}>
    <g stroke={GOLD} strokeWidth="1.5" opacity="0.8">
      <path d="M10 11H108" />
      <path d="M152 11H250" />
    </g>
    <g fill={GOLD} transform="translate(130 11)">
      <rect x="-7" y="-7" width="14" height="14" />
      <rect x="-7" y="-7" width="14" height="14" transform="rotate(45)" />
    </g>
  </svg>
);

type Props = { cue?: CaptionCue; /** Shown at once, without the fade and pop (a cold open's first line on frame 0). */ instant?: boolean };

/** No box: text sits on the scene's bottom gradient (see StoryScene). */
export const BilingualCaptions: React.FC<Props> = ({ cue, instant }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (!cue) return null;
  // Fade each cue in from its own start, not the scene start.
  // Fade and pop timed in 30-fps base frames, so they last as long at 60 fps.
  const since = instant ? 10 : baseFrame(frame - cue.startFrame, fps);
  const opacity = interpolate(since, [0, 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pop = interpolate(since, [0, 8], [0.96, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const words = cue.english.trim().split(/\s+/);
  // Karaoke-style: the spoken word is gold, words still to come are dimmed.
  const spoken = spokenWordIndex(words, cue, frame);
  const current = spoken ?? cue.highlightEnglishWordIndex;
  const speaking = spoken !== undefined;

  // Same inset both sides keeps the text centred while clearing the right-side platform buttons.
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: SAFE_AREA.bottom, paddingInline: SAFE_AREA.right, opacity, transform: "scale(" + pop + ")", transformOrigin: "50% 85%" }}>
      <div style={{ width: "100%", textAlign: "center", textShadow: SHADOW }}>
        {/* Narrated (non-quoted) lines carry no Arabic: only source text is shown in Arabic. */}
        {cue.arabic ? (
          <>
            <div dir="rtl" lang="ar" style={{ fontFamily: '"' + ARABIC_FONT_FAMILY + '", serif', fontSize: 34, lineHeight: 1.5, color: GOLD, unicodeBidi: "plaintext" }}>
              {cue.arabic}
            </div>
            <StarDivider />
          </>
        ) : null}
        <div dir="ltr" lang="en" style={{ fontFamily: '"' + LATIN_FONT_FAMILY + '", serif', fontSize: 31, lineHeight: 1.25, color: CREAM }}>
          {words.map((word, index) => (
            <span key={index + "-" + word} style={{ display: "inline-block", marginInline: 5, color: index === current ? GOLD : CREAM, opacity: speaking && index > (spoken ?? 0) ? 0.55 : 1 }}>
              {word}
            </span>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};
