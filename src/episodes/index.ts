import type { Episode } from "../types";
import { demoEpisode } from "./demo";

/** Every episode listed here becomes a Remotion composition with id = episode.id. */
export const episodes: Episode[] = [demoEpisode];
