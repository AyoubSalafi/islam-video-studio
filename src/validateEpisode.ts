import type { Episode } from "./types";
import { ANIMAL_REFERENCES } from "./library/references.ts";

const isPositiveInt = (n: number) => Number.isInteger(n) && n > 0;

/** Returns every timing/structure problem in an episode. Empty array = valid. */
export const findEpisodeErrors = (episode: Episode): string[] => {
  const errors: string[] = [];
  if (!isPositiveInt(episode.fps)) errors.push("fps must be a positive integer");
  if (!isPositiveInt(episode.width) || !isPositiveInt(episode.height)) errors.push("width and height must be positive integers");
  if (episode.scenes.length === 0) errors.push("episode has no scenes");
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(episode.id)) errors.push("id must be lowercase letters, digits and dashes");

  const sourceIds = new Set<string>();
  for (const source of episode.sources) {
    const s = "source \"" + source.id + "\"";
    if (sourceIds.has(source.id)) errors.push(s + ": duplicate id");
    sourceIds.add(source.id);
    if (!source.reference.trim() || !source.claim.trim()) errors.push(s + ": reference and claim are required");
    if (source.kind === "quran" && !/\d+:\d+/.test(source.reference)) errors.push(s + ": Quran reference needs surah:ayah");
    if ((source.kind === "quran") !== (source.reliability === "quran")) errors.push(s + ": reliability \"quran\" goes with kind \"quran\" only");
    if (source.kind === "hadith" && !source.grading?.trim()) errors.push(s + ": hadith needs a grading");
  }

  const { review } = episode;
  if (review.status === "approved") {
    if (!review.factsReviewedBy?.trim() || !review.arabicReviewedBy?.trim()) errors.push("approved episode needs factsReviewedBy and arabicReviewedBy");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(review.approvedOn ?? "")) errors.push("approved episode needs approvedOn as YYYY-MM-DD");
    if (episode.sources.length === 0) errors.push("approved episode needs at least one source");
    if (episode.sources.some((source) => source.reliability === "unverified")) errors.push("approved episode still has unverified sources");
  }

  const ids = new Set<string>();
  for (const scene of episode.scenes) {
    const at = "scene \"" + scene.id + "\"";
    if (ids.has(scene.id)) errors.push(at + ": duplicate id");
    ids.add(scene.id);
    if (!isPositiveInt(scene.durationInFrames)) errors.push(at + ": durationInFrames must be a positive integer");
    for (const id of scene.sourceIds ?? []) if (!sourceIds.has(id)) errors.push(at + ": unknown source \"" + id + "\"");
    (scene.characters ?? []).forEach((character, i) => {
      const from = character.fromCue ?? 0;
      const until = character.untilCue ?? scene.captions.length;
      const cueIndexOk = (n: number) => Number.isInteger(n) && n >= 0 && n <= scene.captions.length;
      const ch = at + " character " + i;
      if (!cueIndexOk(from) || !cueIndexOk(until) || from >= until) errors.push(ch + ": fromCue/untilCue must be caption indexes with fromCue < untilCue");
      const indexes = [...(character.speaksAtCues ?? []), ...(character.glowFromCue === undefined ? [] : [character.glowFromCue])];
      if (indexes.some((n) => !Number.isInteger(n) || n < 0 || n >= scene.captions.length)) errors.push(ch + ": speaksAtCues/glowFromCue must be caption indexes");
      if (character.role === "prophetLight" && !character.name?.trim()) errors.push(ch + ": prophetLight needs a name");
      if (character.role === "angel" && !character.tone) errors.push(ch + ": angel needs a tone");
      if (character.role !== "angel" && character.role !== "prophetLight" && !(character.role in ANIMAL_REFERENCES) && !character.pose) errors.push(ch + ": people need a pose");
      // In time order: a later caption, or the same caption with a longer delay.
      const actions = character.actions ?? [];
      const before = (a: (typeof actions)[number], b: (typeof actions)[number]) => a.atCue < b.atCue || (a.atCue === b.atCue && (a.delay ?? 0) < (b.delay ?? 0));
      if (actions.some((a, k) => !Number.isInteger(a.atCue) || a.atCue < 0 || a.atCue >= scene.captions.length || (k > 0 && !before(actions[k - 1], a)))) errors.push(ch + ": actions need increasing caption indexes");
    });
    const lands = scene.twoLands;
    if (lands && [lands.measureFromCue, lands.approachFromCue].some((n) => n !== undefined && (!Number.isInteger(n) || n < 0 || n >= scene.captions.length))) errors.push(at + ": twoLands cue indexes must be caption indexes");

    let previousEnd = 0;
    scene.captions.forEach((cue, i) => {
      const c = at + " caption " + i;
      if (!Number.isInteger(cue.startFrame) || !Number.isInteger(cue.endFrame)) errors.push(c + ": frames must be integers");
      if (cue.endFrame <= cue.startFrame) errors.push(c + ": endFrame must be after startFrame");
      if (cue.startFrame < previousEnd) errors.push(c + ": overlaps or is out of order with previous caption");
      if (cue.endFrame > scene.durationInFrames) errors.push(c + ": ends after scene end (" + scene.durationInFrames + ")");
      const words = cue.english.trim().split(/\s+/).length;
      const h = cue.highlightEnglishWordIndex;
      if (h !== undefined && (!Number.isInteger(h) || h < 0 || h >= words)) errors.push(c + ": highlightEnglishWordIndex out of range");
      previousEnd = cue.endFrame;
    });
    const firstUnvoiced = scene.captions.findIndex((cue) => cue.voiced === false);
    if (firstUnvoiced >= 0 && scene.captions.slice(firstUnvoiced).some((cue) => cue.voiced !== false)) errors.push(at + ": shown-only captions (voiced: false) must come after the spoken ones");
    if (episode.voices) for (const cue of scene.captions) if (cue.voiced !== false && cue.speaker && !episode.voices[cue.speaker]) errors.push(at + ": no voice for speaker \"" + cue.speaker + "\"");
  }
  return errors;
};

export const assertValidEpisode = (episode: Episode): void => {
  const errors = findEpisodeErrors(episode);
  if (errors.length > 0) throw new Error("Invalid episode \"" + episode.title + "\":\n- " + errors.join("\n- "));
};
