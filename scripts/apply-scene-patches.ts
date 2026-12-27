/**
 * Applies scene-text patches (answer-giveaway fixes) to the generated
 * question files. Patch files are JSON arrays of:
 *   { "id": "<question id>", "set": {
 *       "label"?: string | null,      // card label; null removes
 *       "badge"?: string | null,      // card badge; null removes
 *       "icon"?: string,              // card icon replacement
 *       "silhouette"?: string,        // lightsView silhouette
 *       "rings"?: [{ "id": "*" | string, "label": string }]
 *   } }
 *
 * The patch logic is in scripts/scenePatches.ts. Only slice files with a
 * changed question are rewritten. After the run it lists the ids it could
 * not find, and the ids whose patch matched a question but changed nothing
 * because none of its fields fits that question's scene layout (or no
 * distance ring matched).
 *
 * Usage: node scripts/apply-scene-patches.ts <patches.json> [...more]
 */

import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Question } from '../src/quiz/model.ts';
import { applyScenePatch, type ScenePatch, type ScenePatchEntry } from './scenePatches.ts';

const GENERATED_DIR = join(import.meta.dirname, '..', 'src', 'quiz', 'bank', 'generated');

const patches = new Map<string, ScenePatch>();
for (const path of process.argv.slice(2)) {
  for (const patch of JSON.parse(readFileSync(path, 'utf8')) as ScenePatchEntry[]) {
    patches.set(patch.id, patch.set);
  }
}
console.log(`loaded ${patches.size} patches`);

let applied = 0;
const unmatched = new Set(patches.keys());
const unchanged: string[] = [];
for (const file of readdirSync(GENERATED_DIR).filter((name) => name.endsWith('.json'))) {
  const path = join(GENERATED_DIR, file);
  const questions = JSON.parse(readFileSync(path, 'utf8')) as Question[];
  let changed = false;
  for (const question of questions) {
    const set = patches.get(question.id);
    if (!set) continue;
    unmatched.delete(question.id);
    if (applyScenePatch(question, set)) {
      applied += 1;
      changed = true;
    } else {
      unchanged.push(question.id);
    }
  }
  if (changed) writeFileSync(path, `${JSON.stringify(questions, null, 1)}\n`);
}

console.log(`applied ${applied} patches`);
if (unmatched.size > 0) {
  console.error(`UNMATCHED ids (likely exemplars, patch those by hand): ${[...unmatched].join(', ')}`);
}
if (unchanged.length > 0) {
  console.error(`NO CHANGE (patch fields do not fit the scene layout): ${unchanged.join(', ')}`);
}
