import React from "react";
import { AbsoluteFill, Series, useCurrentFrame, useVideoConfig } from "remotion";
import type { Episode } from "./types";
import { StoryScene } from "./components/StoryScene";
import { SafeAreaGuide } from "./components/SafeAreaGuide";
import { DraftWatermark } from "./components/DraftWatermark";
import { FilmGrain } from "./library/effects/Cinematic";
import { baseFrame } from "./library/time";

export type IslamicStoryVideoProps = {
  episode: Episode;
  /** Show the "NOT REVIEWED" watermark (off: previews look like the real post, by user choice). */
  showDraftWatermark?: boolean;
  /** Final render: refused unless the episode review is approved. */
  final?: boolean;
};

export const IslamicStoryVideo: React.FC<IslamicStoryVideoProps> = ({ episode, showDraftWatermark }) => {
  const { fps } = useVideoConfig();
  const frame = useCurrentFrame();
  return (
  // Dark navy backdrop: scenes dip to it at their edges.
  <AbsoluteFill style={{ backgroundColor: "#141A2B" }}>
    <Series>
      {/* Cold open: no title card, the first scene is fully shown on frame 0. */}
      {episode.scenes.map((scene, i) => (
        <Series.Sequence key={scene.id} durationInFrames={scene.durationInFrames}>
          <StoryScene scene={scene} coldOpen={i === 0} />
        </Series.Sequence>
      ))}
    </Series>
    <FilmGrain frame={baseFrame(frame, fps)} />
    {showDraftWatermark ? <DraftWatermark status={episode.review.status} /> : null}
    <SafeAreaGuide />
  </AbsoluteFill>
  );
};
