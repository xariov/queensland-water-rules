import { describe, expect, it } from 'vitest';
import { allQuestions } from './bank/index.ts';
import type { Question } from './model.ts';
import {
  composeForm, formSize, isPwcQuestion, MOCK_TEST_FORMS, type MockTestForm, reviewEntry, unavailableReason,
} from './mockTest.ts';
import { topics } from './topics.ts';

/** Deterministic random source (mulberry32) so every draw is repeatable. */
function seededRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const form = (id: MockTestForm['id']): MockTestForm => MOCK_TEST_FORMS.find((candidate) => candidate.id === id)!;
const questionsById = new Map(allQuestions.map((question) => [question.id, question]));
const isPwcId = (id: string): boolean => isPwcQuestion(questionsById.get(id)!);
const bankPwcCount = allQuestions.filter(isPwcQuestion).length;
const SEEDS = [1, 2, 3, 42, 2026];

/** A bank of the real non-PWC questions plus `pwcCount` synthetic pwc-tagged ones. */
function bankWithPwcPool(pwcCount: number): Question[] {
  const template = allQuestions.find(isPwcQuestion)!;
  const pwc = Array.from({ length: pwcCount }, (_, index) => ({
    ...template, id: `synthetic-pwc-${index}`, tags: ['pwc'],
  }));
  return [...allQuestions.filter((question) => !isPwcQuestion(question)), ...pwc];
}

describe('mock test forms', () => {
  it('offers the three real CAT structures', () => {
    expect(MOCK_TEST_FORMS.map((candidate) => [candidate.id, formSize(candidate)])).toEqual([
      ['rmdl', 50], ['pwc', 40], ['combined', 70],
    ]);
  });

  it('makes every form available with the current bank', () => {
    expect(unavailableReason(form('rmdl'), allQuestions)).toBeNull();
    expect(unavailableReason(form('combined'), allQuestions)).toBeNull();
    expect(unavailableReason(form('pwc'), allQuestions)).toBeNull();
  });

  it('deals a PWC only form of 40 distinct pwc-tagged questions from the real bank, varying between draws', () => {
    // A pool larger than the form means each sitting deals a different set, not the whole pool.
    expect(bankPwcCount).toBeGreaterThan(40);
    const draws = SEEDS.map((seed) => {
      const ids = composeForm(form('pwc'), allQuestions, topics, seededRandom(seed));
      expect(ids).toHaveLength(40);
      expect(new Set(ids).size).toBe(40);
      expect(ids.every(isPwcId)).toBe(true);
      return new Set(ids);
    });
    expect(draws.some((draw) => [...draw].some((id) => !draws[0].has(id)))).toBe(true);
  });

  it('deals an RMDL form of 50 distinct questions with no pwc-tagged question', () => {
    for (const seed of SEEDS) {
      const ids = composeForm(form('rmdl'), allQuestions, topics, seededRandom(seed));
      expect(ids).toHaveLength(50);
      expect(new Set(ids).size).toBe(50);
      expect(ids.filter(isPwcId)).toEqual([]);
    }
  });

  it('deals a combined form of 50 non-pwc questions followed by 20 pwc-tagged ones, no duplicates', () => {
    for (const seed of SEEDS) {
      const ids = composeForm(form('combined'), allQuestions, topics, seededRandom(seed));
      expect(ids).toHaveLength(70);
      expect(new Set(ids).size).toBe(70);
      expect(ids.slice(0, 50).filter(isPwcId)).toEqual([]);
      expect(ids.slice(50).every(isPwcId)).toBe(true);
    }
  });

  it('keeps PWC only unavailable while the pwc pool is under 40', () => {
    const bank = bankWithPwcPool(39);
    expect(unavailableReason(form('pwc'), bank)).toBe('Needs 40 PWC questions; the bank has 39');
    expect(() => composeForm(form('pwc'), bank, topics, seededRandom(1))).toThrow(/unavailable/);
    // The other forms are unaffected by a small pwc pool, as long as it covers the add-on.
    expect(unavailableReason(form('rmdl'), bank)).toBeNull();
    expect(unavailableReason(form('combined'), bank)).toBeNull();
  });

  it('deals a PWC only form of 40 distinct pwc-tagged questions once the pool reaches 40', () => {
    const bank = bankWithPwcPool(40);
    const pwcIds = new Set(bank.filter(isPwcQuestion).map((question) => question.id));
    expect(unavailableReason(form('pwc'), bank)).toBeNull();
    for (const seed of SEEDS) {
      const ids = composeForm(form('pwc'), bank, topics, seededRandom(seed));
      expect(ids).toHaveLength(40);
      expect(new Set(ids).size).toBe(40);
      expect(ids.every((id) => pwcIds.has(id))).toBe(true);
    }
  });

  it('keeps the combined form unavailable while the pwc pool is under 20', () => {
    expect(unavailableReason(form('combined'), bankWithPwcPool(19)))
      .toBe('Needs 20 PWC questions; the bank has 19');
  });
});

describe('mock test review', () => {
  it('gives every question in the bank its question, correct answer, explanation and citations', () => {
    for (const question of allQuestions) {
      const entry = reviewEntry(question);
      expect(entry.question).toBe(question.question);
      expect(entry.correctAnswer).toBe(question.options[question.correctIndex]);
      expect(entry.correctAnswer).toEqual(expect.any(String));
      expect(entry.explanation).toBe(question.explanation);
      expect(entry.citations.map(({ reference, url }) => ({ reference, url })))
        .toEqual(question.citations.map(({ reference, url }) => ({ reference, url })));
      expect(entry.citations.length).toBeGreaterThan(0);
    }
  });

  it('keeps citations in the order the question lists them', () => {
    const multiCited = allQuestions.filter((question) => question.citations.length > 1);
    expect(multiCited.length).toBeGreaterThan(0);
    for (const question of multiCited) {
      expect(reviewEntry(question).citations.map((citation) => citation.reference))
        .toEqual(question.citations.map((citation) => citation.reference));
    }
  });
});
