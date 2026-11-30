/**
 * Question generation pipeline: reads raw batch files, normalizes and
 * validates every question, trial-renders its scene, drops anything that
 * fails or reuses a question id, writes accepted questions to
 * src/quiz/bank/generated/<slice>.json, and regenerates generated/index.ts.
 * The logic lives in scripts/integrate.ts; this wrapper reads and writes
 * the files.
 *
 * Usage: node scripts/integrate-generated.ts [--check] [--replace] <batch.json> [...more]
 *
 * --check validates and reports without writing anything (safe to run
 * concurrently from several authoring sessions). It exits non-zero when
 * any question would be dropped or any batch refused.
 *
 * A batch whose slice file already exists is refused: the script exits
 * non-zero and writes nothing, because the committed questions in that
 * file cannot be regenerated without its raw batch. --replace overwrites
 * the slice file instead; use it only for a slice whose raw batch you hold.
 *
 * Question ids must be unique across the whole bank. A question whose id
 * is already in the bank (outside a slice being replaced) or appears
 * earlier in the batch is dropped.
 *
 * Batch file shape:
 *   { "slice": "overtaking", "questions": [ RawQuestion, ... ] }
 *
 * RawQuestion is a Question with the correct answer FIRST in options
 * (correctIndex is set here), scene.id filled from the question id, and
 * citations allowed in shorthand:
 *   { "tomsr": ["81", "speed near people"] }
 *   { "colregs": ["15", "crossing situation"] }
 *   { "msq": "lifejackets" }   (a key of MSQ_PAGES in scripts/integrate.ts)
 *   { "reference": "...", "url": "https://..." }
 */

import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, join, relative } from 'node:path';
import { parseArgs } from 'node:util';
import type { Question } from '../src/quiz/model.ts';
import { allQuestions } from '../src/quiz/bank/index.ts';
import { buildIndexSource, findIdCollisions, isValidSliceName, normalizeQuestion, type Batch } from './integrate.ts';

const GENERATED_DIR = join(import.meta.dirname, '..', 'src', 'quiz', 'bank', 'generated');
const sliceFile = (slice: string): string => join(GENERATED_DIR, `${slice}.json`);

const { values: options, positionals: batchPaths } = parseArgs({
  options: {
    check: { type: 'boolean', default: false },
    replace: { type: 'boolean', default: false },
  },
  allowPositionals: true,
});

const batches: { path: string; batch: Batch }[] = [];
for (const path of batchPaths) {
  const batch = JSON.parse(readFileSync(path, 'utf8')) as Batch;
  if (!isValidSliceName(batch.slice)) {
    console.error(`SKIPPED BATCH ${path}: bad slice '${batch.slice}'`);
    continue;
  }
  batches.push({ path, batch });
}

// A committed slice file is never overwritten unless --replace says so.
// The ids in a slice being replaced are free for its new batch to reuse.
let refused = 0;
const claimedSlices = new Set<string>();
const replacedIds = new Set<string>();
for (const { path, batch } of batches) {
  if (claimedSlices.has(batch.slice)) {
    refused += 1;
    console.error(`REFUSED ${path}: an earlier batch in this run also writes slice '${batch.slice}'`);
  } else if (existsSync(sliceFile(batch.slice))) {
    if (options.replace) {
      const committed = JSON.parse(readFileSync(sliceFile(batch.slice), 'utf8')) as Question[];
      for (const question of committed) replacedIds.add(question.id);
    } else {
      refused += 1;
      console.error(
        `REFUSED ${path}: ${relative(process.cwd(), sliceFile(batch.slice))} already exists. ` +
        'Use a new slice name, or pass --replace only if you hold the raw batch for that slice.',
      );
    }
  }
  claimedSlices.add(batch.slice);
}

const takenIds = new Set(allQuestions.map((question) => question.id).filter((id) => !replacedIds.has(id)));
const slicesToWrite: { slice: string; accepted: Question[] }[] = [];
let totalAccepted = 0;
let totalDropped = 0;

for (const { batch } of batches) {
  const idCollisions = findIdCollisions(batch.questions.map((raw) => raw.id), takenIds);
  const accepted: Question[] = [];
  batch.questions.forEach((raw, index) => {
    const { question, problems } = normalizeQuestion(raw);
    const idCollision = idCollisions[index];
    if (idCollision !== null) problems.unshift(idCollision);
    if (problems.length > 0) {
      totalDropped += 1;
      console.error(`DROPPED ${question.id}: ${problems.join(' | ')}`);
      return;
    }
    accepted.push(question);
  });
  // Later batches in the same run must not reuse these ids either.
  for (const question of accepted) takenIds.add(question.id);
  slicesToWrite.push({ slice: batch.slice, accepted });
  totalAccepted += accepted.length;
  console.log(`${batch.slice}: accepted ${accepted.length} of ${batch.questions.length}`);
}

if (options.check) {
  console.log(`check only: ${totalAccepted} would be accepted, ${totalDropped} dropped, ${refused} batch(es) refused`);
  process.exit(totalDropped > 0 || refused > 0 ? 1 : 0);
}

if (refused > 0) {
  console.error(`nothing written: ${refused} batch(es) refused`);
  process.exit(1);
}

for (const { slice, accepted } of slicesToWrite) {
  writeFileSync(sliceFile(slice), `${JSON.stringify(accepted, null, 1)}\n`);
}

// Regenerate the static index over every generated json present.
const slices = readdirSync(GENERATED_DIR)
  .filter((name) => name.endsWith('.json'))
  .map((name) => basename(name, '.json'));
writeFileSync(join(GENERATED_DIR, 'index.ts'), buildIndexSource(slices));

console.log(`total: ${totalAccepted} accepted, ${totalDropped} dropped, ${slices.length} slice file(s)`);
