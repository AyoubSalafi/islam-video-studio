// Usage: npm run render:final -- <episode-id>
// Renders the publishable video. Refused unless the episode's review is approved (see Root.tsx).
import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";

// Extra Remotion flags pass through. Default upload quality: 1440 × 2560 (--scale=2,
// YouTube then uses its better codec), --crf=16. Other choices: --scale=1.5 (1080p), --scale=3 (4K).
const [id, ...extra] = process.argv.slice(2);
if (!extra.some((a) => a.startsWith("--scale="))) extra.push("--scale=2");
if (!extra.some((a) => a.startsWith("--crf="))) extra.push("--crf=16");
// The command runs through a shell, so only plain --flag=value arguments are allowed.
if (!id || !/^[a-z0-9-]+$/.test(id) || !extra.every((a) => /^--[a-z-]+=[\w.]+$/.test(a))) {
  console.error("Usage: npm run render:final -- <episode-id> [--flag=value ...]");
  process.exit(1);
}
// Props go through a file: avoids shell quoting differences between Windows and Unix.
mkdirSync("out", { recursive: true });
writeFileSync("out/final-props.json", JSON.stringify({ final: true }));
const result = spawnSync("npx", ["remotion", "render", "src/index.ts", id, "out/" + id + "-final-raw.mp4", "--props=out/final-props.json", ...extra], { stdio: "inherit", shell: true });
if (result.status !== 0) process.exit(result.status ?? 1);
// Loudness: about -16 LUFS, true peak below -4 dBFS.
const master = spawnSync(process.execPath, ["scripts/master-audio.mjs", "out/" + id + "-final-raw.mp4", "out/" + id + "-final.mp4"], { stdio: "inherit" });
process.exit(master.status ?? 1);
