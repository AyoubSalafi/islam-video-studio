import type { CaptionCue, Episode } from "./types";

/**
 * Voice timing. Every voiced caption is its own clip from ElevenLabs text-to-speech (eleven_v4),
 * generated in order with request stitching (previous_request_ids), so one voice keeps a steady,
 * continuous delivery across the whole episode. Clip lengths are measured from the MP3 frames,
 * so scenes never cut a line short, and captions and actions start exactly when their clip starts.
 * Captions with voiced: false (sources) are shown, not spoken, after the scene's spoken lines.
 * Pure module (type-only imports) so it is unit-tested directly by Node.
 */

export type LineClip = { file: string; seconds: number };

/** Written by npm run voice:generate; read at render to time scenes and captions. */
export type EpisodeTimings = {
  version: 4;
  /** Per scene, one entry per caption in order; null = shown but not spoken. */
  scenes: { sceneId: string; cues: (LineClip | null)[] }[];
};

/** Breath before a scene's first line. */
export const LEAD_SECONDS = 0.3;
/** Pause between lines. */
export const GAP_SECONDS = 0.35;
/** Shorter pause after a lead-in like "The monk said:" so the quote follows naturally. */
export const COLON_GAP_SECONDS = 0.15;
/** Quiet room after a scene's last line. */
export const TAIL_SECONDS = 0.7;
/** On-screen time for each caption that is shown but not spoken. */
export const UNVOICED_SECONDS = 3.5;

export const isVoiced = (cue: CaptionCue) => cue.voiced !== false;

/** The words the voice says for a caption: its spoken override or its English, with ﷺ said aloud. */
export const spokenText = (cue: CaptionCue) =>
  (cue.spoken ?? cue.english).replace(/\s*ﷺ\s*/g, " sallallahu alayhi wa sallam ").replace(/\s+([,.:;?!])/g, "$1").replace(/\s{2,}/g, " ").trim();

const MP3_BITRATES = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320];
const MP3_RATES = [44100, 48000, 32000];

/** Exact duration of an MPEG-1 Layer III file, by walking its frames (skips an ID3v2 tag). */
export const mp3Seconds = (bytes: Uint8Array): number => {
  let i = 0;
  if (bytes[0] === 0x49 && bytes[1] === 0x44 && bytes[2] === 0x33) {
    i = 10 + ((bytes[6] & 0x7f) << 21) + ((bytes[7] & 0x7f) << 14) + ((bytes[8] & 0x7f) << 7) + (bytes[9] & 0x7f);
  }
  let samples = 0;
  let rate = 0;
  while (i + 4 <= bytes.length) {
    const b1 = bytes[i + 1], b2 = bytes[i + 2];
    const isMpeg1Layer3 = bytes[i] === 0xff && (b1 & 0xfe) === 0xfa;
    const bitrate = MP3_BITRATES[b2 >> 4] ?? 0;
    const sampleRate = MP3_RATES[(b2 >> 2) & 3] ?? 0;
    if (!isMpeg1Layer3 || !bitrate || !sampleRate) {
      i++; // resync
      continue;
    }
    const length = Math.floor((144000 * bitrate) / sampleRate) + ((b2 >> 1) & 1);
    samples += 1152;
    rate = sampleRate;
    i += length;
  }
  if (!rate) throw new Error("Not an MP3 (no MPEG-1 Layer III frames found).");
  return samples / rate;
};

/**
 * Lays the clips out: each scene starts with a breath, lines follow with short pauses, and the
 * scene ends after its last line (plus any shown-only captions). Sets each caption's audio.
 */
export const applyTimings = (episode: Episode, timings: EpisodeTimings): Episode => {
  const outdated =
    timings.version !== 4 ||
    timings.scenes.length !== episode.scenes.length ||
    episode.scenes.some((scene, i) => {
      const t = timings.scenes[i];
      return t.sceneId !== scene.id || t.cues.length !== scene.captions.length || scene.captions.some((cue, c) => isVoiced(cue) !== (t.cues[c] !== null));
    });
  if (outdated) throw new Error("Voice timings for \"" + episode.id + "\" do not match its scenes/captions. Regenerate the voice-over (npm run voice:generate).");

  const toFrame = (seconds: number) => Math.round(seconds * episode.fps);
  return {
    ...episode,
    scenes: episode.scenes.map((scene, i) => {
      const clips = timings.scenes[i].cues;
      let cursor = LEAD_SECONDS;
      let lastEnd = LEAD_SECONDS;
      const audioStarts = scene.captions.map((cue, c) => {
        const clip = clips[c];
        if (!clip) return null;
        const at = cursor;
        lastEnd = at + clip.seconds;
        cursor += clip.seconds + (cue.english.trim().endsWith(":") ? COLON_GAP_SECONDS : GAP_SECONDS);
        return at;
      });
      const voiceEnd = toFrame(lastEnd + TAIL_SECONDS);
      let shownCursor = voiceEnd;
      const starts = scene.captions.map((cue, c) => {
        const at = audioStarts[c];
        if (at !== null) return c === 0 ? 0 : toFrame(at);
        const start = shownCursor;
        shownCursor += toFrame(UNVOICED_SECONDS);
        return start;
      });
      const duration = Math.max(shownCursor, 1);
      return {
        ...scene,
        durationInFrames: duration,
        captions: scene.captions.map((cue, c) => {
          const clip = clips[c];
          const at = audioStarts[c];
          return {
            ...cue,
            startFrame: starts[c],
            endFrame: c + 1 < starts.length ? starts[c + 1] : duration,
            audio: clip && at !== null ? { src: clip.file, from: toFrame(at), frames: toFrame(clip.seconds) } : undefined
          };
        })
      };
    })
  };
};

/**
 * The English word being spoken, estimated from the line's clip: each word takes a share of the clip by
 * its length, plus a pause after punctuation (ﷺ is said as four words). Undefined outside the clip.
 */
export const spokenWordIndex = (words: string[], cue: Pick<CaptionCue, "audio">, frame: number) => {
  if (!cue.audio?.frames) return undefined;
  const t = (frame - cue.audio.from) / cue.audio.frames;
  if (t < 0 || t >= 1) return undefined;
  const weights = words.map((w) => w.length + 2 + (/[,.;:?!]$/.test(w) ? 4 : 0) + (w.includes("ﷺ") ? 26 : 0));
  const target = t * weights.reduce((a, b) => a + b, 0);
  let sum = 0;
  return Math.max(0, weights.findIndex((w) => (sum += w) > target));
};
