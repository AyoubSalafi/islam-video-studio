import React from "react";
import { AbsoluteFill } from "remotion";

/**
 * Always-on finishing for a cinematic, warm feel:
 * - WarmGrade: a gentle warm colour grade and soft vignette over the world (not the captions).
 * - FilmGrain: fine moving grain over the whole frame, like film.
 */
export const WarmGrade: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <AbsoluteFill style={{ background: "linear-gradient(to bottom, rgba(255, 196, 120, 0.10), rgba(150, 80, 30, 0.12))", mixBlendMode: "soft-light" }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 42%, rgba(0,0,0,0) 55%, rgba(12, 10, 8, 0.38) 100%)" }} />
  </AbsoluteFill>
);

export const FilmGrain: React.FC<{ frame: number; opacity?: number }> = ({ frame, opacity = 0.07 }) => (
  <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "overlay", opacity }}>
    <svg width="100%" height="100%" viewBox="0 0 720 1280" preserveAspectRatio="none">
      <filter id="film-grain">
        {/* New grain pattern every 2 frames. */}
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={Math.floor(frame / 2) % 97} stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="720" height="1280" filter="url(#film-grain)" />
    </svg>
  </AbsoluteFill>
);
