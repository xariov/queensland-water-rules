// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { allQuestions } from './bank/index.ts';
import { isLocalWatersQuestion } from './mockTest.ts';
import {
  emptyProgress, loadSession, recordAnswer, saveProgress, saveSession,
} from './progress.ts';
import type { Question } from './model.ts';
import { loadMockTestSession, MOCK_TEST_KEY } from './mockTestSession.ts';

const allIds = allQuestions.map((question) => question.id);

/**
 * Boot the quiz on a fresh page. Importing app.ts directly skips the
 * disclaimer gate in boot.ts. Booting again with the same localStorage
 * simulates a reload.
 */
async function bootApp(): Promise<void> {
  document.body.innerHTML = '<div id="app"></div>';
  vi.resetModules();
  await import('./app.ts');
}

function element<T extends HTMLElement = HTMLElement>(selector: string): T {
  const found = document.querySelector<T>(selector);
  if (found === null) throw new Error(`No element matches ${selector}`);
  return found;
}

/** The question on screen, found in the bank by its text. */
function shownQuestion(): Question {
  const text = element('#question').textContent;
  const question = allQuestions.find((candidate) => candidate.question === text);
  if (question === undefined) throw new Error(`No question is shown (heading: ${text})`);
  return question;
}

/** Answer the question on screen, right or wrong. */
function answer(correct: boolean): void {
  const { correctIndex } = shownQuestion();
  const option = [...document.querySelectorAll<HTMLButtonElement>('.option')]
    .find((button) => (Number(button.dataset.optionIndex) === correctIndex) === correct);
  if (option === undefined) throw new Error('No matching option to click');
  option.click();
}

/** Open the mock test picker and start the first form that can be sat. */
function startMockTest(): void {
  element('#mock-test').click();
  element('.form-option:not([disabled])').click();
}

/** Answer test questions until the result shows, missing the first `misses` of them. */
function finishMockTest(misses: number): string[] {
  const missed: string[] = [];
  while (element('#test-results').hidden) {
    const correct = missed.length >= misses;
    if (!correct) missed.push(shownQuestion().id);
    answer(correct);
  }
  return missed;
}

/** The text of each miss reviewed on the result screen. */
const reviewedMisses = (): string[] =>
  [...document.querySelectorAll('.test-miss-question')].map((node) => node.textContent ?? '');

// No mock test form draws Local waters questions, so these can never be
// confused with a question dealt by the test.
const localWatersIds = allQuestions.filter(isLocalWatersQuestion).map((question) => question.id);

beforeEach(() => {
  localStorage.clear();
  if (typeof window.scrollTo !== 'function') window.scrollTo = () => {};
});

describe('practice and mock test handoffs', () => {
  it('ends a running mock test when "Practice my mistakes" is chosen', async () => {
    const mistakes = localWatersIds.slice(0, 3);
    let progress = emptyProgress();
    for (const id of mistakes) progress = recordAnswer(progress, id, false);
    saveProgress(localStorage, progress);
    await bootApp();

    startMockTest();
    expect(element('#mock-test').textContent).toBe('Exit test');

    element('#browse-toggle').click();
    element('#practice-mistakes').click();

    expect(element('#mock-test').textContent).toBe('Mock test');
    expect(mistakes).toContain(shownQuestion().id);
  });

  it('resumes practice after a mock test at the question after the one just answered', async () => {
    const queue = allIds.slice(0, 10);
    saveSession(localStorage, { queue, pass: 1, filter: null });
    await bootApp();
    expect(shownQuestion().id).toBe(queue[0]);

    answer(true);
    startMockTest();
    element('#mock-test').click();

    expect(element('#mock-test').textContent).toBe('Mock test');
    expect(shownQuestion().id).toBe(queue[1]);

    // A reload agrees with what is on screen.
    await bootApp();
    expect(shownQuestion().id).toBe(queue[1]);
  });

  it('keeps the "Practice these N questions" retry across a reload', async () => {
    const practiceHead = localWatersIds[0];
    const rest = allIds.filter((id) => id !== practiceHead).slice(0, 9);
    saveSession(localStorage, { queue: [practiceHead, ...rest], pass: 1, filter: null });
    await bootApp();

    startMockTest();
    const missed = finishMockTest(2);
    const retry = [...element('#test-results').querySelectorAll('button')]
      .find((button) => button.textContent === 'Practice these 2 questions');
    if (retry === undefined) throw new Error('No retry button on the result');
    retry.click();
    expect(missed).toContain(shownQuestion().id);

    await bootApp();
    expect(missed).toContain(shownQuestion().id);
    expect([...loadSession(localStorage, allIds)!.queue].sort()).toEqual([...missed].sort());
  });
});

describe('a mock test across reloads', () => {
  it('resumes a test mid-way at the same question, and its misses still count', async () => {
    await bootApp();
    startMockTest();
    const form = element('#topic').textContent;
    const ids = loadMockTestSession(localStorage, allIds)!.ids;
    expect(shownQuestion().id).toBe(ids[0]);

    answer(false);
    answer(true);
    answer(false);
    expect(element('#stats').textContent).toBe(`Question 4 of ${ids.length}`);

    await bootApp();
    expect(element('#topic').textContent).toBe(form);
    expect(element('#stats').textContent).toBe(`Question 4 of ${ids.length}`);
    expect(element('#mock-test').textContent).toBe('Exit test');
    expect(element('#share').hidden).toBe(true);

    const remaining: string[] = [];
    while (element('#test-results').hidden) {
      remaining.push(shownQuestion().id);
      answer(true);
    }
    expect(remaining).toEqual(ids.slice(3));
    expect(element('#question').textContent).toBe(`${ids.length - 2} of ${ids.length} correct.`);
    expect(reviewedMisses()).toHaveLength(2);
  });

  it('shows the same score and review of misses after a reload on the result screen', async () => {
    await bootApp();
    startMockTest();
    finishMockTest(3);
    const score = element('#question').textContent;
    const misses = reviewedMisses();
    expect(misses).toHaveLength(3);

    await bootApp();
    expect(element('#test-results').hidden).toBe(false);
    expect(element('#question').textContent).toBe(score);
    expect(reviewedMisses()).toEqual(misses);
    expect(element('#mock-test').textContent).toBe('Mock test');
    expect(element('#share').hidden).toBe(true);
  });

  it('opens practice after a reload once the test is exited', async () => {
    await bootApp();
    startMockTest();
    answer(true);
    expect(localStorage.getItem(MOCK_TEST_KEY)).not.toBeNull();
    element('#mock-test').click();
    expect(localStorage.getItem(MOCK_TEST_KEY)).toBeNull();

    await bootApp();
    expect(element('#mock-test').textContent).toBe('Mock test');
    expect(element('#stats').textContent).toMatch(/^Mastered /);
    expect(element('#test-results').hidden).toBe(true);
  });

  it('opens practice after a reload once the result screen is left for practice', async () => {
    await bootApp();
    startMockTest();
    finishMockTest(1);
    expect(localStorage.getItem(MOCK_TEST_KEY)).not.toBeNull();
    const back = [...element('#test-results').querySelectorAll('button')]
      .find((button) => button.textContent === 'Back to practice');
    if (back === undefined) throw new Error('No way back to practice on the result');
    back.click();
    expect(localStorage.getItem(MOCK_TEST_KEY)).toBeNull();

    await bootApp();
    expect(element('#test-results').hidden).toBe(true);
    expect(element('#stats').textContent).toMatch(/^Mastered /);
  });

  it('opens a shared question link instead of a stored test, and drops the test', async () => {
    await bootApp();
    startMockTest();
    answer(true);
    expect(localStorage.getItem(MOCK_TEST_KEY)).not.toBeNull();
    const shared = localWatersIds[0];

    window.location.hash = `#q=${shared}`;
    await bootApp();
    expect(shownQuestion().id).toBe(shared);
    expect(element('#mock-test').textContent).toBe('Mock test');
    expect(localStorage.getItem(MOCK_TEST_KEY)).toBeNull();
  });
});

describe('practice of my mistakes', () => {
  /** Save progress with each of these questions answered wrong once. */
  function seedMistakes(ids: readonly string[]): void {
    let progress = emptyProgress();
    for (const id of ids) progress = recordAnswer(progress, id, false);
    saveProgress(localStorage, progress);
  }

  function startMistakesPractice(): void {
    element('#browse-toggle').click();
    element('#practice-mistakes').click();
  }

  /** A fresh question is ready to answer: feedback hidden, options enabled. */
  function expectFreshQuestion(): void {
    expect(element('#feedback').hidden).toBe(true);
    const options = [...document.querySelectorAll<HTMLButtonElement>('.option')];
    expect(options.length).toBeGreaterThan(0);
    expect(options.every((option) => !option.disabled)).toBe(true);
  }

  const toastTexts = (): string[] =>
    [...element('#toasts').children].map((toast) => toast.textContent ?? '');

  it('carries on over the whole bank once the last mistake is answered right', async () => {
    const mistake = localWatersIds[0];
    seedMistakes([mistake]);
    await bootApp();

    startMistakesPractice();
    expect(shownQuestion().id).toBe(mistake);
    expect(element('#stats').textContent).toBe('Mastered 0 of 1 selected');

    answer(true);
    expect(toastTexts()).toContain('No mistakes left');
    element('#next').click();

    expect(allIds).toContain(shownQuestion().id);
    expectFreshQuestion();
    expect(element('#stats').textContent).toMatch(new RegExp(`^Mastered \\d+ of ${allIds.length}$`));
    expect(element('#clear-pool').hidden).toBe(true);
    const mistakesButton = element<HTMLButtonElement>('#practice-mistakes');
    expect(mistakesButton.textContent).toBe('Practice my mistakes (0)');
    expect(mistakesButton.disabled).toBe(true);
  });

  it('keeps whole-bank practice after a reload once the last mistake is fixed', async () => {
    seedMistakes([localWatersIds[0]]);
    await bootApp();
    startMistakesPractice();
    answer(true);
    element('#next').click();
    const shown = shownQuestion().id;

    const saved = loadSession(localStorage, allIds);
    expect(saved).not.toBeNull();
    expect(saved!.queue.length).toBeGreaterThan(0);
    expect(saved!.filter).toBeNull();

    await bootApp();
    expect(shownQuestion().id).toBe(shown);
    expectFreshQuestion();
    expect(element('#stats').textContent).toMatch(new RegExp(`^Mastered \\d+ of ${allIds.length}$`));
    expect(element('#clear-pool').hidden).toBe(true);
  });

  it('keeps practising the remaining mistake when one of two is fixed', async () => {
    const mistakes = localWatersIds.slice(0, 2);
    seedMistakes(mistakes);
    await bootApp();

    startMistakesPractice();
    const first = shownQuestion().id;
    expect(mistakes).toContain(first);
    answer(true);
    expect(toastTexts()).not.toContain('No mistakes left');
    element('#next').click();

    expect(shownQuestion().id).toBe(mistakes.find((id) => id !== first));
    expectFreshQuestion();
    expect(element('#stats').textContent).toBe('Mastered 0 of 1 selected');
    expect(element('#clear-pool').hidden).toBe(false);
    expect(element('#practice-mistakes').textContent).toBe('Practice my mistakes (1)');
    expect(loadSession(localStorage, allIds)!.filter).toEqual({ tags: [], search: '', mistakesOnly: true });
  });

  it('drops a stored lesson topic that selects nothing and carries on over the whole bank', async () => {
    const queued = localWatersIds[0];
    saveSession(localStorage, { queue: [queued], pass: 1, filter: { tags: [], search: '', topicId: 'no-such-topic' } });
    await bootApp();
    expect(shownQuestion().id).toBe(queued);

    answer(true);
    expect(toastTexts()).not.toContain('No mistakes left');
    element('#next').click();

    expect(allIds).toContain(shownQuestion().id);
    expectFreshQuestion();
    expect(element('#clear-pool').hidden).toBe(true);
    const saved = loadSession(localStorage, allIds)!;
    expect(saved.queue.length).toBeGreaterThan(0);
    expect(saved.filter).toBeNull();
  });
});
