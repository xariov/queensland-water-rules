/**
 * The mock test in progress, or just finished, kept in browser local
 * storage so a reload (or a phone discarding the background tab) resumes
 * the test at the same question, or shows the same result and review.
 * Practice clears it. Anything that does not describe a sittable test of
 * the current bank loads as no test at all. A test saved before start and
 * finish times were recorded loads without them.
 */

import { MOCK_TEST_FORMS, type MockTestForm } from './mockTest.ts';
import type { StringStorage } from './progress.ts';

export const MOCK_TEST_KEY = 'queensland-water-rules.mock-test.v1';

/**
 * A mock test: the form, the questions it dealt in order, how many have
 * been answered, the ones answered wrong, and when it started and
 * finished (epoch milliseconds). Answered all (index equal to the number
 * of ids) means the test is over and its result shows.
 */
export interface MockTestSession {
  form: MockTestForm;
  ids: string[];
  index: number;
  wrongIds: string[];
  startedAt?: number;
  finishedAt?: number;
}

/** What is written to storage: the form by its id. */
interface StoredMockTest {
  formId: MockTestForm['id'];
  ids: string[];
  index: number;
  wrongIds: string[];
  startedAt?: number;
  finishedAt?: number;
}

/** Storage that can also forget a key, as browser local storage can. */
export interface ClearableStorage extends StringStorage {
  removeItem(key: string): void;
}

const isStringArray = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === 'string');

const hasDuplicates = (values: readonly string[]): boolean => new Set(values).size !== values.length;

/** Absent, or a time no earlier than the epoch. */
const isOptionalTime = (value: unknown): value is number | undefined =>
  value === undefined || (typeof value === 'number' && Number.isFinite(value) && value >= 0);

export function saveMockTestSession(storage: StringStorage, state: MockTestSession): void {
  const stored: StoredMockTest = {
    formId: state.form.id, ids: state.ids, index: state.index, wrongIds: state.wrongIds,
    startedAt: state.startedAt, finishedAt: state.finishedAt,
  };
  storage.setItem(MOCK_TEST_KEY, JSON.stringify(stored));
}

/** Restore the stored mock test, or null when there is none or it is not valid. */
export function loadMockTestSession(storage: StringStorage, validIds: readonly string[]): MockTestSession | null {
  try {
    const raw = storage.getItem(MOCK_TEST_KEY);
    if (raw === null) return null;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return null;
    const { formId, ids, index, wrongIds, startedAt, finishedAt } = parsed as Record<string, unknown>;

    const form = MOCK_TEST_FORMS.find((candidate) => candidate.id === formId);
    if (form === undefined) return null;

    const valid = new Set(validIds);
    if (!isStringArray(ids) || ids.length === 0 || hasDuplicates(ids)) return null;
    if (!ids.every((id) => valid.has(id))) return null;

    if (typeof index !== 'number' || !Number.isInteger(index) || index < 0 || index > ids.length) return null;

    // Only questions already answered can have been missed, each once.
    const answered = new Set(ids.slice(0, index));
    if (!isStringArray(wrongIds) || hasDuplicates(wrongIds)) return null;
    if (!wrongIds.every((id) => answered.has(id))) return null;

    if (!isOptionalTime(startedAt) || !isOptionalTime(finishedAt)) return null;
    if (startedAt !== undefined && finishedAt !== undefined && finishedAt < startedAt) return null;

    const session: MockTestSession = { form, ids, index, wrongIds };
    if (startedAt !== undefined) session.startedAt = startedAt;
    if (finishedAt !== undefined) session.finishedAt = finishedAt;
    return session;
  } catch {
    return null;
  }
}

export function clearMockTestSession(storage: ClearableStorage): void {
  storage.removeItem(MOCK_TEST_KEY);
}
