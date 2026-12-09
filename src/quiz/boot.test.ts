// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { allQuestions } from './bank/index.ts';
import type { Question } from './model.ts';

/**
 * Boot the app through its entry point on a fresh page, returning boot.ts's
 * exports. Booting again with the same localStorage simulates a reload.
 */
async function boot(): Promise<typeof import('./boot.ts')> {
  document.body.innerHTML = '<div id="app"></div>';
  vi.resetModules();
  return import('./boot.ts');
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

/** Tick the box and click Start, then wait for the quiz to load. */
async function accept(): Promise<void> {
  element('#gate-checkbox').click();
  element('#gate-start').click();
  await vi.dynamicImportSettled();
}

beforeEach(() => {
  localStorage.clear();
  history.replaceState(null, '', window.location.pathname);
  if (typeof window.scrollTo !== 'function') window.scrollTo = () => {};
});

describe('disclaimer gate', () => {
  it('shows on a first visit, with Start disabled and nothing stored', async () => {
    const { DISCLAIMER_ACCEPTED_KEY } = await boot();
    await vi.dynamicImportSettled();

    expect(document.querySelector('.gate')).not.toBeNull();
    expect(element<HTMLButtonElement>('#gate-start').disabled).toBe(true);
    expect(document.querySelector('#question')).toBeNull();
    expect(localStorage.getItem(DISCLAIMER_ACCEPTED_KEY)).toBeNull();
  });

  it('enables Start only while the box is ticked', async () => {
    await boot();
    const checkbox = element<HTMLInputElement>('#gate-checkbox');
    const start = element<HTMLButtonElement>('#gate-start');

    checkbox.click();
    expect(checkbox.checked).toBe(true);
    expect(start.disabled).toBe(false);

    checkbox.click();
    expect(checkbox.checked).toBe(false);
    expect(start.disabled).toBe(true);
  });

  it('stores acceptance, removes the gate and opens the study path above the first question', async () => {
    const { DISCLAIMER_ACCEPTED_KEY } = await boot();
    await accept();

    const accepted = localStorage.getItem(DISCLAIMER_ACCEPTED_KEY);
    expect(accepted).not.toBeNull();
    expect(new Date(accepted!).toISOString()).toBe(accepted);
    expect(document.querySelector('.gate')).toBeNull();
    expect(() => shownQuestion()).not.toThrow();
    expect(element('#study').hidden).toBe(false);
  });

  it('loads the quiz straight away once accepted on this device', async () => {
    const { DISCLAIMER_ACCEPTED_KEY } = await boot();
    localStorage.setItem(DISCLAIMER_ACCEPTED_KEY, new Date().toISOString());

    await boot();
    await vi.dynamicImportSettled();

    expect(document.querySelector('.gate')).toBeNull();
    expect(() => shownQuestion()).not.toThrow();
  });

  it('opens a shared question link once accepted on a first visit', async () => {
    const shared = allQuestions[allQuestions.length - 1].id;
    history.replaceState(null, '', `#q=${shared}`);

    await boot();
    expect(document.querySelector('.gate')).not.toBeNull();
    expect(window.location.hash).toBe(`#q=${shared}`);

    await accept();

    expect(shownQuestion().id).toBe(shared);
    expect(element('#study').hidden).toBe(true);
    expect(window.location.hash).toBe('');
  });
});
