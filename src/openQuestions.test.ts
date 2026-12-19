import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { allQuestions } from './quiz/bank/index.ts';

const openQuestions = readFileSync(new URL('../docs/open-questions.md', import.meta.url), 'utf8');

// Question 3 runs from its own heading up to question 4's. The doc wraps
// sentences across lines, so whitespace is collapsed before matching.
const start = openQuestions.indexOf('3. **Water limits geography.**');
const end = openQuestions.indexOf('4. **', start);
const waterLimitsGeography = openQuestions.slice(start, end).replace(/\s+/g, ' ');

const CURRENT_COUNTS =
  /Today the bank holds (\d+) Moreton Bay and Brisbane questions, (\d+) Gold Coast questions and (\d+) Sunshine Coast questions\./;

const questionsIn = (topicId: string): number =>
  allQuestions.filter((question) => question.topicId === topicId).length;

describe('open-questions.md question 3 Local waters counts', () => {
  it('finds question 3', () => {
    expect(start).toBeGreaterThanOrEqual(0);
    expect(end).toBeGreaterThan(start);
  });

  it('makes no "now has N questions" claim, which goes stale as regions grow', () => {
    expect(waterLimitsGeography).not.toMatch(/\bnow has \d+ questions\b/);
  });

  it('ends with each region count matching the bank', () => {
    const match = waterLimitsGeography.match(CURRENT_COUNTS);
    expect(match, 'the "Today the bank holds ..." sentence').not.toBeNull();
    const [sentence = '', moretonBayBrisbane, goldCoast, sunshineCoast] = match ?? [];
    expect(waterLimitsGeography.trimEnd().endsWith(sentence), 'the counts close question 3').toBe(true);
    expect(Number(moretonBayBrisbane), 'Moreton Bay and Brisbane').toBe(questionsIn('local-moreton-bay-brisbane'));
    expect(Number(goldCoast), 'Gold Coast').toBe(questionsIn('local-gold-coast'));
    expect(Number(sunshineCoast), 'Sunshine Coast').toBe(questionsIn('local-sunshine-coast'));
  });
});
