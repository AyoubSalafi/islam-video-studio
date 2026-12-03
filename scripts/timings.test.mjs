// Run: npm test
import assert from "node:assert/strict";
import { COLON_GAP_SECONDS, GAP_SECONDS, LEAD_SECONDS, TAIL_SECONDS, UNVOICED_SECONDS, applyTimings, mp3Seconds, spokenText, spokenWordIndex } from "../src/timings.ts";
import { findEpisodeErrors } from "../src/validateEpisode.ts";

// ﷺ is said aloud; spoken overrides win.
assert.equal(spokenText({ english: "the Prophet ﷺ said:" }), "the Prophet sallallahu alayhi wa sallam said:");
assert.equal(spokenText({ english: "shown", spoken: "said instead" }), "said instead");

// MP3 length from frames: 3 frames of 128 kbps / 44.1 kHz (417 bytes each) = 3 × 1152 samples, after an ID3 tag.
const frame = () => { const f = new Uint8Array(417); f.set([0xff, 0xfb, 0x90, 0x00]); return f; };
const id3 = new Uint8Array([0x49, 0x44, 0x33, 3, 0, 0, 0, 0, 0, 5, 1, 2, 3, 4, 5]);
const mp3 = new Uint8Array([...id3, ...frame(), ...frame(), ...frame()]);
assert.equal(mp3Seconds(mp3), (3 * 1152) / 44100);
assert.throws(() => mp3Seconds(new Uint8Array(100)), /Not an MP3/);

// Two scenes: lines follow with pauses (shorter after "said:"); a source closes the last scene.
const cue = (english, extra = {}) => ({ startFrame: 0, endFrame: 1, english, arabic: "", ...extra });
const scenes = [
  { id: "a", setting: "courtyard", time: "day", durationInFrames: 1, heading: "", narration: "", captions: [cue("The monk said:"), cue("No.", { speaker: "monk" })] },
  { id: "b", setting: "village", time: "day", durationInFrames: 1, heading: "", narration: "", captions: [cue("three"), cue("Source", { voiced: false })] },
];
const timings = {
  version: 4,
  scenes: [
    { sceneId: "a", cues: [{ file: "a0.mp3", seconds: 1 }, { file: "a1.mp3", seconds: 0.5 }] },
    { sceneId: "b", cues: [{ file: "b0.mp3", seconds: 2 }, null] },
  ],
};
const episode = { id: "t", title: "t", width: 720, height: 1280, fps: 30, sources: [], review: { status: "draft" }, scenes };
const timed = applyTimings(episode, timings);
const f = (s) => Math.round(s * 30);

const a = timed.scenes[0];
const noAt = LEAD_SECONDS + 1 + COLON_GAP_SECONDS;
assert.deepEqual(a.captions.map((c) => c.audio), [{ src: "a0.mp3", from: f(LEAD_SECONDS), frames: f(1) }, { src: "a1.mp3", from: f(noAt), frames: f(0.5) }]);
assert.equal(a.captions[1].startFrame, f(noAt)); // the caption (and any action on it) starts with its clip
assert.equal(a.durationInFrames, f(noAt + 0.5 + TAIL_SECONDS)); // the last clip is never cut

const b = timed.scenes[1];
const voiceEnd = f(LEAD_SECONDS + 2 + TAIL_SECONDS);
assert.deepEqual(b.captions.map((c) => [c.startFrame, c.endFrame]), [[0, voiceEnd], [voiceEnd, voiceEnd + f(UNVOICED_SECONDS)]]);
assert.equal(b.captions[1].audio, undefined);
assert.deepEqual(findEpisodeErrors(timed), []);
assert.ok(GAP_SECONDS > COLON_GAP_SECONDS);

// Stale timings are refused.
assert.throws(() => applyTimings({ ...episode, scenes: [scenes[0]] }, timings), /do not match/);
assert.throws(() => applyTimings(episode, { ...timings, version: 3 }), /do not match/);

console.log("timings: all checks passed");

// Word highlight follows the clip: first word at its start, last word near its end, none outside it.
{
  const words = ["So", "he", "killed", "him,", "completing", "one", "hundred."];
  const cue = { audio: { src: "x.mp3", from: 10, frames: 100 } };
  assert.equal(spokenWordIndex(words, cue, 10), 0);
  assert.equal(spokenWordIndex(words, cue, 109), words.length - 1);
  assert.equal(spokenWordIndex(words, cue, 9), undefined);
  assert.equal(spokenWordIndex(words, cue, 110), undefined);
  const order = Array.from({ length: 100 }, (_, f) => spokenWordIndex(words, cue, 10 + f));
  assert.ok(order.every((w, i) => i === 0 || w >= order[i - 1]), "words never go backwards");
  assert.equal(spokenWordIndex(words, { audio: { src: "x.mp3", from: 0 } }, 5), undefined); // no clip length: no highlight
}
console.log("word highlight: all checks passed");

// 60 fps: library motion runs in 30-fps base frames, so a second is still 30 base frames.
{
  const { baseFrame, realFrame, sceneInBaseFrames } = await import("../src/library/time.ts");
  assert.equal(baseFrame(60, 60), 30);
  assert.equal(baseFrame(45, 30), 45);
  assert.equal(realFrame(30, 60), 60);
  assert.equal(realFrame(10.25, 60), 21); // rounded to a whole frame for Sequence starts
  const scene = { id: "s", setting: "courtyard", time: "day", durationInFrames: 120, heading: "", narration: "", captions: [{ startFrame: 0, endFrame: 60, english: "a", arabic: "", audio: { src: "a.mp3", from: 18, frames: 40 } }] };
  const base = sceneInBaseFrames(scene, 60);
  assert.equal(base.durationInFrames, 60);
  assert.deepEqual([base.captions[0].endFrame, base.captions[0].audio.from, base.captions[0].audio.frames], [30, 9, 20]);
  assert.equal(sceneInBaseFrames(scene, 30), scene); // unchanged at 30 fps
}
console.log("60 fps base frames: all checks passed");
