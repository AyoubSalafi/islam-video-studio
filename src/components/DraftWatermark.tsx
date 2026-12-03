import React from "react";
import { AbsoluteFill } from "remotion";
import type { ReviewStatus } from "../types";

/** Burned into every frame, renders included, until the episode review is approved. */
export const DraftWatermark: React.FC<{ status: ReviewStatus }> = ({ status }) => {
  if (status === "approved") return null;

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", pointerEvents: "none" }}>
      <div style={{ transform: "rotate(-30deg)", textAlign: "center", color: "rgba(150, 20, 20, 0.35)", fontFamily: "Arial, sans-serif", fontWeight: 700, letterSpacing: 4 }}>
        <div style={{ fontSize: 64 }}>{status.toUpperCase()}</div>
        <div style={{ fontSize: 30 }}>NOT REVIEWED · DO NOT PUBLISH</div>
      </div>
    </AbsoluteFill>
  );
};
