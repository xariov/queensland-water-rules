import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { statesIndexedAmount } from './indexedAmount.ts';
import { PRACTICAL_DAY } from './practicalDay.ts';

const readDoc = (name: string): string =>
  readFileSync(new URL(`../../docs/${name}`, import.meta.url), 'utf8');
const sourceDocs = readDoc('knowledge-base.md') + readDoc('rule-corrections.md');

const allItems = PRACTICAL_DAY.flatMap((section) => section.groups.flatMap((group) => group.items));

describe('practical day content', () => {
  it('has a non-empty RMDL section and PWC section', () => {
    expect(PRACTICAL_DAY.map((section) => section.id)).toEqual(['rmdl', 'pwc']);
    for (const section of PRACTICAL_DAY) {
      expect(section.title.trim(), section.id).not.toBe('');
      expect(section.groups.length, section.id).toBeGreaterThan(0);
      for (const group of section.groups) {
        expect(group.title.trim(), section.id).not.toBe('');
        expect(group.items.length, `${section.id}: ${group.title}`).toBeGreaterThan(0);
      }
    }
  });

  it('gives every item text and a source', () => {
    for (const item of allItems) {
      expect(item.text.trim(), JSON.stringify(item)).not.toBe('');
      expect(item.source.trim(), item.text).not.toBe('');
    }
  });

  it('cites only source references the knowledge base or rule corrections record', () => {
    for (const source of new Set(allItems.map((item) => item.source))) {
      expect(sourceDocs.includes(source), source).toBe(true);
    }
  });

  it('never states an indexed amount (see the authoring guide)', () => {
    const texts = PRACTICAL_DAY.flatMap((section) => [
      section.title,
      ...section.groups.flatMap((group) => [group.title, ...group.items.map((item) => item.text)]),
    ]);
    for (const text of texts) expect(statesIndexedAmount(text), text).toBe(false);
  });

  it('uses no em dash or en dash', () => {
    const texts = PRACTICAL_DAY.flatMap((section) => [
      section.title,
      ...section.groups.flatMap((group) => [group.title, ...group.items.flatMap((item) => [item.text, item.source])]),
    ]);
    for (const text of texts) expect(text, text).not.toMatch(/[\u2013\u2014]/);
  });
});
