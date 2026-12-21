import { describe, expect, it } from 'vitest';
import { allQuestions } from './bank/index.ts';
import type { Citation, Question } from './model.ts';
import { topics } from './topics.ts';
import { countSentences, validateQuestion } from './validateQuestion.ts';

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

/** A valid bank question explaining itself with `explanation`. */
function explaining(explanation: string): Question {
  const question = allQuestions[0];
  return { ...question, explanation };
}

describe('countSentences', () => {
  it('counts a sentence ending at the end of the text, with or without a full stop', () => {
    expect(countSentences('Keep right.')).toBe(1);
    expect(countSentences('Keep right')).toBe(1);
    expect(countSentences('   ')).toBe(0);
  });

  it('ends a sentence at a question mark or an exclamation mark', () => {
    expect(countSentences('Is the hull taking water? Check the bilge.')).toBe(2);
    expect(countSentences('Never cross a bar alone! Log your trip.')).toBe(2);
  });

  it('ends a sentence before one that starts with a number', () => {
    expect(countSentences('Weather goes out on HF. 8176 kHz carries it.')).toBe(2);
  });

  it('does not end a sentence after No., e.g. or i.e.', () => {
    expect(countSentences('Pass the No. 7 starboard lateral beacon. Then slow down.')).toBe(2);
    expect(countSentences('Some waters, e.g. Moreton Bay, set their own limits.')).toBe(1);
    expect(countSentences('Stay in the marked channel, i.e. Canaipa Passage, after dark.')).toBe(1);
  });

  it('does not end a sentence at a decimal point', () => {
    expect(countSentences('A ship drawing 3.0 m keeps to 13 knots within 0.5 nm of the beacons. Give it room.')).toBe(2);
  });
});

describe('validateQuestion explanation length', () => {
  it('accepts an explanation of 3 sentences', () => {
    const question = explaining('Keep right in a channel. Is it narrow? Then keep well right!');
    expect(validateQuestion(question, topics)).toEqual([]);
  });

  it('rejects an explanation of 4 sentences', () => {
    const question = explaining('Keep right in a channel. Is it narrow? Then keep well right! Slow down near the No. 7 beacon.');
    expect(validateQuestion(question, topics)).toEqual([
      `${allQuestions[0].id}: explanation has 4 sentences; the authoring guide allows 1 to 3`,
    ]);
  });
});
