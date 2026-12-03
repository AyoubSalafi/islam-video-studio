// Run: npm run new-episode -- <id>
// Creates src/episodes/<id>.ts (placeholder episode at 60 fps) and docs/scripts/<id>.md (script table),
// and lists the episode in src/episodes/index.ts. Never overwrites an existing file.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const ID = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export const exportName = (id) => id.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase()).replace(/^(\d)/, "e$1");

// One placeholder line per story beat (docs/storytelling.md). Hand-set frames are 60 fps; voice timings replace them.
// Every video opens cold: the first scene shows the strongest image on frame 0 and speaks the hook.
const BEATS = [
  ["hook", "PLACEHOLDER TITLE", "village", "day"],
  ["setup", "THE BEGINNING", "village", "dawn"],
  ["conflict", "THE TEST", "village", "day"],
  ["turn", "THE TURN", "village", "dusk"],
  ["lesson", "THE LESSON", "desert", "dawn"],
];

export const episodeSource = (id) => {
  const scenes = BEATS.map(([sceneId, heading, setting, time]) => `    {
      id: "${sceneId}",
      characters: [{ role: "man", pose: "stand", x: 360, facing: "right" }],
      setting: "${setting}",
      time: "${time}",
      durationInFrames: 240,
      heading: "${heading}",
      narration: "PLACEHOLDER: ${sceneId} line.",
      sourceIds: [],
      captions: [
        { startFrame: 18, endFrame: 220, english: "PLACEHOLDER: ${sceneId} line.", arabic: "" }
      ]
    }`).join(",\n");
  return `import type { Episode } from "../types";

/**
 * PLACEHOLDER: made by npm run new-episode. Not factual content.
 * Steps: docs/new-episode.md. Script first (docs/scripts/${id}.md, a source per line, docs/storytelling.md),
 * then fill scenes, captions and sources here and set review.status to "draft".
 * Quoted lines: English word for word from the official translation, Arabic from the source text. Narrated lines: arabic: "".
 * After npm run voice:generate -- ${id}, set timingsSrc: "audio/${id}.timings.json".
 */
export const ${exportName(id)}: Episode = {
  id: "${id}",
  title: "PLACEHOLDER TITLE",
  // Editorial hook (not a quotation): a question the story answers; spoken as the hook scene's line (cold open).
  hook: "PLACEHOLDER: opening question.",
  width: 720,
  height: 1280,
  fps: 60,
  // The narrator speaks with ELEVENLABS_VOICE_ID from .env.local. Other speakers: voices: { name: "<voice id>" }.
  scenes: [
${scenes}
  ],
  sources: [],
  review: { status: "placeholder" }
};
`;
};

export const scriptSource = (id) => `# ${id}: story script, draft 1 (PLACEHOLDER)

Written with docs/storytelling.md.
- **Length:** 60–90 seconds, about 150–200 spoken words.
- **Lesson:** PLACEHOLDER: one lesson.

**Sources** (checked YYYY-MM-DD)
- **Q:** PLACEHOLDER: Quran surah:ayah. Arabic: quran.com, Hafs. English quotations: Sahih International, word for word.
- **T:** PLACEHOLDER: tafsir. It guides the meaning; it is not named in the narration.
- **H:** PLACEHOLDER: hadith collection and number, with grading.

**Line types**
- **QUOTE:** a word-for-word quotation, shown with its Arabic.
- **TOLD:** a narrated line, in English only.

## 0. Cold open (no title card: the strongest image on frame 0)
| # | Type | Line | Source |
|---|---|---|---|
| 0 | HOOK | PLACEHOLDER: the hook, spoken (editorial, not a quotation) | |

## 1. Setup
| # | Type | Line | Source |
|---|---|---|---|
| 1 | TOLD | PLACEHOLDER | |

## 2. Conflict
| # | Type | Line | Source |
|---|---|---|---|
| 2 | TOLD | PLACEHOLDER | |

## 3. Turn
| # | Type | Line | Source |
|---|---|---|---|
| 3 | TOLD | PLACEHOLDER | |

## 4. Lesson
| # | Type | Line | Source |
|---|---|---|---|
| 4 | TOLD | PLACEHOLDER | |
| — | shown only | PLACEHOLDER: sources line | |
`;

/** Adds the import and the array entry to src/episodes/index.ts. */
export const addToIndex = (index, id) => {
  const name = exportName(id);
  const lines = index.split(/\r?\n/);
  const lastImport = lines.findLastIndex((line) => line.startsWith("import "));
  lines.splice(lastImport + 1, 0, `import { ${name} } from "./${id}";`);
  const out = lines.join("\n").replace(/export const episodes: Episode\[\] = \[([^\]]*)\]/, (_, list) => `export const episodes: Episode[] = [${list.trim()}, ${name}]`);
  if (!out.includes(`, ${name}]`)) throw new Error("Could not find the episodes array in src/episodes/index.ts");
  return out;
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [id] = process.argv.slice(2);
  if (!id || !ID.test(id)) {
    console.error("Usage: npm run new-episode -- <id>   (lowercase letters, digits and dashes, e.g. patience-of-ayyub)");
    process.exit(1);
  }
  const root = new URL("../", import.meta.url);
  const episodeFile = new URL(`src/episodes/${id}.ts`, root);
  const scriptFile = new URL(`docs/scripts/${id}.md`, root);
  const indexFile = new URL("src/episodes/index.ts", root);
  for (const file of [episodeFile, scriptFile]) {
    if (existsSync(file)) {
      console.error("Already exists: " + fileURLToPath(file));
      process.exit(1);
    }
  }
  const index = addToIndex(readFileSync(indexFile, "utf8"), id);
  writeFileSync(episodeFile, episodeSource(id));
  writeFileSync(scriptFile, scriptSource(id));
  writeFileSync(indexFile, index);
  console.log(`Created src/episodes/${id}.ts and docs/scripts/${id}.md, and listed "${id}" in src/episodes/index.ts.`);
  console.log("Next: write the script (docs/storytelling.md), then follow docs/new-episode.md.");
}
