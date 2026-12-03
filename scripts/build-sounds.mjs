// Usage: npm run sounds:build
// Builds public/sounds/*.ogg from CC0 recordings on Freesound (the HQ previews, 128 kbps MP3).
// Downloads any missing preview into sound-cache/ (git-ignored), then trims, levels and encodes:
//   one-shots: start at the sound, short fade-out, peak at -3 dBFS
//   steps: single footsteps cut from a walking recording (onsets found from the energy envelope)
//   beds: background loops with a crossfaded seam, levelled to the same loudness
// Every source is CC0 (licence checked on each sound's page on 2026-11-29); credits in public/sounds/LICENSES.md.
// The built files are committed, so this only needs to run when the list below changes.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const RATE = 48000;
const CACHE = "sound-cache/freesound";
const OUT = "public/sounds";

/** id, creator, title, preview URL, and how to cut it. Times in seconds. */
export const SOUNDS = [
  { name: "sword-draw", id: 107589, user: "Qat", title: "unsheath_sword", url: "https://cdn.freesound.org/previews/107/107589_1855536-hq.mp3", kind: "oneshot", length: 1.0 },
  { name: "sword-swing", id: 268227, user: "XxChr0nosxX", title: "Swing", url: "https://cdn.freesound.org/previews/268/268227_5078136-hq.mp3", kind: "oneshot", length: 1.1 },
  { name: "body-fall", id: 504626, user: "leonelmail", title: "BODY FALL - V HVY - DIRT", url: "https://cdn.freesound.org/previews/504/504626_4437257-hq.mp3", kind: "oneshot", length: 1.5 },
  { name: "rooster", id: 435508, user: "BenjaminNelan", title: "Rooster Crow 1", url: "https://cdn.freesound.org/previews/435/435508_1196020-hq.mp3", kind: "oneshot", length: 2.1 },
  { name: "thunder", id: 446753, user: "BlueDelta", title: "Heavy Thunder Strike - no Rain - QUADRO", url: "https://cdn.freesound.org/previews/446/446753_1790434-hq.mp3", kind: "oneshot", from: 1.0, length: 8, fadeOut: 2 },
  { name: "step-earth", id: 264469, user: "aglinder", title: "Footsteps Dirt 01", url: "https://cdn.freesound.org/previews/264/264469_1042839-hq.mp3", kind: "steps" },
  { name: "step-sand", id: 384082, user: "savataivanov", title: "Foot_Step_grit_Sand", url: "https://cdn.freesound.org/previews/384/384082_6892116-hq.mp3", kind: "steps" },
  { name: "step-indoor", id: 234855, user: "mlsulli", title: "Footsteps_Carpet", url: "https://cdn.freesound.org/previews/234/234855_3883507-hq.mp3", kind: "steps" },
  { name: "bed-crickets", id: 333221, user: "hdfreema", title: "Night Crickets Back Porch", url: "https://cdn.freesound.org/previews/333/333221_2098408-hq.mp3", kind: "bed", from: 20, length: 60 },
  { name: "bed-birds", id: 364663, user: "jmiddlesworth", title: "Bird call in spring", url: "https://cdn.freesound.org/previews/364/364663_3124312-hq.mp3", kind: "bed", from: 30, length: 60 },
  { name: "bed-wind", id: 104320, user: "Proxima4", title: "Desert Simple", url: "https://cdn.freesound.org/previews/104/104320_382855-hq.mp3", kind: "bed", from: 2, length: 44 },
  { name: "bed-sandstorm", id: 438877, user: "craigsmith", title: "G56-22-Sandstorm", url: "https://cdn.freesound.org/previews/438/438877_2524442-hq.mp3", kind: "bed", from: 5, length: 60 },
  { name: "bed-rain", id: 200273, user: "jmbphilmes", title: "Rain light 2 (rural)", url: "https://cdn.freesound.org/previews/200/200273_2322692-hq.mp3", kind: "bed", from: 10, length: 60 },
  { name: "bed-rain-heavy", id: 507902, user: "inuetc", title: "Heavy Rain Sound", url: "https://cdn.freesound.org/previews/507/507902_9004329-hq.mp3", kind: "bed", from: 2, length: 50 },
  { name: "bed-fire", id: 364992, user: "forfie", title: "Bonfire", url: "https://cdn.freesound.org/previews/364/364992_4351264-hq.mp3", kind: "bed", from: 1, length: 32 },
  { name: "bed-waves", id: 531015, user: "Noted451", title: "Ocean Waves", url: "https://cdn.freesound.org/previews/531/531015_9818404-hq.mp3", kind: "bed", from: 5, length: 60 },
  { name: "bed-stream", id: 433589, user: "jackthemurray", title: "Stream River Water Up Close", url: "https://cdn.freesound.org/previews/433/433589_5618682-hq.mp3", kind: "bed", from: 5, length: 60 },
  { name: "bed-rumble", id: 217657, user: "Reitanna", title: "earth rumble", url: "https://cdn.freesound.org/previews/217/217657_950925-hq.mp3", kind: "bed", from: 2, length: 37 },
  // Scene sounds (scene.sounds) and the shore bed, added 2026-12-01 (licence CC0 checked on each page that day).
  { name: "coins", id: 243517, user: "rightpurdy", title: "change on table.mp3", url: "https://cdn.freesound.org/previews/243/243517_2426942-hq.mp3", kind: "oneshot", length: 1.6, fadeOut: 0.3 },
  { name: "splash", id: 470164, user: "Atrius1", title: "33_Splash.wav", url: "https://cdn.freesound.org/previews/470/470164_9982371-hq.mp3", kind: "oneshot", length: 1.6, fadeOut: 0.3 },
  { name: "wood-thud", id: 584891, user: "KrystianPawlowski", title: "big log on dirt throwing.wav", url: "https://cdn.freesound.org/previews/584/584891_13194852-hq.mp3", kind: "oneshot", length: 1.0, fadeOut: 0.2 },
  { name: "parchment", id: 753282, user: "Vrymaa", title: "Parchment - Unroll", url: "https://cdn.freesound.org/previews/753/753282_13973196-hq.mp3", kind: "oneshot", length: 1.4, fadeOut: 0.3 },
  { name: "bed-gulls", id: 517678, user: "TeTeNoise", title: "Seagulls by the sea", url: "https://cdn.freesound.org/previews/517/517678_8140496-hq.mp3", kind: "bed", from: 10, length: 60 }
];

const ffmpeg = (args) => execFileSync(process.execPath, ["node_modules/@remotion/cli/remotion-cli.js", "ffmpeg", "-hide_banner", "-loglevel", "error", "-y", ...args], { stdio: ["ignore", "pipe", "inherit"] });

const readWav = (file) => {
  const b = readFileSync(file);
  for (let p = 12; p < b.length; ) {
    const id = b.toString("ascii", p, p + 4);
    const size = b.readUInt32LE(p + 4);
    if (id === "data") {
      const s = new Float32Array(Math.floor(size / 2));
      for (let i = 0; i < s.length; i++) s[i] = b.readInt16LE(p + 8 + i * 2) / 32768;
      return s;
    }
    p += 8 + size + (size % 2);
  }
  throw new Error("No audio data in " + file);
};

const writeWav = (file, s) => {
  const b = Buffer.alloc(44 + s.length * 2);
  b.write("RIFF", 0); b.writeUInt32LE(36 + s.length * 2, 4); b.write("WAVEfmt ", 8);
  b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(RATE, 24); b.writeUInt32LE(RATE * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34);
  b.write("data", 36); b.writeUInt32LE(s.length * 2, 40);
  for (let i = 0; i < s.length; i++) b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, s[i])) * 32767), 44 + i * 2);
  writeFileSync(file, b);
};

const db = (x) => 20 * Math.log10(x + 1e-12);
const peak = (s) => s.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
const scale = (s, g) => s.map((v) => v * g);

/** 10 ms energy envelope in dB. */
const HOP = RATE / 100;
const envelope = (s) => Array.from({ length: Math.floor(s.length / HOP) }, (_, i) => {
  let sum = 0;
  for (let k = i * HOP; k < (i + 1) * HOP; k++) sum += s[k] * s[k];
  return 10 * Math.log10(sum / HOP + 1e-12);
});

const fade = (s, inSec, outSec) => {
  const fi = Math.round(inSec * RATE);
  const fo = Math.round(outSec * RATE);
  for (let i = 0; i < fi && i < s.length; i++) s[i] *= i / fi;
  for (let i = 0; i < fo && i < s.length; i++) s[s.length - 1 - i] *= i / fo;
  return s;
};

/** Where the sound starts: first 10 ms block within 30 dB of the loudest. */
const soundStart = (s) => {
  const env = envelope(s);
  const top = Math.max(...env);
  return Math.max(0, env.findIndex((e) => e > top - 30) * HOP - Math.round(0.01 * RATE));
};

const oneshot = (s, item) => {
  const from = item.from !== undefined ? Math.round(item.from * RATE) : soundStart(s);
  const cut = fade(s.slice(from, from + Math.round(item.length * RATE)), 0.003, item.fadeOut ?? 0.06);
  return scale(cut, Math.pow(10, -3 / 20) / peak(cut));
};

/** Four single footsteps: strong onsets at least 0.3 s apart, closest to the median strength. */
const steps = (s) => {
  const env = envelope(s);
  const top = Math.max(...env);
  const onsets = [];
  for (let i = 5; i < env.length - 30; i++) {
    const before = Math.min(...env.slice(i - 5, i));
    if (env[i] > top - 24 && env[i] - before > 12 && (!onsets.length || i - onsets[onsets.length - 1] > 30)) onsets.push(i);
  }
  if (onsets.length < 4) throw new Error("Found only " + onsets.length + " footsteps");
  const strength = (i) => Math.max(...env.slice(i, i + 8));
  const median = [...onsets].map(strength).sort((a, b) => a - b)[Math.floor(onsets.length / 2)];
  const picked = [...onsets].sort((a, b) => Math.abs(strength(a) - median) - Math.abs(strength(b) - median)).slice(0, 4).sort((a, b) => a - b);
  return picked.map((i) => {
    const from = Math.max(0, i * HOP - Math.round(0.01 * RATE));
    const cut = fade(s.slice(from, from + Math.round(0.38 * RATE)), 0.003, 0.12);
    return scale(cut, Math.pow(10, -6 / 20) / peak(cut));
  });
};

/** A loop with a 2 s crossfaded seam, levelled to -30 dBFS RMS (peaks kept under -3 dBFS). */
const bed = (s, item) => {
  const from = Math.round(item.from * RATE);
  const len = Math.round(item.length * RATE);
  const xf = 2 * RATE;
  const src = s.slice(from, from + len + xf);
  if (src.length < len + xf) throw new Error(item.name + ": recording too short for " + item.length + " s");
  const out = src.slice(0, len);
  for (let i = 0; i < xf; i++) {
    const t = i / xf;
    out[i] = src[i] * Math.sqrt(t) + src[len + i] * Math.sqrt(1 - t);
  }
  const rms = Math.sqrt(out.reduce((a, v) => a + v * v, 0) / out.length);
  const gain = Math.min(Math.pow(10, -30 / 20) / rms, Math.pow(10, -3 / 20) / peak(out));
  return scale(out, gain);
};

mkdirSync(CACHE, { recursive: true });
mkdirSync("sound-cache/tmp", { recursive: true });
for (const item of SOUNDS) {
  const mp3 = join(CACHE, item.id + ".mp3");
  if (!existsSync(mp3)) {
    const response = await fetch(item.url);
    if (!response.ok) throw new Error("Download failed (" + response.status + "): " + item.url);
    writeFileSync(mp3, Buffer.from(await response.arrayBuffer()));
  }
  const wav = join("sound-cache/tmp", item.id + ".wav");
  ffmpeg(["-i", mp3, "-ac", "1", "-ar", String(RATE), "-c:a", "pcm_s16le", wav]);
  const s = readWav(wav);
  const parts = item.kind === "steps" ? steps(s) : [item.kind === "bed" ? bed(s, item) : oneshot(s, item)];
  parts.forEach((part, i) => {
    const name = item.kind === "steps" ? item.name + "-" + i : item.name;
    const tmp = join("sound-cache/tmp", name + ".wav");
    writeWav(tmp, part);
    ffmpeg(["-i", tmp, "-c:a", "libopus", "-b:a", item.kind === "bed" ? "40k" : "64k", join(OUT, name + ".ogg")]);
    console.log(name.padEnd(16), (part.length / RATE).toFixed(2) + " s", "peak " + db(peak(part)).toFixed(1) + " dBFS");
  });
}
