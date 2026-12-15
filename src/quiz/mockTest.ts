/**
 * Mock test forms: the three real CAT structures a mock test can take
 * (see Form in CONTEXT.md and open question 1). The RMDL form never deals
 * a pwc-tagged question, the combined form is the RMDL form plus a PWC
 * add-on section, and a form whose pool is too small for one of its
 * sections is unavailable until the bank grows. No form ever deals a
 * Local waters question, pwc-tagged or not, and none counts toward a
 * section's pool. Also shapes the end-of-test review of each miss.
 */

import type { Citation, Question, Topic } from './model.ts';
import { shuffled, type RandomSource } from './selection.ts';
import type { Tag } from './tags.ts';
import { LOCAL_WATERS_AREA, topics as allTopics } from './topics.ts';

const PWC_TAG: Tag = 'pwc';

/**
 * The real CAT's time limit, as recorded under "Assessment facts (as run
 * in 2026)" in docs/rule-corrections.md. The mock test does not enforce it;
 * the result shows the time taken against it.
 */
export const REAL_TEST_MINUTES = 45;

export const isPwcQuestion = (question: Question): boolean =>
  question.tags?.includes(PWC_TAG) ?? false;

const localWatersTopicIds = new Set(
  allTopics.filter((topic) => topic.area === LOCAL_WATERS_AREA).map((topic) => topic.id),
);

/** Local waters content is real-world safety the CAT does not test. */
export const isLocalWatersQuestion = (question: Question): boolean =>
  localWatersTopicIds.has(question.topicId);

/** One section of a form, drawing from either pwc-tagged or other questions. */
export interface FormSection {
  /** True draws only pwc-tagged questions; false excludes them. */
  pwc: boolean;
  size: number;
}

export interface MockTestForm {
  id: 'rmdl' | 'pwc' | 'combined';
  name: string;
  /** Sections in the order they are sat. */
  sections: FormSection[];
}

const RMDL_SECTION: FormSection = { pwc: false, size: 50 };

export const MOCK_TEST_FORMS: readonly MockTestForm[] = [
  { id: 'rmdl', name: 'RMDL', sections: [RMDL_SECTION] },
  { id: 'pwc', name: 'PWC only', sections: [{ pwc: true, size: 40 }] },
  { id: 'combined', name: 'Combined RMDL and PWC', sections: [RMDL_SECTION, { pwc: true, size: 20 }] },
];

export const formSize = (form: MockTestForm): number =>
  form.sections.reduce((total, section) => total + section.size, 0);

const sectionPool = (section: FormSection, questions: readonly Question[]): Question[] =>
  questions.filter((question) =>
    !isLocalWatersQuestion(question) && isPwcQuestion(question) === section.pwc);

/** Why the bank cannot fill this form yet, or null when it can be sat. */
export function unavailableReason(form: MockTestForm, questions: readonly Question[]): string | null {
  for (const section of form.sections) {
    const available = sectionPool(section, questions).length;
    if (available < section.size) {
      const kind = section.pwc ? 'PWC' : 'non-PWC';
      return `Needs ${section.size} ${kind} questions; the bank has ${available}`;
    }
  }
  return null;
}

/**
 * A stratified draw across subject areas, proportional to each area's share
 * of the pool, mirroring how the real assessment spreads its questions.
 * Leftover slots are apportioned by systematic sampling from one random
 * offset, so each area gets the floor or the ceiling of its exact share
 * and exactly that share on average, whatever its place in topic order.
 */
function stratifiedDraw(
  pool: readonly Question[],
  topics: readonly Topic[],
  count: number,
  random: RandomSource,
): string[] {
  const areaByTopicId = new Map(topics.map((topic) => [topic.id, topic.area]));
  const areas = [...new Set(topics.map((topic) => topic.area))];
  const idsByArea = areas.map((area) => shuffled(
    pool
      .filter((question) => areaByTopicId.get(question.topicId) === area)
      .map((question) => question.id),
    random,
  ));
  const total = idsByArea.reduce((sum, ids) => sum + ids.length, 0);
  const offset = random();
  let cumulative = 0;
  let previousBoundary = 0;
  const picked = idsByArea.flatMap((ids) => {
    cumulative += ids.length;
    const boundary = Math.floor((count * cumulative) / total + offset);
    const share = boundary - previousBoundary;
    previousBoundary = boundary;
    return ids.slice(0, share);
  });
  return shuffled(picked, random);
}

/**
 * Deal a form: each section is drawn and shuffled on its own, then the
 * sections follow one another in order, so the combined form's PWC add-on
 * comes after its RMDL questions as on the day.
 */
export function composeForm(
  form: MockTestForm,
  questions: readonly Question[],
  topics: readonly Topic[],
  random: RandomSource,
): string[] {
  const reason = unavailableReason(form, questions);
  if (reason !== null) throw new Error(`The ${form.name} form is unavailable: ${reason}`);
  return form.sections.flatMap((section) =>
    stratifiedDraw(sectionPool(section, questions), topics, section.size, random));
}

/** What the end-of-test review shows for one missed question. */
export interface ReviewEntry {
  question: string;
  correctAnswer: string;
  explanation: string;
  /** The rules the question tests, in the order the question lists them. */
  citations: Citation[];
}

export const reviewEntry = (question: Question): ReviewEntry => ({
  question: question.question,
  correctAnswer: question.options[question.correctIndex],
  explanation: question.explanation,
  citations: question.citations,
});
