import { readFileSync, readdirSync } from 'node:fs';
import { basename, join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { COLREGS_URL, TOMSR_URL, msqLifejackets } from '../src/quiz/citations.ts';
import {
  buildIndexSource, expandCitation, findIdCollisions, normalizeQuestion, type RawQuestion,
} from './integrate.ts';

const GENERATED_DIR = join(import.meta.dirname, '..', 'src', 'quiz', 'bank', 'generated');

/** A batch question as authors write it: correct answer first, no correctIndex, no scene id. */
function rawQuestion(overrides: Partial<RawQuestion> = {}): RawQuestion {
  const raw = JSON.parse(`{
    "id": "test-collared-levels",
    "topicId": "lifejacket-types",
    "question": "Which AS 4758 lifejacket levels have a flotation collar?",
    "options": ["Levels 100, 150 and 275.", "Levels 50 and 50S.", "Only level 275."],
    "explanation": "Level 100 and higher jackets have a collar to support the head.",
    "citations": [{ "tomsr": ["22", "lifejackets to be carried"] }, { "msq": "lifejackets" }],
    "scene": {
      "title": "Lifejacket levels with a collar",
      "layout": { "kind": "card", "icon": "lifejacket", "label": "Lifejacket flotation collars" },
      "vessels": []
    }
  }`) as RawQuestion;
  return { ...raw, ...overrides };
}

describe('expandCitation', () => {
  it('expands the tomsr shorthand to a regulation section, linked to that section', () => {
    expect(expandCitation({ tomsr: ['81', 'speed near people'] })).toEqual({
      reference: 'Transport Operations (Marine Safety) Regulation 2016, section 81 (speed near people)',
      url: `${TOMSR_URL}#sec.81`,
    });
  });

  it('expands the colregs shorthand to a collision rule', () => {
    expect(expandCitation({ colregs: ['15', 'crossing situation'] })).toEqual({
      reference: 'COLREGS, rule 15 (crossing situation)',
      url: COLREGS_URL,
    });
  });

  it('expands the msq shorthand to a guidance page', () => {
    expect(expandCitation({ msq: 'lifejackets' })).toEqual(msqLifejackets);
  });

  it('passes a full reference through unchanged', () => {
    const citation = { reference: 'Maritime Safety Queensland: tides', url: 'https://www.msq.qld.gov.au/tides' };
    expect(expandCitation(citation)).toEqual(citation);
  });

  it('cannot resolve an unknown msq key, so the question is dropped', () => {
    expect(expandCitation({ msq: 'noSuchPage' })).toBeNull();
    const { problems } = normalizeQuestion(rawQuestion({ citations: [{ msq: 'noSuchPage' }] }));
    expect(problems).toContain('unresolvable citation shorthand');
  });
});

describe('normalizeQuestion', () => {
  it('accepts a valid raw question with the first option correct and the scene id set', () => {
    const { question, problems } = normalizeQuestion(rawQuestion({ tags: ['lifejackets'] }));
    expect(problems).toEqual([]);
    expect(question.correctIndex).toBe(0);
    expect(question.options[question.correctIndex]).toBe('Levels 100, 150 and 275.');
    expect(question.scene.id).toBe('test-collared-levels');
    expect(question.citations).toEqual([
      expandCitation({ tomsr: ['22', 'lifejackets to be carried'] }),
      msqLifejackets,
    ]);
    expect(question).not.toHaveProperty('tags');
  });

  it('lists every problem with an invalid question', () => {
    const { problems } = normalizeQuestion(rawQuestion({
      topicId: 'no-such-topic',
      options: ['Levels 100, 150 and 275.', 'Levels 50 and 50S', 'Only level 275.'],
    }));
    expect(problems).toEqual([
      "test-collared-levels: unknown topic 'no-such-topic'",
      "test-collared-levels: option must end with a full stop: 'Levels 50 and 50S'",
    ]);
  });

  it('drops a question that repeats an option', () => {
    const { problems } = normalizeQuestion(rawQuestion({
      options: ['Levels 100, 150 and 275.', 'Levels 50 and 50S.', 'levels 100, 150 and 275.'],
    }));
    expect(problems).toEqual([
      "test-collared-levels: option repeats another option: 'levels 100, 150 and 275.'",
    ]);
  });

  it('drops a question whose explanation has more than 3 sentences', () => {
    const { problems } = normalizeQuestion(rawQuestion({
      explanation: 'Level 100 and higher jackets have a collar. It supports the head. '
        + 'That keeps an unconscious wearer face up. Level 50 jackets have none.',
    }));
    expect(problems).toEqual([
      'test-collared-levels: explanation has 4 sentences; the authoring guide allows 1 to 3',
    ]);
  });
});

describe('findIdCollisions', () => {
  it('flags ids that already exist in the bank', () => {
    expect(findIdCollisions(['new-one', 'gw-taken', 'new-two'], new Set(['gw-taken', 'gw-other']))).toEqual([
      null,
      "id 'gw-taken' already exists in the bank",
      null,
    ]);
  });

  it('flags every repeat of an id within the batch but not its first use', () => {
    expect(findIdCollisions(['twice', 'once', 'twice', 'twice'], new Set())).toEqual([
      null,
      null,
      "id 'twice' appears more than once in the batch",
      "id 'twice' appears more than once in the batch",
    ]);
  });
});

describe('buildIndexSource', () => {
  it('imports slices in sorted order under camelCase identifiers', () => {
    const lines = buildIndexSource(['sea', 'pwc-extra', 'gw']).split('\n');
    expect(lines.filter((line) => line.startsWith('import ') && line.includes('.json'))).toEqual([
      "import gw from './gw.json' with { type: 'json' };",
      "import pwcExtra from './pwc-extra.json' with { type: 'json' };",
      "import sea from './sea.json' with { type: 'json' };",
    ]);
    expect(lines.filter((line) => line.startsWith('  ...'))).toEqual([
      '  ...(gw as Question[]),',
      '  ...(pwcExtra as Question[]),',
      '  ...(sea as Question[]),',
    ]);
  });

  it('reproduces the committed generated index from the committed slice files', () => {
    const slices = readdirSync(GENERATED_DIR)
      .filter((name) => name.endsWith('.json'))
      .map((name) => basename(name, '.json'));
    expect(buildIndexSource(slices)).toBe(readFileSync(join(GENERATED_DIR, 'index.ts'), 'utf8'));
  });
});
