import React from "react";
import { AbsoluteFill, useRemotionEnvironment } from "remotion";
import { SAFE_AREA } from "../safeArea";

/** Dashed outline of the platform-safe area. Shown in Remotion Studio only, never in renders. */
export const SafeAreaGuide: React.FC = () => {
  const { isStudio, isRendering } = useRemotionEnvironment();
  if (!isStudio || isRendering) return null;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", top: SAFE_AREA.top, bottom: SAFE_AREA.bottom, left: SAFE_AREA.left, right: SAFE_AREA.right, border: "2px dashed rgba(255, 0, 80, 0.7)" }} />
    </AbsoluteFill>
  );
};
