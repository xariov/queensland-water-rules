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

/** A valid bank question offering `options`, the first one correct. */
function offering(...options: string[]): Question {
  const question = allQuestions[0];
  return { ...question, options, correctIndex: 0 };
}

describe('validateQuestion options', () => {
  it('rejects a question with 2 options', () => {
    const errors = validateQuestion(offering('Keep right.', 'Keep left.'), topics);
    expect(errors).toContain(`${allQuestions[0].id}: needs 3 or 4 options`);
  });

  it('rejects a question with 5 options', () => {
    const question = offering('Keep right.', 'Keep left.', 'Stop.', 'Speed up.', 'Sound five short blasts.');
    expect(validateQuestion(question, topics)).toContain(`${allQuestions[0].id}: needs 3 or 4 options`);
  });

  it('rejects options that repeat each other, ignoring case and surrounding spaces', () => {
    const errors = validateQuestion(offering('Keep right.', '  keep RIGHT. ', 'Keep left.'), topics);
    expect(errors).toEqual([`${allQuestions[0].id}: option repeats another option: 'keep RIGHT.'`]);
  });

  it('accepts a question with 3 distinct options', () => {
    expect(validateQuestion(offering('Keep right.', 'Keep left.', 'Stop.'), topics)).toEqual([]);
  });

  it('accepts a question with 4 distinct options', () => {
    expect(validateQuestion(offering('Keep right.', 'Keep left.', 'Stop.', 'Speed up.'), topics)).toEqual([]);
  });
});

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
