/**
 * Test support: checks a source reference against the sources of truth,
 * docs/knowledge-base.md and docs/rule-corrections.md. Only tests import
 * it, because it reads those files from disk.
 */

import { readFileSync } from 'node:fs';

const readDoc = (name: string): string =>
  readFileSync(new URL(`../../docs/${name}`, import.meta.url), 'utf8');
const knowledgeBase = readDoc('knowledge-base.md');
const sourceDocs = knowledgeBase + readDoc('rule-corrections.md');

/**
 * A source naming one workbook section ('Workbook s4.9') is recorded if a
 * knowledge base citation lists that section, such as '(Workbook s4.3,
 * Rules of the road; s4.9, Navigating near shipping channels)'; matching
 * whole section numbers, so s1.1 is not mistaken for s1.10. Any other
 * source must appear word for word in the knowledge base or rule
 * corrections.
 */
export function isRecordedSource(source: string): boolean {
  const section = /^Workbook (s\d+\.\d+)$/.exec(source)?.[1];
  if (section === undefined) return sourceDocs.includes(source);
  const citation = new RegExp(`\\(Workbook[^)]*\\b${section.replace('.', '\\.')}\\b[^)]*\\)`);
  return citation.test(knowledgeBase);
}
