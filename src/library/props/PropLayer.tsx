import React from "react";
import { AbsoluteFill } from "remotion";
import type { StoryScene } from "../../types";
import { STAGE } from "../stage";
import { FOODS, PrayerMat } from "./Props";
import { OBJECTS } from "./Objects";
import { riseAt } from "./rise";

const FADE_FRAMES = 8;

/** Floor objects of a scene (prayer mats, food, objects), shown by caption index like characters. */
export const PropLayer: React.FC<{ scene: StoryScene; frame: number }> = ({ scene, frame }) => {
  const cueStart = (index: number) => scene.captions[index]?.startFrame ?? scene.durationInFrames;
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 720 1280" width="100%" height="100%" style={{ overflow: "visible" }} aria-label="Objects on the floor">
        {(scene.props ?? []).map((item, i) => {
          const start = item.fromCue === undefined ? 0 : cueStart(item.fromCue);
          const end = item.untilCue === undefined ? scene.durationInFrames : cueStart(item.untilCue);
          if (frame < start || frame >= end) return null;
          // Present from the scene start: no fade-in (the scene's own dip covers it; a cold open shows it on frame 0).
          const opacity = Math.min(1, start === 0 ? 1 : (frame - start + 1) / FADE_FRAMES, (end - frame) / FADE_FRAMES);
          const scale = item.scale ?? (item.prop === "mat" ? 1.3 : 1);
          const y = item.y ?? (item.prop === "mat" ? STAGE.groundY - 6 : STAGE.groundY - 10);
          const Food = item.prop === "mat" ? null : item.prop in FOODS ? FOODS[item.prop as keyof typeof FOODS] : OBJECTS[item.prop as keyof typeof OBJECTS];
          return (
            <g key={i} transform={"translate(" + item.x + " " + y + ") scale(" + scale + " " + scale * (item.rise ? riseAt(frame, start) : 1) + ")"} opacity={item.rise ? Math.min(1, (end - frame) / FADE_FRAMES) : opacity}>
              {Food ? (
                <>
                  <ellipse cx="0" cy="2" rx="34" ry="5" fill="black" opacity="0.2" />
                  <Food />
                </>
              ) : (
                <PrayerMat style={item.matStyle ?? "classic"} color={item.matColor ?? "red"} direction={item.direction ?? 0} />
              )}
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
