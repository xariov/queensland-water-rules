import { describe, expect, it } from 'vitest';
import { allQuestions } from './bank/index.ts';
import type { Question } from './model.ts';
import {
  composeForm, formSize, isLocalWatersQuestion, isPwcQuestion, MOCK_TEST_FORMS, type MockTestForm, reviewEntry,
  unavailableReason,
} from './mockTest.ts';
import { LOCAL_WATERS_AREA, topics } from './topics.ts';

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
const bankPwcCount = allQuestions.filter((question) => isPwcQuestion(question) && !isLocalWatersQuestion(question)).length;
const SEEDS = [1, 2, 3, 42, 2026];
const localTopicIds = topics.filter((topic) => topic.area === LOCAL_WATERS_AREA).map((topic) => topic.id);
const localQuestions = allQuestions.filter((question) => localTopicIds.includes(question.topicId));

/** A bank of the real non-PWC questions plus `pwcCount` synthetic pwc-tagged statewide ones. */
function bankWithPwcPool(pwcCount: number): Question[] {
  const template = allQuestions.find((question) => isPwcQuestion(question) && !isLocalWatersQuestion(question))!;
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

describe('mock test stratification across subject areas', () => {
  const areaByTopicId = new Map(topics.map((topic) => [topic.id, topic.area]));
  const areaOf = (id: string): string => areaByTopicId.get(questionsById.get(id)!.topicId)!;
  const rmdlPool = allQuestions.filter((question) => !isPwcQuestion(question) && !isLocalWatersQuestion(question));
  const areas = [...new Set(topics.map((topic) => topic.area))];
  /** Each area's exact share of the 50 RMDL slots, in topics.ts order. */
  const exactShares = new Map(areas.map((area) => [
    area,
    (50 * rmdlPool.filter((question) => areaByTopicId.get(question.topicId) === area).length) / rmdlPool.length,
  ]));
  const areaCounts = (ids: readonly string[]): Map<string, number> => {
    const counts = new Map(areas.map((area) => [area, 0]));
    for (const id of ids) counts.set(areaOf(id), counts.get(areaOf(id))! + 1);
    return counts;
  };

  it('gives every area the floor or the ceiling of its exact share of an RMDL form', () => {
    for (let seed = 1; seed <= 300; seed += 1) {
      const ids = composeForm(form('rmdl'), allQuestions, topics, seededRandom(seed));
      expect(ids).toHaveLength(50);
      expect(new Set(ids).size).toBe(50);
      for (const [area, count] of areaCounts(ids)) {
        const share = exactShares.get(area)!;
        expect([Math.floor(share), Math.ceil(share)], `${area} seed ${seed}`).toContain(count);
      }
    }
  });

  it('gives every area its exact share on average, including the areas listed last', () => {
    const draws = 2000;
    const totals = new Map(areas.map((area) => [area, 0]));
    for (let seed = 1; seed <= draws; seed += 1) {
      const ids = composeForm(form('rmdl'), allQuestions, topics, seededRandom(seed));
      for (const [area, count] of areaCounts(ids)) totals.set(area, totals.get(area)! + count);
    }
    // The last statewide areas used to be rounded down on every draw.
    const statewideAreas = areas.filter((area) => area !== LOCAL_WATERS_AREA);
    const lastAreas = statewideAreas.slice(-4);
    expect(lastAreas.every((area) => exactShares.get(area)! > 0)).toBe(true);
    for (const area of areas) {
      const mean = totals.get(area)! / draws;
      expect(Math.abs(mean - exactShares.get(area)!), `${area} mean ${mean}`).toBeLessThanOrEqual(0.05);
    }
  });
});

describe('mock test forms and Local waters', () => {
  /** Synthetic Local waters questions on the first region topic, pwc-tagged or not. */
  function localQuestionsFor(count: number, pwc: boolean): Question[] {
    const template = localQuestions[0];
    return Array.from({ length: count }, (_, index) => ({
      ...template, id: `synthetic-local-${pwc ? 'pwc' : 'other'}-${index}`, tags: pwc ? ['pwc'] : [],
    }));
  }

  it('has Local waters questions in the bank, some of them pwc-tagged', () => {
    expect(localQuestions.length).toBeGreaterThan(0);
    expect(localQuestions.every(isLocalWatersQuestion)).toBe(true);
    expect(localQuestions.some(isPwcQuestion)).toBe(true);
    expect(localQuestions.some((question) => !isPwcQuestion(question))).toBe(true);
  });

  it('never deals a Local waters question in any form, over many seeds', () => {
    const localIds = new Set(localQuestions.map((question) => question.id));
    for (const candidate of MOCK_TEST_FORMS) {
      for (let seed = 1; seed <= 200; seed += 1) {
        const ids = composeForm(candidate, allQuestions, topics, seededRandom(seed));
        expect(ids.filter((id) => localIds.has(id)), `${candidate.id} seed ${seed}`).toEqual([]);
      }
    }
  });

  it('does not count pwc-tagged Local waters questions toward the PWC pool', () => {
    const bank = [...bankWithPwcPool(39), ...localQuestionsFor(10, true)];
    expect(unavailableReason(form('pwc'), bank)).toBe('Needs 40 PWC questions; the bank has 39');
    expect(() => composeForm(form('pwc'), bank, topics, seededRandom(1))).toThrow(/unavailable/);
    const addOnBank = [...bankWithPwcPool(19), ...localQuestionsFor(10, true)];
    expect(unavailableReason(form('combined'), addOnBank)).toBe('Needs 20 PWC questions; the bank has 19');
  });

  it('does not count other Local waters questions toward the RMDL pool', () => {
    const statewide = allQuestions.filter((question) => !isPwcQuestion(question) && !isLocalWatersQuestion(question));
    const bank = [...statewide.slice(0, 49), ...localQuestionsFor(10, false)];
    expect(unavailableReason(form('rmdl'), bank)).toBe('Needs 50 non-PWC questions; the bank has 49');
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
