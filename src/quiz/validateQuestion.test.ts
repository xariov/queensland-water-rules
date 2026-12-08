import { describe, expect, it } from 'vitest';
import { allQuestions } from './bank/index.ts';
import type { Citation, Question } from './model.ts';
import { topics } from './topics.ts';
import { validateQuestion } from './validateQuestion.ts';

/** A valid bank question with its citations swapped for `citations`. */
function citing(...citations: Citation[]): Question {
  const question = allQuestions[0];
  return { ...question, citations };
}

describe('validateQuestion citations', () => {
  it('reports a citation that links to a site home page', () => {
    for (const url of ['https://www.legislation.qld.gov.au/', 'https://beacons.amsa.gov.au']) {
      const errors = validateQuestion(citing({ reference: 'An Act', url }), topics);
      expect(errors.some((error) => error.includes(`'${url}' links to a site's home page`)), url).toBe(true);
    }
  });

  it('accepts a citation that links to the cited Act itself', () => {
    const question = citing({
      reference: 'Transport Operations (Marine Safety) Act 1994, section 123 (meaning of marine incident)',
      url: 'https://www.legislation.qld.gov.au/view/whole/html/inforce/current/act-1994-014',
    });
    expect(validateQuestion(question, topics)).toEqual([]);
  });
});
