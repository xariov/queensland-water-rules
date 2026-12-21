/**
 * Structural validation for quiz content. The generation pipeline (and for
 * now, hand authoring) must produce questions that pass these checks before
 * they can ship; anything unanchored to a rule citation is rejected.
 */

import { validateScene } from '../scene/validate.ts';
import type { Question, Topic } from './model.ts';

/**
 * Whether a citation URL has an empty path, so it lands on a site's home
 * page and the reader cannot check the rule it names.
 */
function isSiteHomePage(url: string): boolean {
  try {
    return new URL(url).pathname === '/';
  } catch {
    return false;
  }
}

/** The most sentences the authoring guide allows in an explanation. */
export const MAX_EXPLANATION_SENTENCES = 3;

/**
 * Abbreviations whose full stop can come before a capital or a number
 * without ending a sentence, as in "the No. 7 starboard lateral beacon".
 * `No` is the only one the bank uses; the rest are common in prose.
 */
const ABBREVIATIONS = new Set(['No', 'e.g', 'i.e', 'vs']);

/**
 * The number of sentences in `text`. A sentence ends at `.`, `?` or `!`
 * followed by whitespace and then a capital letter or a digit (as in
 * "8176 kHz carries HF weather broadcasts"), or at the end of the text.
 * A full stop after an abbreviation such as `No.` or `e.g.` does not end
 * one, and a decimal such as `0.5 nm` never does, since no space follows
 * its point.
 */
export function countSentences(text: string): number {
  const trimmed = text.trim();
  if (trimmed === '') return 0;
  let count = 1;
  for (const match of trimmed.matchAll(/([A-Za-z.]*)([.?!])\s+(?=[A-Z0-9])/g)) {
    const [, word, punctuation] = match;
    if (punctuation === '.' && ABBREVIATIONS.has(word)) continue;
    count += 1;
  }
  return count;
}

export function validateQuestion(question: Question, topics: Topic[]): string[] {
  const errors: string[] = [];
  const report = (message: string): void => {
    errors.push(`${question.id}: ${message}`);
  };

  if (!topics.some((topic) => topic.id === question.topicId)) {
    report(`unknown topic '${question.topicId}'`);
  }
  // The app answers from the keyboard with keys 1 to 4, and the CAT is
  // multiple choice, so every question offers 3 or 4 options.
  if (question.options.length < 3 || question.options.length > 4) {
    report('needs 3 or 4 options');
  }
  // A repeated option lets the learner pick the correct text and still be
  // marked wrong.
  const seenOptions = new Set<string>();
  for (const option of question.options) {
    const normalized = option.trim().toLowerCase();
    if (seenOptions.has(normalized)) {
      report(`option repeats another option: '${option.trim().slice(0, 40)}'`);
    }
    seenOptions.add(normalized);
  }
  if (question.correctIndex < 0 || question.correctIndex >= question.options.length) {
    report(`correctIndex ${question.correctIndex} out of range`);
  }
  if (question.question.trim() === '') report('question text is empty');
  if (question.explanation.trim() === '') report('explanation is empty');
  const sentences = countSentences(question.explanation);
  if (sentences > MAX_EXPLANATION_SENTENCES) {
    report(`explanation has ${sentences} sentences; the authoring guide allows 1 to ${MAX_EXPLANATION_SENTENCES}`);
  }
  // Options must lead with substantive text: a leading vessel label reads
  // like a broken multiple-choice letter once the options are shuffled.
  for (const option of question.options) {
    if (/^(Vessel |Boat |Skipper )?[A-D]( - |\. |, )/.test(option)) {
      report(`option leads with a vessel label: '${option.slice(0, 40)}'`);
    }
    if (!/[.?!]$/.test(option.trim())) {
      report(`option must end with a full stop: '${option.slice(0, 40)}'`);
    }
  }
  if (question.citations.length === 0) {
    report('every question must cite at least one rule or guidance source');
  }
  for (const citation of question.citations) {
    if (citation.reference.trim() === '') report('citation reference is empty');
    if (!citation.url.startsWith('https://')) {
      report(`citation url '${citation.url}' is not https`);
    }
    if (isSiteHomePage(citation.url)) {
      report(`citation url '${citation.url}' links to a site's home page, not the rule it cites`);
    }
  }
  if (question.scene.id !== question.id) {
    report(`scene id '${question.scene.id}' does not match question id`);
  }
  errors.push(...validateScene(question.scene));
  return errors;
}

export function validateBank(questions: Question[], topics: Topic[]): string[] {
  const errors: string[] = [];
  const seenIds = new Set<string>();
  for (const question of questions) {
    if (seenIds.has(question.id)) errors.push(`duplicate question id '${question.id}'`);
    seenIds.add(question.id);
    errors.push(...validateQuestion(question, topics));
  }
  for (const topic of topics) {
    const count = questions.filter((question) => question.topicId === topic.id).length;
    if (count < 2) {
      errors.push(`topic '${topic.id}' has only ${count} question(s); minimum is 2`);
    }
  }
  return errors;
}
