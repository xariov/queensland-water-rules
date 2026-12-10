import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const readDoc = (name: string): string => readFileSync(new URL(`../docs/${name}`, import.meta.url), 'utf8');
const knowledgeBase = readDoc('knowledge-base.md');
const ruleCorrections = readDoc('rule-corrections.md');

// The conventions at the top describe the markers; the facts start at section 1.
const factsStart = knowledgeBase.indexOf('\n## 1. ');
const conventions = knowledgeBase.slice(0, factsStart);
const factLines = knowledgeBase.slice(factsStart).split('\n');

const SUPERSEDED = /\*\*\[superseded: ([^\]]*)\]\*\*/g;
const markers = factLines.flatMap((line) => [...line.matchAll(SUPERSEDED)].map((match) => match[1]));
const isSuperseded = (line: string): boolean => [...line.matchAll(SUPERSEDED)].length > 0;

const correctionHeadings = new Set([...ruleCorrections.matchAll(/^## (.+)$/gm)].map((match) => match[1]));
const sectionNumbers = new Set([...knowledgeBase.matchAll(/^## (\d+)\. /gm)].map((match) => match[1]));

/**
 * A marker names where the current rule lives: rule-corrections.md
 * headings in double quotes ('rule-corrections.md "Lifejacket standards
 * (from 1 September 2025)", item 5') or numbered knowledge base sections
 * ('sections 19 and 20'). It must name at least one, and every one it
 * names must exist.
 */
function namesKnownPlaces(marker: string): boolean {
  const headings = [...marker.matchAll(/"([^"]+)"/g)].map((match) => match[1]);
  const sections = [...marker.matchAll(/\bsections? (\d+(?:(?:, | and )\d+)*)/g)].flatMap(
    (match) => match[1].match(/\d+/g) ?? [],
  );
  if (headings.length > 0 && !marker.startsWith('rule-corrections.md ')) return false;
  return (
    headings.length + sections.length > 0 &&
    headings.every((heading) => correctionHeadings.has(heading)) &&
    sections.every((section) => sectionNumbers.has(section))
  );
}

const linesWith = (phrase: string): string[] => factLines.filter((line) => line.includes(phrase));

describe('knowledge base superseded facts', () => {
  it('documents the superseded marker among the conventions', () => {
    expect(conventions).toContain('**[superseded: ...]**');
  });

  it.each([
    'remain acceptable while in good condition',
    'level flotation statement in the approved form',
    'Waterways management plans on the Gold and Sunshine Coasts show where freestyling is banned',
    'only needs to carry one item of safety equipment',
    'recommended only for boats not requiring registration',
    'Wearing is also wise (not compulsory)',
  ])('marks the workbook fact "%s"', (phrase) => {
    const lines = linesWith(phrase);
    expect(lines, phrase).not.toHaveLength(0);
    for (const line of lines) expect(isSuperseded(line), line).toBe(true);
  });

  it('marks every old wear rule for children under 12 or a bar crossing in an open boat under 4.8 m', () => {
    const oldWearRules = linesWith('in an open boat under 4.8 m');
    const children = oldWearRules.filter((line) => line.includes('under 12'));
    const barCrossings = oldWearRules.filter((line) => line.includes('crossing a designated coastal bar'));
    expect(children).not.toHaveLength(0);
    expect(barCrossings).not.toHaveLength(0);
    for (const line of [...children, ...barCrossings]) expect(isSuperseded(line), line).toBe(true);
  });

  it('names a rule-corrections.md heading or a knowledge base section in every marker', () => {
    // The check itself: real headings and sections pass; a shortened
    // heading, a missing section or a marker naming nothing fails.
    expect(namesKnownPlaces('rule-corrections.md "Lifejacket standards (from 1 September 2025)"')).toBe(true);
    expect(namesKnownPlaces('sections 19 and 20')).toBe(true);
    expect(namesKnownPlaces('rule-corrections.md "Lifejacket standards"')).toBe(false);
    expect(namesKnownPlaces('"Lifejacket standards (from 1 September 2025)"')).toBe(false);
    expect(namesKnownPlaces('section 99')).toBe(false);
    expect(namesKnownPlaces('current law')).toBe(false);

    expect(markers).not.toHaveLength(0);
    for (const marker of markers) expect(namesKnownPlaces(marker), marker).toBe(true);
  });
});
