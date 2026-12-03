// Usage: node scripts/master-audio.mjs <in.mp4> <out.mp4>
// Brings a rendered video's sound to about -16 LUFS integrated with true peaks below -4 dBFS (safe after
// platform AAC compression and on phone speakers): two-pass EBU R128 loudnorm, video stream copied.
// Prints the measurement of the finished file.
import { spawnSync } from "node:child_process";

const [input, output] = process.argv.slice(2);
if (!input || !output) {
  console.error("Usage: node scripts/master-audio.mjs <in.mp4> <out.mp4>");
  process.exit(1);
}
// TP -7.5: loudnorm overshoots its true-peak target on loud voice lines; -7.5 keeps the result below -4 (2026-12-04).
const TARGET = "loudnorm=I=-16:TP=-7.5:LRA=11";

const ffmpeg = (args) => {
  const run = spawnSync(process.execPath, ["node_modules/@remotion/cli/remotion-cli.js", "ffmpeg", "-hide_banner", "-nostats", ...args], { encoding: "utf8", maxBuffer: 1 << 26 });
  if (run.status !== 0) throw new Error("ffmpeg failed: " + run.stderr);
  return run.stderr;
};
/** loudnorm prints its measurement as JSON on stderr. */
const measure = (file) => {
  const text = ffmpeg(["-i", file, "-vn", "-af", TARGET + ":print_format=json", "-f", "null", "-"]);
  return JSON.parse(text.slice(text.lastIndexOf("{"), text.lastIndexOf("}") + 1));
};

const m = measure(input);
const pass2 = TARGET + ":measured_I=" + m.input_i + ":measured_TP=" + m.input_tp + ":measured_LRA=" + m.input_lra + ":measured_thresh=" + m.input_thresh + ":offset=" + m.target_offset;
ffmpeg(["-y", "-loglevel", "error", "-i", input, "-c:v", "copy", "-af", pass2 + ",aresample=48000", "-c:a", "aac", "-b:a", "192k", output]);

const done = measure(output);
console.log("before: " + m.input_i + " LUFS, true peak " + m.input_tp + " dBFS");
console.log("after:  " + done.input_i + " LUFS, true peak " + done.input_tp + " dBFS, LRA " + done.input_lra + " LU");
if (Number(done.input_tp) > -4) {
  console.error("True peak above -4 dBFS: lower the mix or the target.");
  process.exit(1);
}
