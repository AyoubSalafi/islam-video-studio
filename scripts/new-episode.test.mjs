// Run: npm test
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { addToIndex, episodeSource, exportName } from "./new-episode.mjs";
import { findEpisodeErrors } from "../src/validateEpisode.ts";

assert.equal(exportName("patience-of-ayyub"), "patienceOfAyyub");
assert.equal(exportName("7-sleepers"), "e7Sleepers");

// The new episode is valid, a placeholder (so voice and final render refuse it), and at 60 fps.
const dir = mkdtempSync(join(tmpdir(), "new-episode-"));
try {
  const file = join(dir, "patience-of-ayyub.ts");
  writeFileSync(file, episodeSource("patience-of-ayyub"));
  const { patienceOfAyyub } = await import(pathToFileURL(file).href);
  assert.deepEqual(findEpisodeErrors(patienceOfAyyub), []);
  assert.equal(patienceOfAyyub.review.status, "placeholder");
  assert.equal(patienceOfAyyub.fps, 60);
  // Cold open: the first scene is the hook scene.
  assert.equal(patienceOfAyyub.scenes[0].id, "hook");
} finally {
  rmSync(dir, { recursive: true, force: true });
}

const index = 'import type { Episode } from "../types";\r\nimport { a } from "./a";\r\n\r\nexport const episodes: Episode[] = [a];\r\n';
const added = addToIndex(index, "b-c");
assert.match(added, /import \{ a \} from "\.\/a";\nimport \{ bC \} from "\.\/b-c";/);
assert.match(added, /\[a, bC\]/);

console.log("new episode: all checks passed");
