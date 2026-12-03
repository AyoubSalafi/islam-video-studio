import React from "react";
import { Composition, staticFile, type CalculateMetadataFunction } from "remotion";
import { IslamicStoryVideo, type IslamicStoryVideoProps } from "./IslamicStoryVideo";
import { episodes } from "./episodes";
import { assertValidEpisode } from "./validateEpisode";
import { applyTimings, type EpisodeTimings } from "./timings";
import { LibraryPreview, libraryPreviewFrames } from "./library/LibraryPreview";

// Length and size come from the episode passed in, so any episode/props work, not just the demo.
const calculateMetadata: CalculateMetadataFunction<IslamicStoryVideoProps> = async ({ props }) => {
  let { episode } = props;
  // Frames from the real audio replace the hand-set ones.
  if (episode.timingsSrc) {
    const response = await fetch(staticFile(episode.timingsSrc));
    if (!response.ok) throw new Error("Could not load " + episode.timingsSrc + " (" + response.status + "). Run npm run voice:generate.");
    episode = applyTimings(episode, (await response.json()) as EpisodeTimings);
  }
  assertValidEpisode(episode);
  // The human review gate: a final (publishable) render needs an approved review.
  if (props.final && episode.review.status !== "approved") throw new Error("Final render refused: \"" + episode.id + "\" is not approved (review.status = " + episode.review.status + "). See docs/new-episode.md.");
  return {
    props: { ...props, episode },
    durationInFrames: episode.scenes.reduce((total, scene) => total + scene.durationInFrames, 0),
    fps: episode.fps,
    width: episode.width,
    height: episode.height
  };
};

export const RemotionRoot: React.FC = () => (
  <>
    {episodes.map((episode) => (
      <Composition
        key={episode.id}
        id={episode.id}
        component={IslamicStoryVideo}
        defaultProps={{ episode }}
        calculateMetadata={calculateMetadata}
      />
    ))}
    {/* Catalogue of reusable settings, times of day, people and poses. */}
    <Composition id="library-preview" component={LibraryPreview} durationInFrames={libraryPreviewFrames} fps={30} width={720} height={1280} />
  </>
);
