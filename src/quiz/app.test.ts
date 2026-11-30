// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { allQuestions } from './bank/index.ts';
import { isLocalWatersQuestion } from './mockTest.ts';
import {
  emptyProgress, loadSession, recordAnswer, saveProgress, saveSession,
} from './progress.ts';
import type { Question } from './model.ts';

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
    const missed: string[] = [];
    while (element('#test-results').hidden) {
      const correct = missed.length >= 2;
      if (!correct) missed.push(shownQuestion().id);
      answer(correct);
    }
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
