// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { allQuestions } from './bank/index.ts';
import { repositoryUrl } from './config.ts';
import { filterQuestions, type QuestionFilter } from './filter.ts';
import { formSize, isLocalWatersQuestion, MOCK_TEST_FORMS, type MockTestForm } from './mockTest.ts';
import {
  emptyProgress, loadProgress, loadSession, masteredCount, PROGRESS_KEY, recordAnswer, saveProgress, saveSession,
  saveStudied, SESSION_KEY, STUDY_KEY,
} from './progress.ts';
import type { Question } from './model.ts';
import { loadMockTestSession, MOCK_TEST_KEY } from './mockTestSession.ts';
import { PRACTICAL_DAY } from './practicalDay.ts';
import { shareUrl } from './shareLink.ts';
import { STUDY_PATH } from './studyPath.ts';
import { LOCAL_WATERS_AREA, topics } from './topics.ts';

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

/** The most answers any form takes, so a test that never ends fails instead of hanging. */
const longestFormSize = Math.max(...MOCK_TEST_FORMS.map(formSize));

/** Answer test questions until the result shows, missing the first `misses` of them. */
function finishMockTest(misses: number): string[] {
  const missed: string[] = [];
  for (let answered = 0; element('#test-results').hidden; answered += 1) {
    if (answered === longestFormSize) throw new Error(`No mock test result after ${answered} answers`);
    const correct = missed.length >= misses;
    if (!correct) missed.push(shownQuestion().id);
    answer(correct);
  }
  return missed;
}

/** Click the button on the mock test result with this label. */
function clickResultButton(label: string): void {
  const button = [...element('#test-results').querySelectorAll('button')]
    .find((candidate) => candidate.textContent === label);
  if (button === undefined) throw new Error(`No "${label}" button on the result`);
  button.click();
}

/** The text of each toast on screen. */
const toastTexts = (): string[] =>
  [...element('#toasts').children].map((toast) => toast.textContent ?? '');

/** The text of each miss reviewed on the result screen. */
const reviewedMisses = (): string[] =>
  [...document.querySelectorAll('.test-miss-question')].map((node) => node.textContent ?? '');

/** The text of each node matching this selector, in page order. */
const texts = (selector: string, within: ParentNode = document): string[] =>
  [...within.querySelectorAll(selector)].map((node) => node.textContent ?? '');

/** The panels opened from the header, each with the button that toggles it. */
const headerPanels = [
  { panel: '#study', toggle: '#study-toggle' },
  { panel: '#browse', toggle: '#browse-toggle' },
  { panel: '#awards', toggle: '#awards-toggle' },
  { panel: '#practical', toggle: '#practical-toggle' },
  { panel: '#mock-picker', toggle: '#mock-test' },
];

/**
 * Open each other header panel in turn, then this one from its toggle,
 * which must leave it showing and every other panel hidden.
 */
function expectOpeningHidesOtherPanels(panel: string): void {
  const own = headerPanels.find((candidate) => candidate.panel === panel);
  if (own === undefined) throw new Error(`No header panel ${panel}`);
  const others = headerPanels.filter((candidate) => candidate !== own);
  for (const other of others) {
    if (element(other.panel).hidden) element(other.toggle).click();
    expect(element(other.panel).hidden).toBe(false);

    element(own.toggle).click();

    expect(element(panel).hidden).toBe(false);
    for (const hidden of others) expect(element(hidden.panel).hidden).toBe(true);
  }
}

/** Boot into whole-bank practice on this queue. */
async function bootQueue(queue: readonly string[] = allIds.slice(0, 10)): Promise<void> {
  saveSession(localStorage, { queue: [...queue], pass: 1, filter: null });
  await bootApp();
}

/** Every key and value in localStorage. */
function storedEntries(): Record<string, string | null> {
  const entries: Record<string, string | null> = {};
  for (let index = 0; index < localStorage.length; index += 1) {
    const key = localStorage.key(index)!;
    entries[key] = localStorage.getItem(key);
  }
  return entries;
}

/** Let pending promise callbacks run. */
const settle = (): Promise<void> => new Promise((resolve) => { setTimeout(resolve, 0); });

// No mock test form draws Local waters questions, so these can never be
// confused with a question dealt by the test.
const localWatersIds = allQuestions.filter(isLocalWatersQuestion).map((question) => question.id);
/** Every question a mock test form can deal from. */
const statewideIds = allIds.filter((id) => !localWatersIds.includes(id));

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

describe('practice after a mock test masters questions', () => {
  /** Save progress with every question answered right once, so one more right answer masters it. */
  function seedOneRightAnswerEach(): void {
    let progress = emptyProgress();
    for (const id of allIds) progress = recordAnswer(progress, id, true);
    saveProgress(localStorage, progress);
  }

  /** The ids the stored mock test deals, in order. */
  const storedTestIds = (): string[] => loadMockTestSession(localStorage, allIds)!.ids;

  it('never deals a question again once a mock test has mastered it', async () => {
    seedOneRightAnswerEach();
    const practiceHead = localWatersIds[0];
    await bootQueue([practiceHead, ...statewideIds]);

    startMockTest();
    const testIds = storedTestIds();
    finishMockTest(0);
    clickResultButton('Back to practice');
    expect(shownQuestion().id).toBe(practiceHead);
    answer(true);
    element('#next').click();

    expect(testIds).not.toContain(shownQuestion().id);
    expect(loadSession(localStorage, allIds)!.queue.filter((id) => testIds.includes(id))).toEqual([]);

    await bootApp();
    expect(testIds).not.toContain(shownQuestion().id);
  });

  it('keeps the waiting questions a mock test did not master in their order, misses included', async () => {
    seedOneRightAnswerEach();
    const queue = [localWatersIds[0], ...statewideIds];
    await bootQueue(queue);

    startMockTest();
    const testIds = storedTestIds();
    const missed = finishMockTest(3);
    const mastered = testIds.filter((id) => !missed.includes(id));
    const waiting = queue.filter((id) => !mastered.includes(id));
    expect(missed.every((id) => waiting.includes(id))).toBe(true);
    expect(loadSession(localStorage, allIds)!.queue).toEqual(waiting);

    clickResultButton('Back to practice');
    expect(shownQuestion().id).toBe(waiting[0]);
    expect(loadSession(localStorage, allIds)!.queue).toEqual(waiting);
  });

  it('keeps a question mastered before a reload mid-test out of practice once the test is exited', async () => {
    seedOneRightAnswerEach();
    await bootQueue(statewideIds);

    startMockTest();
    const mastered = storedTestIds().slice(0, 2);
    answer(true);
    answer(true);
    await bootApp();
    element('#mock-test').click();

    expect(mastered).not.toContain(shownQuestion().id);
    const queue = loadSession(localStorage, allIds)!.queue;
    expect(queue.filter((id) => mastered.includes(id))).toEqual([]);
    expect(queue).toEqual(statewideIds.filter((id) => !mastered.includes(id)));
  });

  /** How many bank questions carry this tag. */
  const taggedCount = (tag: string): number =>
    allQuestions.filter((question) => question.tags?.includes(tag)).length;

  it.each([
    {
      selection: 'a lesson topic',
      filterFor: (question: Question): QuestionFilter => ({ tags: [], search: '', topicId: question.topicId }),
    },
    {
      selection: 'a Browse selection',
      filterFor: (question: Question): QuestionFilter =>
        ({ tags: [question.tags!.find((tag) => taggedCount(tag) >= 3)!], search: '' }),
    },
  ])('starts a fresh pass over $selection once a mock test masters every waiting question', async ({ filterFor }) => {
    await bootApp();
    startMockTest();
    const question = storedTestIds()
      .map((id) => allQuestions.find((candidate) => candidate.id === id)!)
      .find((candidate) => (candidate.tags ?? []).some((tag) => taggedCount(tag) >= 3));
    if (question === undefined) throw new Error('The test deals no question with a widely used tag');
    const filter = filterFor(question);
    saveProgress(localStorage, recordAnswer(emptyProgress(), question.id, true));
    saveSession(localStorage, { queue: [question.id], pass: 1, filter });

    // The reload resumes the test with only this question waiting in practice.
    await bootApp();
    finishMockTest(0);
    clickResultButton('Back to practice');

    const selection = filterQuestions(allQuestions, filter, topics).map((candidate) => candidate.id);
    expect(selection).toContain(shownQuestion().id);
    expect(shownQuestion().id).not.toBe(question.id);
    expect(element('#stats').textContent).toBe(`Mastered 1 of ${selection.length} selected`);
    expect(element('#clear-pool').hidden).toBe(false);
    expect(loadSession(localStorage, allIds)!.filter).toEqual(filter);
  });
});

describe('questions added to the bank since the session was saved', () => {
  const [first, second, third, added] = allIds;
  const bankBefore = (...missing: string[]): string[] => allIds.filter((id) => !missing.includes(id));

  it('deals a new question straight after the current one', async () => {
    saveSession(localStorage, { queue: [first, second, third], pass: 1, filter: null, bankIds: bankBefore(added) });
    await bootApp();
    expect(shownQuestion().id).toBe(first);
    expect(loadSession(localStorage, allIds)).toEqual({
      queue: [first, added, second, third], pass: 1, filter: null, bankIds: allIds,
    });

    answer(true);
    element('#next').click();
    expect(shownQuestion().id).toBe(added);
  });

  it('restores a session saved without the bank ids exactly as it was', async () => {
    saveSession(localStorage, { queue: [first, second, third], pass: 1, filter: null });
    await bootApp();
    expect(shownQuestion().id).toBe(first);
    expect(loadSession(localStorage, allIds)!.queue).toEqual([first, second, third]);

    answer(true);
    element('#next').click();
    expect(shownQuestion().id).toBe(second);
  });

  it('adds to lesson topic practice only the new questions in that topic', async () => {
    const topicId = allQuestions.find((question) => allQuestions
      .filter((candidate) => candidate.topicId === question.topicId).length >= 3)!.topicId;
    const [current, next, newInTopic] = allQuestions
      .filter((question) => question.topicId === topicId).map((question) => question.id);
    const newElsewhere = allQuestions.find((question) => question.topicId !== topicId)!.id;
    const filter = { tags: [], search: '', topicId };
    saveSession(localStorage, {
      queue: [current, next], pass: 1, filter, bankIds: bankBefore(newInTopic, newElsewhere),
    });
    await bootApp();

    expect(shownQuestion().id).toBe(current);
    expect(loadSession(localStorage, allIds)!.queue).toEqual([current, newInTopic, next]);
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

describe('sitting a mock test', () => {
  const rmdl = MOCK_TEST_FORMS.find((form) => form.id === 'rmdl')!;
  const rmdlSize = formSize(rmdl);

  /** The options in the mock test form picker, in page order. */
  const formOptions = (): HTMLButtonElement[] =>
    [...element('#mock-picker').querySelectorAll<HTMLButtonElement>('.form-option')];

  /** Open the form picker and start this form by clicking its option. */
  function startForm(form: MockTestForm): void {
    element('#mock-test').click();
    const option = formOptions().find((button) => texts('.form-name', button).join('') === form.name);
    if (option === undefined) throw new Error(`No "${form.name}" option in the picker`);
    option.click();
  }

  function bankQuestion(id: string): Question {
    const question = allQuestions.find((candidate) => candidate.id === id);
    if (question === undefined) throw new Error(`No question ${id} in the bank`);
    return question;
  }

  it('offers every form in the picker with its size, none of them unavailable', async () => {
    await bootApp();
    element('#mock-test').click();

    expect(element('#mock-picker').hidden).toBe(false);
    const shown = formOptions().map((option) => ({
      name: texts('.form-name', option),
      detail: texts('.form-detail', option),
      disabled: option.disabled,
      reasons: texts('.form-reason', option),
    }));
    // The real bank fills every form, so none is shown as unavailable.
    expect(shown).toEqual(MOCK_TEST_FORMS.map((form) => ({
      name: [form.name],
      detail: [`${formSize(form)} questions`],
      disabled: false,
      reasons: [],
    })));
  });

  it('gives no feedback after an answer, right or wrong, until the test is over', async () => {
    // Every question already answered right once, so a right answer in the
    // test masters it: in practice that would toast the "First steps" award.
    let progress = emptyProgress();
    for (const id of allIds) progress = recordAnswer(progress, id, true);
    saveProgress(localStorage, progress);
    await bootApp();
    startForm(rmdl);

    const shown: Question[] = [];
    [true, false, false, true, true, false, true, false].forEach((correct, index) => {
      answer(correct);

      shown.push(shownQuestion());
      expect(element('#feedback').hidden).toBe(true);
      expect(document.querySelectorAll('.option.correct, .option.wrong')).toHaveLength(0);
      expect(element('#tags').childNodes).toHaveLength(0);
      expect(element('#toasts').children).toHaveLength(0);
      expect(element('#share').hidden).toBe(true);
      expect(element('#topic').textContent).toBe(`Mock test - ${rmdl.name}`);
      expect(element('#stats').textContent).toBe(`Question ${index + 2} of ${rmdlSize}`);
    });
    // Practice would show tag chips for these, so the empty #tags above counts.
    expect(shown.some((question) => (question.tags ?? []).length > 0)).toBe(true);
  });

  it('reviews each miss in the order missed, with its answer, explanation and linked citations', async () => {
    await bootApp();
    startForm(rmdl);
    const missed = finishMockTest(3);

    expect(element('#question').textContent).toBe(`${rmdlSize - 3} of ${rmdlSize} correct.`);
    expect(element('.test-note').textContent).toContain('The real BoatSafe assessment requires every answer correct');
    const reviewed = [...element('.test-misses').children].map((item) => ({
      question: texts('.test-miss-question', item),
      answer: texts('.test-miss-answer', item),
      explanation: texts('.test-miss-explanation', item),
      citations: [...item.querySelectorAll('.citations a')].map((link) => ({
        reference: link.textContent,
        url: link.getAttribute('href'),
        target: link.getAttribute('target'),
      })),
    }));
    expect(reviewed).toEqual(missed.map(bankQuestion).map((question) => ({
      question: [question.question],
      answer: [`Correct answer: ${question.options[question.correctIndex]}`],
      explanation: [question.explanation],
      citations: question.citations.map((citation) =>
        ({ reference: citation.reference, url: citation.url, target: '_blank' })),
    })));
  });

  it('says a perfect score would have passed, with no misses to review or practise', async () => {
    await bootApp();
    startForm(rmdl);
    finishMockTest(0);

    expect(element('#question').textContent)
      .toBe(`${rmdlSize} of ${rmdlSize} correct. You would have passed this one.`);
    expect(document.querySelector('.test-misses')).toBeNull();
    const buttons = texts('button', element('#test-results'));
    expect(buttons.filter((label) => label.startsWith('Practice these'))).toEqual([]);
    expect(buttons).toContain('Back to practice');
  });
});

describe('the time a mock test took', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  /** Start a mock test with the clock at `started`, then finish it `elapsed` milliseconds later. */
  function sitMockTest(started: number, elapsed: number): void {
    const clock = vi.spyOn(Date, 'now').mockReturnValue(started);
    startMockTest();
    clock.mockReturnValue(started + elapsed);
    finishMockTest(0);
  }

  it('shows the minutes taken, rounded up, against the real limit, right after the note', async () => {
    await bootApp();
    sitMockTest(Date.now(), 12.5 * 60_000);

    expect(element('.test-time').textContent).toBe('Took 13 minutes. The real test allows 45 minutes.');
    expect(element('.test-note').nextElementSibling).toBe(element('.test-time'));
  });

  it('says 1 minute for a test finished in under a minute', async () => {
    await bootApp();
    sitMockTest(Date.now(), 20_000);

    expect(element('.test-time').textContent).toBe('Took 1 minute. The real test allows 45 minutes.');
  });

  it('shows the same time after a reload on the result screen', async () => {
    await bootApp();
    sitMockTest(Date.now(), 12.5 * 60_000);
    vi.restoreAllMocks();

    await bootApp();
    expect(element('#test-results').hidden).toBe(false);
    expect(element('.test-time').textContent).toBe('Took 13 minutes. The real test allows 45 minutes.');
  });

  it('shows no time for a finished test stored without times', async () => {
    await bootApp();
    startMockTest();
    finishMockTest(0);
    const stored = JSON.parse(localStorage.getItem(MOCK_TEST_KEY)!) as Record<string, unknown>;
    delete stored.startedAt;
    delete stored.finishedAt;
    localStorage.setItem(MOCK_TEST_KEY, JSON.stringify(stored));

    await bootApp();
    expect(element('#test-results').hidden).toBe(false);
    expect(element('.test-note').textContent).toContain('The real BoatSafe assessment requires every answer correct');
    expect(document.querySelector('.test-time')).toBeNull();
  });

  it('shows no time while the test is being sat', async () => {
    const started = Date.now();
    const clock = vi.spyOn(Date, 'now').mockReturnValue(started);
    await bootApp();
    startMockTest();
    const total = loadMockTestSession(localStorage, allIds)!.ids.length;

    clock.mockReturnValue(started + 10 * 60_000);
    answer(true);
    answer(false);
    answer(true);
    expect(element('#stats').textContent).toBe(`Question 4 of ${total}`);
    expect(document.querySelector('.test-time')).toBeNull();
  });
});

describe('keyboard shortcuts', () => {
  // Questions with four options, so each of the keys 1-4 has one to choose.
  const fourOptionIds = allQuestions
    .filter((question) => question.options.length === 4)
    .map((question) => question.id);

  /** Boot into practice on these questions, past the first-visit study path. */
  async function bootPractice(queue: string[] = fourOptionIds.slice(0, 10)): Promise<void> {
    saveSession(localStorage, { queue, pass: 1, filter: null });
    await bootApp();
  }

  /** Press a key with focus on this element, returning the event it fired. */
  function pressKey(target: HTMLElement, key: string): KeyboardEvent {
    target.focus();
    const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
    target.dispatchEvent(event);
    return event;
  }

  it('leaves Enter to a focused mock test form option while feedback shows', async () => {
    await bootPractice();
    answer(true);
    const answered = shownQuestion().id;
    element('#mock-test').click();

    const event = pressKey(element('.form-option:not([disabled])'), 'Enter');

    expect(event.defaultPrevented).toBe(false);
    expect(shownQuestion().id).toBe(answered);
    expect(element('#feedback').hidden).toBe(false);
  });

  it('leaves Enter to the focused "Flag this question" link while feedback shows', async () => {
    await bootPractice();
    answer(false);
    const answered = shownQuestion().id;
    expect(element('#flag').hidden).toBe(false);

    const event = pressKey(element('#flag'), 'Enter');

    expect(event.defaultPrevented).toBe(false);
    expect(shownQuestion().id).toBe(answered);
    expect(element('#feedback').hidden).toBe(false);
  });

  it('advances on Enter from the Next question button or the page body', async () => {
    const queue = fourOptionIds.slice(0, 10);
    await bootPractice(queue);

    answer(true);
    expect(pressKey(element('#next'), 'Enter').defaultPrevented).toBe(true);
    expect(shownQuestion().id).toBe(queue[1]);
    expect(element('#feedback').hidden).toBe(true);

    answer(true);
    expect(pressKey(document.body, 'Enter').defaultPrevented).toBe(true);
    expect(shownQuestion().id).toBe(queue[2]);
    expect(element('#feedback').hidden).toBe(true);
  });

  it('answers with the keys 1-4 in display order when focus is on the page body', async () => {
    await bootPractice();
    for (const key of ['1', '2', '3', '4']) {
      const question = shownQuestion();
      const chosen = document.querySelectorAll<HTMLButtonElement>('.option')[Number(key) - 1];
      const right = Number(chosen.dataset.optionIndex) === question.correctIndex;

      pressKey(document.body, key);

      expect(shownQuestion().id).toBe(question.id);
      expect(element('#feedback').hidden).toBe(false);
      expect(element('#verdict').textContent).toBe(right ? 'Correct' : 'Not quite');
      expect(chosen.classList.contains(right ? 'correct' : 'wrong')).toBe(true);
      pressKey(document.body, 'Enter');
    }
  });
});

describe('award toasts', () => {
  const goldCoastIds = allQuestions
    .filter((question) => question.tags?.includes('gold coast'))
    .map((question) => question.id);

  it('shows no award toast when a wrong answer drops a held award to a lower tier', async () => {
    let progress = emptyProgress();
    for (const id of [...goldCoastIds, ...goldCoastIds]) progress = recordAnswer(progress, id, true);
    saveProgress(localStorage, progress);
    const rest = allIds.filter((id) => !goldCoastIds.includes(id)).slice(0, 9);
    saveSession(localStorage, { queue: [goldCoastIds[0], ...rest], pass: 1, filter: null });
    await bootApp();
    expect(shownQuestion().id).toBe(goldCoastIds[0]);

    answer(false);
    expect(element('#verdict').textContent).toBe('Not quite');
    expect(toastTexts().filter((text) => text.startsWith('Award earned'))).toEqual([]);
  });

  it('still toasts an award earned by a right answer', async () => {
    const [first, ...rest] = allIds.slice(0, 10);
    saveProgress(localStorage, recordAnswer(emptyProgress(), first, true));
    saveSession(localStorage, { queue: [first, ...rest], pass: 1, filter: null });
    await bootApp();
    expect(shownQuestion().id).toBe(first);

    answer(true);
    expect(toastTexts()).toContain('Award earned: First steps');
  });
});

describe('practice of my mistakes', () => {
  /** Save progress with each of these questions answered wrong once. */
  function seedMistakes(ids: readonly string[]): void {
    let progress = emptyProgress();
    for (const id of ids) progress = recordAnswer(progress, id, false);
    saveProgress(localStorage, progress);
  }

  /** Save progress with each question's answers recorded in order (true for right). */
  function seedAnswers(answers: Record<string, readonly boolean[]>): void {
    let progress = emptyProgress();
    for (const [id, results] of Object.entries(answers)) {
      for (const correct of results) progress = recordAnswer(progress, id, correct);
    }
    saveProgress(localStorage, progress);
  }

  /** Missed three times, then right twice: Mastered, though missed more often than right. */
  const masteredAfterMisses = [false, false, false, true, true];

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

  it('does not count a question mastered after earlier misses as a mistake', async () => {
    seedAnswers({ [localWatersIds[0]]: masteredAfterMisses });
    await bootApp();

    const mistakesButton = element<HTMLButtonElement>('#practice-mistakes');
    expect(mistakesButton.textContent).toBe('Practice my mistakes (0)');
    expect(mistakesButton.disabled).toBe(true);
  });

  it('practises only the unmastered mistake when another was mastered after misses', async () => {
    const [mastered, mistake] = localWatersIds;
    seedAnswers({ [mastered]: masteredAfterMisses, [mistake]: [false] });
    await bootApp();

    startMistakesPractice();
    expect(shownQuestion().id).toBe(mistake);
    expect(element('#stats').textContent).toBe('Mastered 0 of 1 selected');

    answer(true);
    expect(toastTexts()).toContain('No mistakes left');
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

describe('the study path', () => {
  const firstLesson = STUDY_PATH[0];
  const lastIndex = STUDY_PATH.length - 1;

  function topicTitle(topicId: string): string {
    const topic = topics.find((candidate) => candidate.id === topicId);
    if (topic === undefined) throw new Error(`No topic ${topicId}`);
    return topic.title;
  }

  const questionCount = (topicId: string): number =>
    allQuestions.filter((question) => question.topicId === topicId).length;

  /** The topics stored under STUDY_KEY, or null when nothing is stored. */
  function storedStudied(): string[] | null {
    const raw = localStorage.getItem(STUDY_KEY);
    return raw === null ? null : (JSON.parse(raw) as { studied: string[] }).studied;
  }

  /** The button in the study panel with exactly this label. */
  function studyButton(label: string): HTMLButtonElement {
    const found = [...element('#study').querySelectorAll<HTMLButtonElement>('button')]
      .find((button) => button.textContent === label);
    if (found === undefined) throw new Error(`No "${label}" button in the study panel`);
    return found;
  }

  const studyStatus = (): string => element('#study .study-status').textContent ?? '';
  const nextLessonLabel = (): string => element('#study .study-continue').textContent ?? '';
  const keyPointText = (): string => element('#study .key-point-text').textContent ?? '';

  /** Open the lesson at this place on the path from the list of lessons. */
  function openFromList(index: number): void {
    element<HTMLButtonElement>(`#study .lesson-list li:nth-child(${index + 1}) .lesson-option`).click();
  }

  /** Step from the open lesson's first key point to its last. */
  function readToLastPoint(index: number): void {
    const { points } = STUDY_PATH[index];
    for (let point = 1; point < points.length; point += 1) {
      studyButton('Next key point').click();
      expect(keyPointText()).toBe(points[point].text);
    }
  }

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('opens on a first visit with the first lesson up next', async () => {
    await bootApp();

    expect(element('#study').hidden).toBe(false);
    expect(element('#study h2').textContent).toBe('Study path');
    expect(studyStatus()).toBe(`Studied 0 of ${STUDY_PATH.length} lessons`);
    expect(nextLessonLabel()).toBe(`Next lesson: ${topicTitle(firstLesson.topicId)}`);
  });

  it('does not open on boot once a question has been answered', async () => {
    await bootApp();
    answer(true);

    await bootApp();
    expect(element('#study').hidden).toBe(true);
  });

  it('does not open on boot once a lesson is studied', async () => {
    saveStudied(localStorage, [STUDY_PATH[lastIndex].topicId]);
    await bootApp();
    expect(element('#study').hidden).toBe(true);
  });

  it('does not open on boot for a shared question link', async () => {
    const shared = localWatersIds[0];
    window.location.hash = `#q=${shared}`;
    await bootApp();
    expect(element('#study').hidden).toBe(true);
    expect(shownQuestion().id).toBe(shared);
  });

  it('does not open on boot when a mock test is stored', async () => {
    await bootApp();
    startMockTest();
    expect(localStorage.getItem(MOCK_TEST_KEY)).not.toBeNull();

    await bootApp();
    expect(element('#study').hidden).toBe(true);
    expect(element('#mock-test').textContent).toBe('Exit test');
  });

  it('marks a lesson studied at its last key point, with no practice needed', async () => {
    await bootApp();
    element('.study-continue').click();

    const { points } = firstLesson;
    expect(element('#study h2').textContent).toBe(topicTitle(firstLesson.topicId));
    expect(studyStatus()).toBe(`Lesson 1 of ${STUDY_PATH.length} - key point 1 of ${points.length}`);
    expect(keyPointText()).toBe(points[0].text);
    expect(studyButton('Back').disabled).toBe(true);
    expect(storedStudied()).toBeNull();

    readToLastPoint(0);
    expect(studyStatus()).toBe(`Lesson 1 of ${STUDY_PATH.length} - key point ${points.length} of ${points.length}`);
    expect(studyButton('Back').disabled).toBe(false);
    expect(() => studyButton('Next key point')).toThrow();
    expect(storedStudied()).toEqual([firstLesson.topicId]);

    await bootApp();
    element('#study-toggle').click();
    expect(studyStatus()).toBe(`Studied 1 of ${STUDY_PATH.length} lessons`);
    expect(nextLessonLabel()).toBe(`Next lesson: ${topicTitle(STUDY_PATH[1].topicId)}`);
  });

  it('opens a lesson far down the list directly, with nothing locked', async () => {
    await bootApp();
    const lesson = STUDY_PATH[lastIndex];
    openFromList(lastIndex);

    expect(element('#study h2').textContent).toBe(topicTitle(lesson.topicId));
    expect(studyStatus())
      .toBe(`Lesson ${STUDY_PATH.length} of ${STUDY_PATH.length} - key point 1 of ${lesson.points.length}`);
    expect(keyPointText()).toBe(lesson.points[0].text);

    readToLastPoint(lastIndex);
    expect(storedStudied()).toEqual([lesson.topicId]);
    studyButton('All lessons').click();
    expect(studyStatus()).toBe(`Studied 1 of ${STUDY_PATH.length} lessons`);
    expect(nextLessonLabel()).toBe(`Next lesson: ${topicTitle(firstLesson.topicId)}`);
  });

  it('practises only the lesson topic from the end of a lesson, and keeps it after a reload', async () => {
    const index = STUDY_PATH.findIndex((lesson) => questionCount(lesson.topicId) >= 3);
    expect(index).toBeGreaterThanOrEqual(0);
    const { topicId } = STUDY_PATH[index];
    const count = questionCount(topicId);
    const selectedStats = new RegExp(`^Mastered \\d+ of ${count} selected$`);

    /** Answer this many questions in a row, each from the lesson topic. */
    function answerFromTopic(times: number): void {
      for (let answered = 0; answered < times; answered += 1) {
        expect(shownQuestion().topicId).toBe(topicId);
        answer(answered % 2 === 0);
        expect(element('#stats').textContent).toMatch(selectedStats);
        element('#next').click();
      }
    }

    await bootApp();
    openFromList(index);
    readToLastPoint(index);
    studyButton(`Practice these ${count} questions`).click();

    expect(element('#study').hidden).toBe(true);
    expect(element('#stats').textContent).toMatch(selectedStats);
    answerFromTopic(5);

    await bootApp();
    expect(element('#study').hidden).toBe(true);
    expect(element('#stats').textContent).toMatch(selectedStats);
    answerFromTopic(3);
  });

  it('clears studied lessons and question progress on reset', async () => {
    vi.stubGlobal('confirm', () => true);
    await bootApp();
    element('.study-continue').click();
    readToLastPoint(0);
    studyButton(`Practice these ${questionCount(firstLesson.topicId)} questions`).click();
    answer(false);
    expect(Object.keys(loadProgress(localStorage).questions)).toHaveLength(1);

    element('#study-toggle').click();
    expect(studyStatus()).toBe(`Studied 1 of ${STUDY_PATH.length} lessons`);

    element('#reset').click();
    expect(studyStatus()).toBe(`Studied 0 of ${STUDY_PATH.length} lessons`);
    expect(nextLessonLabel()).toBe(`Next lesson: ${topicTitle(firstLesson.topicId)}`);
    expect(storedStudied()).toEqual([]);
    expect(loadProgress(localStorage).questions).toEqual({});
    expect(element('#stats').textContent).toBe(`Mastered 0 of ${allIds.length}`);
    expect(element('#practice-mistakes').textContent).toBe('Practice my mistakes (0)');
  });
});

describe('browse and selections', () => {
  /** Browse lists at most this many results, then a row counting the rest. */
  const RESULTS_SHOWN = 60;

  /** The ids of the questions a Browse selection picks from the whole bank. */
  const selectionIds = (filter: QuestionFilter): string[] =>
    filterQuestions(allQuestions, filter, topics).map((question) => question.id);

  /** The header stats while practising this selection. */
  const selectedStats = (selection: readonly string[]): string =>
    `Mastered ${masteredCount(loadProgress(localStorage), selection)} of ${selection.length} selected`;

  /** The tags shown selected in the Browse tag picker. */
  const selectedTags = (): string[] =>
    [...document.querySelectorAll<HTMLButtonElement>('#tag-picker .tag.selected')]
      .map((chip) => chip.dataset.tag ?? '');

  const resultButtons = (): HTMLButtonElement[] =>
    [...document.querySelectorAll<HTMLButtonElement>('#results button')];

  const searchBox = (): HTMLInputElement => element<HTMLInputElement>('#search');

  /** Boot into whole-bank practice, past the first-visit study path. */
  async function bootPractice(): Promise<void> {
    saveSession(localStorage, { queue: allIds.slice(0, 10), pass: 1, filter: null });
    await bootApp();
  }

  function openBrowse(): void {
    if (element('#browse').hidden) element('#browse-toggle').click();
    expect(element('#browse').hidden).toBe(false);
  }

  /** Type into the Browse search box. */
  function search(text: string): void {
    searchBox().value = text;
    searchBox().dispatchEvent(new Event('input'));
  }

  function pickTag(tag: string): void {
    element(`#tag-picker .tag[data-tag="${tag}"]`).click();
  }

  /** Answer this many questions in a row, each from the selection. */
  function answerFromSelection(selection: readonly string[], times: number): void {
    for (let answered = 0; answered < times; answered += 1) {
      expect(selection).toContain(shownQuestion().id);
      answer(answered % 2 === 0);
      expect(element('#stats').textContent).toBe(selectedStats(selection));
      element('#next').click();
    }
  }

  // A search matching more questions than Browse lists, one matching fewer,
  // and a tag that adds questions the narrow search does not match.
  const broadSearch = 'boat';
  const narrowSearch = 'cardinal mark';
  const tag = 'sound signals';
  const tagAndSearch: QuestionFilter = { tags: [tag], search: narrowSearch };

  /** Draft the tag plus narrow search in Browse and practise it. */
  function practiseTagAndSearch(): string[] {
    openBrowse();
    pickTag(tag);
    search(narrowSearch);
    element('#practice-selection').click();
    return selectionIds(tagAndSearch);
  }

  it('counts a search and lists the first matches, with a row for the rest', async () => {
    const matches = selectionIds({ tags: [], search: broadSearch });
    expect(matches.length).toBeGreaterThan(RESULTS_SHOWN);
    await bootPractice();
    openBrowse();

    search(broadSearch);

    expect(element('#browse-count').textContent).toBe(`${matches.length} matching questions`);
    expect(resultButtons()).toHaveLength(RESULTS_SHOWN);
    expect(element('#results .results-more').textContent)
      .toBe(`...and ${matches.length - RESULTS_SHOWN} more`);
    expect(element<HTMLButtonElement>('#practice-selection').disabled).toBe(false);
  });

  it('lists every match with no extra row when a search matches few', async () => {
    const matches = selectionIds({ tags: [], search: narrowSearch });
    expect(matches.length).toBeGreaterThan(1);
    expect(matches.length).toBeLessThanOrEqual(RESULTS_SHOWN);
    await bootPractice();
    openBrowse();

    search(narrowSearch);

    expect(element('#browse-count').textContent).toBe(`${matches.length} matching questions`);
    expect(resultButtons()).toHaveLength(matches.length);
    expect(document.querySelector('#results .results-more')).toBeNull();
  });

  it('shows no matches and cannot practise a search that matches nothing', async () => {
    const nothing = 'zzqxzzqx';
    expect(selectionIds({ tags: [], search: nothing })).toHaveLength(0);
    await bootPractice();
    openBrowse();

    search(nothing);

    expect(element('#browse-count').textContent).toBe('0 matching questions');
    expect(resultButtons()).toHaveLength(0);
    expect(document.querySelector('#results .results-more')).toBeNull();
    expect(element<HTMLButtonElement>('#practice-selection').disabled).toBe(true);
  });

  it('counts a tag plus a search as the union of both', async () => {
    const union = selectionIds(tagAndSearch);
    const tagOnly = selectionIds({ tags: [tag], search: '' });
    const searchOnly = selectionIds({ tags: [], search: narrowSearch });
    expect(union.length).toBeGreaterThan(Math.max(tagOnly.length, searchOnly.length));
    await bootPractice();
    openBrowse();

    pickTag(tag);
    expect(selectedTags()).toEqual([tag]);
    expect(element('#browse-count').textContent).toBe(`${tagOnly.length} matching questions`);
    search(narrowSearch);

    expect(element('#browse-count').textContent).toBe(`${union.length} matching questions`);
  });

  it('practises only the selection, with selected stats and the All button', async () => {
    await bootPractice();
    const selection = practiseTagAndSearch();

    expect(element('#browse').hidden).toBe(true);
    expect(element('#stats').textContent).toBe(selectedStats(selection));
    expect(element('#clear-pool').hidden).toBe(false);
    answerFromSelection(selection, 6);
    expect(loadSession(localStorage, allIds)!.filter).toEqual(tagAndSearch);
  });

  it('keeps the selection across a reload, in practice and in Browse', async () => {
    await bootPractice();
    const selection = practiseTagAndSearch();
    answerFromSelection(selection, 2);

    await bootApp();
    expect(element('#stats').textContent).toBe(selectedStats(selection));
    expect(element('#clear-pool').hidden).toBe(false);
    answerFromSelection(selection, 3);

    openBrowse();
    expect(selectedTags()).toEqual([tag]);
    expect(searchBox().value).toBe(narrowSearch);
    expect(element('#browse-count').textContent).toBe(`${selection.length} matching questions`);
  });

  it('starts practice with a clicked result first', async () => {
    const matches = selectionIds({ tags: [], search: narrowSearch });
    await bootPractice();
    openBrowse();
    search(narrowSearch);

    // The last result listed, so it is not first by chance.
    const index = resultButtons().length - 1;
    expect(index).toBeGreaterThan(0);
    resultButtons()[index].click();

    expect(element('#browse').hidden).toBe(true);
    expect(shownQuestion().id).toBe(matches[index]);
    expect(element('#stats').textContent).toBe(selectedStats(matches));
    answerFromSelection(matches, 3);
  });

  it('returns to the whole bank from the All button and forgets the selection', async () => {
    await bootPractice();
    practiseTagAndSearch();
    answer(false);
    element('#next').click();

    element('#clear-pool').click();

    expect(element('#stats').textContent)
      .toBe(`Mastered ${masteredCount(loadProgress(localStorage), allIds)} of ${allIds.length}`);
    expect(element('#clear-pool').hidden).toBe(true);
    expect(allIds).toContain(shownQuestion().id);
    expect(loadSession(localStorage, allIds)!.filter).toBeNull();
    openBrowse();
    expect(selectedTags()).toEqual([]);
    expect(searchBox().value).toBe('');
    expect(element('#browse-count').textContent).toBe(`${allIds.length} matching questions`);
  });

  it('practises only one tag from a chip on the question, replacing the Browse selection', async () => {
    // A question with two tags, practised as part of a selection of its first.
    const question = allQuestions.find((candidate) => (candidate.tags ?? []).length >= 2);
    if (question === undefined) throw new Error('No question carries two tags');
    const [browsedTag, chipTag] = question.tags!;
    saveSession(localStorage, { queue: [question.id], pass: 1, filter: { tags: [browsedTag], search: '' } });
    await bootApp();
    expect(shownQuestion().id).toBe(question.id);

    const chip = [...element('#tags').querySelectorAll<HTMLButtonElement>('button')]
      .find((button) => button.textContent === chipTag);
    if (chip === undefined) throw new Error(`No "${chipTag}" chip on the question`);
    chip.click();

    const selection = selectionIds({ tags: [chipTag], search: '' });
    expect(element('#stats').textContent).toBe(selectedStats(selection));
    expect(element('#clear-pool').hidden).toBe(false);
    answerFromSelection(selection, 5);
    expect(loadSession(localStorage, allIds)!.filter).toEqual({ tags: [chipTag], search: '' });

    openBrowse();
    expect(selectedTags()).toEqual([chipTag]);
    expect(searchBox().value).toBe('');
    expect(element('#browse-count').textContent).toBe(`${selection.length} matching questions`);
  });

  it('ends a running mock test when a selection is practised', async () => {
    await bootPractice();
    startMockTest();
    answer(true);
    expect(element('#mock-test').textContent).toBe('Exit test');
    expect(localStorage.getItem(MOCK_TEST_KEY)).not.toBeNull();

    const selection = practiseTagAndSearch();

    expect(element('#mock-test').textContent).toBe('Mock test');
    expect(localStorage.getItem(MOCK_TEST_KEY)).toBeNull();
    expect(element('#stats').textContent).toBe(selectedStats(selection));
    answerFromSelection(selection, 3);
  });
});

describe('the Awards panel', () => {
  const areaOf = new Map(topics.map((topic) => [topic.id, topic.area]));
  const localWatersAreaIds = allQuestions
    .filter((question) => areaOf.get(question.topicId) === LOCAL_WATERS_AREA)
    .map((question) => question.id);

  /** The coverage summary, with its line break collapsed. */
  const coverageSummary = (): string =>
    (element('#awards .coverage-summary').textContent ?? '').replace(/\s+/g, ' ').trim();

  /** The percentage shown on this area's coverage row. */
  function areaPercent(area: string): string {
    const row = [...document.querySelectorAll('#awards .coverage-row')]
      .find((candidate) => candidate.querySelector('.coverage-name')?.textContent === area);
    if (row === undefined) throw new Error(`No coverage row for ${area}`);
    return row.querySelector('.coverage-percent')?.textContent ?? '';
  }

  it('shows no awards with empty progress, hides the other panels, and closes again', async () => {
    await bootApp();

    expectOpeningHidesOtherPanels('#awards');
    expect(texts('#awards h2')).toContain('Awards (0)');
    expect(element('#award-grid').textContent).toContain('No awards yet');
    expect(document.querySelectorAll('#award-grid .award')).toHaveLength(0);
    expect(coverageSummary()).toBe(`You have mastered 0 of ${allIds.length} questions (0%). Best streak: 0.`);

    element('#awards-toggle').click();
    expect(element('#awards').hidden).toBe(true);
  });

  it('shows Local waters at 100% with its Gold award once every Local waters question is mastered', async () => {
    expect(localWatersAreaIds.length).toBeGreaterThan(0);
    let progress = emptyProgress();
    for (const id of [...localWatersAreaIds, ...localWatersAreaIds]) progress = recordAnswer(progress, id, true);
    saveProgress(localStorage, progress);
    await bootApp();

    element('#awards-toggle').click();

    expect(areaPercent(LOCAL_WATERS_AREA)).toBe('100%');
    const chips = texts('#award-grid .award');
    expect(chips).toContain(`${LOCAL_WATERS_AREA} - Gold`);
    expect(chips).toContain('First steps');
    expect(texts('#awards h2')).toContain(`Awards (${chips.length})`);
    const mastered = localWatersAreaIds.length;
    const percent = Math.round((mastered / allIds.length) * 100);
    expect(coverageSummary())
      .toBe(`You have mastered ${mastered} of ${allIds.length} questions (${percent}%). Best streak: ${progress.bestStreak}.`);
  });
});

describe('the Practical day page', () => {
  it('lists every section, group and item with its source, hides the other panels, and closes again', async () => {
    await bootApp();

    expectOpeningHidesOtherPanels('#practical');
    const sections = [...element('#practical').querySelectorAll('.practical-section')];
    expect(sections).toHaveLength(PRACTICAL_DAY.length);
    PRACTICAL_DAY.forEach((section, index) => {
      const block = sections[index];
      expect(texts('h2', block)).toEqual([section.title]);
      expect(texts('h3', block)).toEqual(section.groups.map((group) => group.title));
      const items = [...block.querySelectorAll('li')].map((item) => ({
        text: item.querySelector('.practical-text')?.textContent,
        source: item.querySelector('.practical-source')?.textContent,
      }));
      expect(items).toEqual(section.groups.flatMap((group) =>
        group.items.map((item) => ({ text: item.text, source: item.source }))));
    });

    element('#practical-toggle').click();
    expect(element('#practical').hidden).toBe(true);
  });

  it('stores nothing for the page when a question is answered while it is open', async () => {
    await bootQueue();
    const page = element('#practical');
    const before = storedEntries();

    element('#practical-toggle').click();
    const shown = page.innerHTML;
    expect(storedEntries()).toEqual(before);

    answer(true);

    expect(element('#feedback').hidden).toBe(false);
    expect(Object.keys(storedEntries()).sort()).toEqual([PROGRESS_KEY, SESSION_KEY].sort());
    expect(Object.keys(loadProgress(localStorage).questions)).toEqual([shownQuestion().id]);
    expect(page.hidden).toBe(false);
    expect(page.innerHTML).toBe(shown);
  });
});

describe('the Share button', () => {
  const restores: (() => void)[] = [];

  /** Replace a navigator property for this test; it is put back afterwards. */
  function stubNavigator(name: 'share' | 'clipboard', value: unknown): void {
    const own = Object.getOwnPropertyDescriptor(navigator, name);
    Object.defineProperty(navigator, name, { configurable: true, writable: true, value });
    restores.push(() => {
      if (own === undefined) delete (navigator as unknown as Record<string, unknown>)[name];
      else Object.defineProperty(navigator, name, own);
    });
  }

  afterEach(() => {
    while (restores.length > 0) restores.pop()!();
  });

  /** The share link for the question on screen. */
  const shownShareUrl = (): string =>
    shareUrl(window.location.origin, window.location.pathname, shownQuestion().id);

  it('copies the link to the shown question and confirms once the copy settles', async () => {
    const writeText = vi.fn((_text: string) => Promise.resolve());
    stubNavigator('share', undefined);
    stubNavigator('clipboard', { writeText });
    await bootQueue();
    const url = shownShareUrl();

    element('#share').click();

    expect(writeText).toHaveBeenCalledTimes(1);
    expect(writeText).toHaveBeenCalledWith(url);
    expect(toastTexts()).toEqual([]);
    await settle();
    expect(toastTexts()).toEqual(['Link copied']);
  });

  it('hands the link to the share sheet when there is one, with no toast', async () => {
    const share = vi.fn((_data: ShareData) => Promise.resolve());
    const writeText = vi.fn((_text: string) => Promise.resolve());
    stubNavigator('share', share);
    stubNavigator('clipboard', { writeText });
    await bootQueue();
    const url = shownShareUrl();

    element('#share').click();
    await settle();

    expect(share).toHaveBeenCalledTimes(1);
    expect(share).toHaveBeenCalledWith(expect.objectContaining({ url }));
    expect(writeText).not.toHaveBeenCalled();
    expect(toastTexts()).toEqual([]);
  });
});

describe('the "Flag this question" link', () => {
  it('opens a prefilled issue naming the answered question and every rule it cites', async () => {
    const question = allQuestions.find((candidate) => candidate.citations.length >= 2);
    if (question === undefined) throw new Error('No question cites two rules');
    expect(repositoryUrl).not.toBeNull();
    await bootQueue([question.id, ...allIds.filter((id) => id !== question.id).slice(0, 9)]);
    expect(shownQuestion().id).toBe(question.id);
    expect(element('#flag').hidden).toBe(true);

    answer(false);

    const flag = element<HTMLAnchorElement>('#flag');
    expect(flag.hidden).toBe(false);
    expect(flag.href.startsWith(`${repositoryUrl}/issues/new?`)).toBe(true);
    const parameters = new URL(flag.href).searchParams;
    expect(parameters.get('title')).toBe(`Question flag: ${question.id}`);
    const body = parameters.get('body') ?? '';
    expect(body).toContain(question.question);
    for (const citation of question.citations) expect(body).toContain(citation.reference);
  });
});
