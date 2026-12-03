// Run: npm test (Node 22.18+/23.6+ strips TypeScript types natively).
import assert from "node:assert/strict";
import { findEpisodeErrors } from "../src/validateEpisode.ts";
import { demoEpisode } from "../src/episodes/demo.ts";

assert.deepEqual(findEpisodeErrors(demoEpisode), [], "demo episode should be valid");

const cue = (startFrame, endFrame, extra = {}) => ({ startFrame, endFrame, english: "one two", arabic: "", ...extra });
const episode = (captions, durationInFrames = 100, extra = {}) => ({
  id: "test-episode", title: "t", width: 720, height: 1280, fps: 30,
  scenes: [{ id: "s", setting: "courtyard", time: "day", durationInFrames, heading: "", narration: "", captions }],
  sources: [], review: { status: "draft" },
  ...extra,
});
const errorsFor = (captions, duration) => findEpisodeErrors(episode(captions, duration)).join("\n");
const errorsWith = (extra) => findEpisodeErrors(episode([], 100, extra)).join("\n");

// Caption timing
assert.equal(errorsFor([cue(0, 50), cue(50, 100)]), "");
assert.match(errorsFor([cue(10, 10)]), /endFrame must be after startFrame/);
assert.match(errorsFor([cue(0, 60), cue(50, 100)]), /overlaps/);
assert.match(errorsFor([cue(0, 120)]), /ends after scene end/);
assert.match(errorsFor([cue(0, 10.5)]), /must be integers/);
assert.match(errorsFor([cue(0, 10, { highlightEnglishWordIndex: 2 })]), /highlightEnglishWordIndex/);
assert.match(errorsFor([], 0), /durationInFrames/);
assert.match(errorsWith({ scenes: [] }), /no scenes/);
assert.match(errorsWith({ id: "Bad Id" }), /id must be/);

// Sources
const quran = { id: "q1", kind: "quran", reference: "Al-Fatiha 1:1", reliability: "quran", claim: "c" };
const hadith = { id: "h1", kind: "hadith", reference: "Sahih al-Bukhari 1", reliability: "authentic", grading: "Sahih", claim: "c" };
assert.equal(errorsWith({ sources: [quran, hadith] }), "");
assert.match(errorsWith({ sources: [{ ...quran, reference: "Al-Fatiha" }] }), /surah:ayah/);
assert.match(errorsWith({ sources: [{ ...quran, reliability: "authentic" }] }), /reliability "quran"/);
assert.match(errorsWith({ sources: [{ ...hadith, reliability: "quran" }] }), /reliability "quran"/);
assert.match(errorsWith({ sources: [{ ...hadith, grading: undefined }] }), /hadith needs a grading/);
assert.match(errorsWith({ sources: [quran, quran] }), /duplicate id/);
assert.match(errorsWith({ sources: [{ ...quran, claim: " " }] }), /claim are required/);
const sceneWithSource = (sourceIds) => [{ id: "s", setting: "village", time: "day", durationInFrames: 10, heading: "", narration: "", sourceIds, captions: [] }];
assert.equal(errorsWith({ sources: [quran], scenes: sceneWithSource(["q1"]) }), "");
assert.match(errorsWith({ sources: [quran], scenes: sceneWithSource(["missing"]) }), /unknown source "missing"/);

// Review gate
const approved = { status: "approved", factsReviewedBy: "A", arabicReviewedBy: "B", approvedOn: "2026-11-27" };
assert.equal(errorsWith({ sources: [quran], review: approved }), "");
assert.match(errorsWith({ sources: [quran], review: { ...approved, arabicReviewedBy: "" } }), /arabicReviewedBy/);
assert.match(errorsWith({ sources: [quran], review: { ...approved, approvedOn: "27/11/2026" } }), /YYYY-MM-DD/);
assert.match(errorsWith({ review: approved }), /at least one source/);
assert.match(errorsWith({ sources: [{ ...hadith, reliability: "unverified" }], review: approved }), /unverified/);

console.log("validate-episode: all checks passed");

// Characters
const withChars = (characters, twoLands) => errorsWith({ scenes: [{ id: "s", setting: "courtyard", time: "night", durationInFrames: 10, heading: "", narration: "", characters, twoLands, captions: [cue(0, 5), cue(5, 10)] }] });
assert.equal(withChars([{ role: "man", pose: "stand", x: 1, speaksAtCues: [1], glowFromCue: 0 }, { role: "angel", tone: "mercy", x: 1 }, { role: "prophetLight", name: "n", x: 1 }], { measureFromCue: 0, approachFromCue: 1 }), "");
assert.match(withChars([{ role: "man", pose: "stand", x: 1, fromCue: 1, untilCue: 1 }]), /fromCue < untilCue/);
assert.match(withChars([{ role: "man", pose: "stand", x: 1, speaksAtCues: [2] }]), /speaksAtCues/);
assert.match(withChars([{ role: "prophetLight", x: 1 }]), /needs a name/);
assert.match(withChars([{ role: "angel", x: 1 }]), /needs a tone/);
assert.match(withChars([{ role: "woman", x: 1 }]), /need a pose/);
assert.match(withChars([], { approachFromCue: 5 }), /twoLands/);
console.log("validate-episode characters: all checks passed");
assert.equal(withChars([{ role: "man", pose: "stand", x: 1, actions: [{ atCue: 0, pose: "bow" }, { atCue: 1, pose: "dying" }] }]), "");
assert.match(withChars([{ role: "man", pose: "stand", x: 1, actions: [{ atCue: 1, pose: "bow" }, { atCue: 1, pose: "sit" }] }]), /increasing caption indexes/);
assert.match(withChars([{ role: "man", pose: "stand", x: 1, actions: [{ atCue: 2, pose: "bow" }] }]), /increasing caption indexes/);
// The same line twice is fine when a delay puts the second change later (a stumble mid-line).
assert.equal(withChars([{ role: "man", pose: "walk", x: 1, actions: [{ atCue: 0, delay: 20, pose: "kneel" }, { atCue: 0, delay: 50, pose: "walk" }] }]), "");
assert.match(withChars([{ role: "man", pose: "walk", x: 1, actions: [{ atCue: 0, delay: 50, pose: "kneel" }, { atCue: 0, delay: 20, pose: "walk" }] }]), /increasing caption indexes/);
console.log("validate-episode actions: all checks passed");

