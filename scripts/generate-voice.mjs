// Usage: npm run voice:generate -- <episode-id>
// Voices every voiced caption as its own clip with ElevenLabs text-to-speech (model eleven_v4),
// in story order, using request stitching (previous_request_ids + next_text) so each voice keeps
// one steady, continuous delivery across the episode. Captions with voiced: false are not sent.
// Writes public/audio/<id>/<scene>-<n>.mp3 and public/audio/<id>.timings.json (git-ignored),
// keeping the previous recording in public/audio/<id>.previous.
import { mkdir, writeFile } from "node:fs/promises";
import { copyFileSync, existsSync, renameSync, rmSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { isVoiced, mp3Seconds, spokenText } from "../src/timings.ts";

const MODEL = "eleven_v4";

// A missing .env.local falls through to the clear "Missing ..." message below.
try {
  process.loadEnvFile(".env.local");
} catch (error) {
  if (error?.code !== "ENOENT") throw error;
}

const [episodeId] = process.argv.slice(2);
if (!episodeId) {
  console.error("Usage: npm run voice:generate -- <episode-id>");
  process.exit(1);
}

const apiKey = process.env.ELEVENLABS_API_KEY;
if (!apiKey) {
  console.error("Missing ELEVENLABS_API_KEY in .env.local");
  process.exit(1);
}

let episode;
try {
  const module = await import(pathToFileURL(resolve("src/episodes", episodeId + ".ts")).href);
  episode = Object.values(module).find((value) => value?.id === episodeId);
} catch (error) {
  console.error("Could not load src/episodes/" + episodeId + ".ts");
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
}
if (!episode) {
  console.error("src/episodes/" + episodeId + ".ts exports no episode with id \"" + episodeId + "\"");
  process.exit(1);
}
// Placeholder text must never be voiced as narration (and would waste paid credits).
if (episode.review.status === "placeholder") {
  console.error("Episode \"" + episodeId + "\" is a placeholder. Write real, approved narration first.");
  process.exit(1);
}

const voices = { narrator: process.env.ELEVENLABS_VOICE_ID, ...(episode.voices ?? {}) };
const lines = episode.scenes.flatMap((scene) =>
  scene.captions.flatMap((cue, index) => (isVoiced(cue) ? [{ sceneId: scene.id, index, text: spokenText(cue), voiceId: voices[cue.speaker ?? "narrator"], who: cue.speaker ?? "narrator" }] : []))
);
const missing = [...new Set(lines.filter((l) => !l.voiceId).map((l) => l.who))];
if (missing.length) {
  console.error("No voice ID for speaker(s): " + missing.join(", ") + ". Add them to the episode's voices (or ELEVENLABS_VOICE_ID for the narrator).");
  process.exit(1);
}

// Keep the previous recording (one level) so a new take can be compared or rolled back.
const dir = "public/audio/" + episodeId;
const timingsFile = "public/audio/" + episodeId + ".timings.json";
if (existsSync(dir)) {
  rmSync(dir + ".previous", { recursive: true, force: true });
  renameSync(dir, dir + ".previous");
  if (existsSync(timingsFile)) copyFileSync(timingsFile, "public/audio/" + episodeId + ".previous.timings.json");
  console.log("Previous recording kept in " + dir + ".previous");
}
await mkdir(dir, { recursive: true });

console.log("Voicing " + lines.length + " lines, " + lines.reduce((n, l) => n + l.text.length, 0) + " characters with " + MODEL + "…");
const recentIds = {}; // per voice: the latest request IDs, closest last (stitching takes at most 3)
const clips = new Map();
for (const [n, line] of lines.entries()) {
  const previous = (recentIds[line.voiceId] ?? []).slice(-3);
  const next = lines.slice(n + 1).find((l) => l.voiceId === line.voiceId);
  const response = await fetch("https://api.elevenlabs.io/v1/text-to-speech/" + encodeURIComponent(line.voiceId) + "?output_format=mp3_44100_128", {
    method: "POST",
    headers: { "xi-api-key": apiKey, "Content-Type": "application/json" },
    body: JSON.stringify({ text: line.text, model_id: MODEL, previous_request_ids: previous.length ? previous : undefined, next_text: next?.text })
  });
  if (!response.ok) {
    console.error("ElevenLabs request failed at line " + (n + 1) + " (" + response.status + "): " + (await response.text()));
    process.exit(1);
  }
  const requestId = response.headers.get("request-id");
  if (requestId) recentIds[line.voiceId] = [...(recentIds[line.voiceId] ?? []), requestId];
  const bytes = new Uint8Array(await response.arrayBuffer());
  const file = "audio/" + episodeId + "/" + line.sceneId + "-" + String(line.index).padStart(2, "0") + ".mp3";
  await writeFile("public/" + file, bytes);
  clips.set(line.sceneId + "/" + line.index, { file, seconds: mp3Seconds(bytes) });
  process.stdout.write(".");
}
console.log("");
if (!Object.values(recentIds).some((ids) => ids.length)) console.log("Note: no request-id headers came back, so lines were not stitched.");

const timings = {
  version: 4,
  scenes: episode.scenes.map((scene) => ({ sceneId: scene.id, cues: scene.captions.map((_, index) => clips.get(scene.id + "/" + index) ?? null) }))
};
await writeFile(timingsFile, JSON.stringify(timings, null, 2));
for (const s of timings.scenes) console.log(s.sceneId.padEnd(12) + s.cues.filter(Boolean).reduce((t, c) => t + c.seconds, 0).toFixed(1) + " s of speech");
console.log("Timings saved: " + timingsFile);
console.log("Set in the episode (if not already): timingsSrc: \"audio/" + episodeId + ".timings.json\"");
