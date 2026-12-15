import { describe, expect, it } from 'vitest';
import { MOCK_TEST_FORMS } from './mockTest.ts';
import {
  type ClearableStorage, clearMockTestSession, loadMockTestSession, MOCK_TEST_KEY, type MockTestSession,
  saveMockTestSession,
} from './mockTestSession.ts';

function memoryStorage(initial: Record<string, string> = {}): ClearableStorage {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
    removeItem: (key) => void data.delete(key),
  };
}

const bankIds = ['q1', 'q2', 'q3', 'q4', 'q5'];
const rmdl = MOCK_TEST_FORMS.find((form) => form.id === 'rmdl')!;

/** A stored value, as written, with any fields replaced. */
const storedWith = (fields: Record<string, unknown>): ClearableStorage =>
  memoryStorage({
    [MOCK_TEST_KEY]: JSON.stringify({
      formId: 'rmdl', ids: ['q1', 'q2', 'q3'], index: 2, wrongIds: ['q2'], ...fields,
    }),
  });

describe('mock test session store', () => {
  it('round-trips a test in progress', () => {
    const storage = memoryStorage();
    const session: MockTestSession = { form: rmdl, ids: ['q3', 'q1', 'q4'], index: 2, wrongIds: ['q1'] };
    saveMockTestSession(storage, session);

    const loaded = loadMockTestSession(storage, bankIds);
    expect(loaded).toEqual(session);
    expect(loaded!.form).toBe(rmdl);
  });

  it('round-trips a finished test, and every form', () => {
    for (const form of MOCK_TEST_FORMS) {
      const storage = memoryStorage();
      const session: MockTestSession = { form, ids: ['q2', 'q5'], index: 2, wrongIds: ['q5', 'q2'] };
      saveMockTestSession(storage, session);
      expect(loadMockTestSession(storage, bankIds)).toEqual(session);
    }
  });

  it('round-trips the start and finish times of a finished test, and the start of one in progress', () => {
    const started = Date.now();
    const finished: MockTestSession = {
      form: rmdl, ids: ['q1', 'q2'], index: 2, wrongIds: ['q2'], startedAt: started, finishedAt: started + 750_000,
    };
    const inProgress: MockTestSession = { form: rmdl, ids: ['q1', 'q2'], index: 1, wrongIds: [], startedAt: started };
    for (const session of [finished, inProgress]) {
      const storage = memoryStorage();
      saveMockTestSession(storage, session);
      expect(loadMockTestSession(storage, bankIds)).toEqual(session);
    }
    const storage = memoryStorage();
    saveMockTestSession(storage, inProgress);
    expect(loadMockTestSession(storage, bankIds)).not.toHaveProperty('finishedAt');
  });

  it('loads a test stored without times, with both absent', () => {
    const loaded = loadMockTestSession(storedWith({}), bankIds);
    expect(loaded).not.toBeNull();
    expect(loaded).not.toHaveProperty('startedAt');
    expect(loaded).not.toHaveProperty('finishedAt');
  });

  it('loads nothing when a time is not a number of 0 or more, or the finish is before the start', () => {
    const started = Date.now();
    expect(loadMockTestSession(storedWith({ startedAt: String(started) }), bankIds)).toBeNull();
    expect(loadMockTestSession(storedWith({ startedAt: -1 }), bankIds)).toBeNull();
    expect(loadMockTestSession(storedWith({ startedAt: null }), bankIds)).toBeNull();
    expect(loadMockTestSession(storedWith({ finishedAt: 'later' }), bankIds)).toBeNull();
    expect(loadMockTestSession(storedWith({ startedAt: started, finishedAt: started - 1 }), bankIds)).toBeNull();
    expect(loadMockTestSession(storedWith({ startedAt: started, finishedAt: started }), bankIds)).not.toBeNull();
  });

  it('stores the form by its id', () => {
    const storage = memoryStorage();
    saveMockTestSession(storage, { form: rmdl, ids: ['q1'], index: 0, wrongIds: [] });
    expect(JSON.parse(storage.getItem(MOCK_TEST_KEY)!)).toEqual({
      formId: 'rmdl', ids: ['q1'], index: 0, wrongIds: [],
    });
  });

  it('clears the stored test', () => {
    const storage = storedWith({});
    expect(loadMockTestSession(storage, bankIds)).not.toBeNull();
    clearMockTestSession(storage);
    expect(storage.getItem(MOCK_TEST_KEY)).toBeNull();
    expect(loadMockTestSession(storage, bankIds)).toBeNull();
  });

  it('loads nothing when no test is stored', () => {
    expect(loadMockTestSession(memoryStorage(), bankIds)).toBeNull();
  });

  it('loads nothing from a corrupt value', () => {
    for (const raw of ['not json {', 'null', '42', '"text"', '[]']) {
      expect(loadMockTestSession(memoryStorage({ [MOCK_TEST_KEY]: raw }), bankIds)).toBeNull();
    }
  });

  it('loads nothing when the form is not a known form', () => {
    expect(loadMockTestSession(storedWith({ formId: 'harbour' }), bankIds)).toBeNull();
    expect(loadMockTestSession(storedWith({ formId: undefined }), bankIds)).toBeNull();
  });

  it('loads nothing when the ids are empty, unknown or repeated', () => {
    expect(loadMockTestSession(storedWith({ ids: [], index: 0, wrongIds: [] }), bankIds)).toBeNull();
    expect(loadMockTestSession(storedWith({ ids: ['q1', 'gone', 'q3'] }), bankIds)).toBeNull();
    expect(loadMockTestSession(storedWith({ ids: ['q1', 'q2', 'q1'] }), bankIds)).toBeNull();
    expect(loadMockTestSession(storedWith({ ids: 'q1' }), bankIds)).toBeNull();
    expect(loadMockTestSession(storedWith({ ids: ['q1', 2, 'q3'] }), bankIds)).toBeNull();
  });

  it('loads nothing when the index is not a whole number from 0 to the number of ids', () => {
    for (const index of [-1, 4, 1.5, '1', null, undefined]) {
      expect(loadMockTestSession(storedWith({ index, wrongIds: [] }), bankIds)).toBeNull();
    }
    expect(loadMockTestSession(storedWith({ index: 0, wrongIds: [] }), bankIds)).not.toBeNull();
    expect(loadMockTestSession(storedWith({ index: 3 }), bankIds)).not.toBeNull();
  });

  it('loads nothing when a miss is not among the questions already answered', () => {
    expect(loadMockTestSession(storedWith({ wrongIds: ['q3'] }), bankIds)).toBeNull();
    expect(loadMockTestSession(storedWith({ wrongIds: ['q4'] }), bankIds)).toBeNull();
    expect(loadMockTestSession(storedWith({ index: 0, wrongIds: ['q1'] }), bankIds)).toBeNull();
    expect(loadMockTestSession(storedWith({ wrongIds: ['q2', 'q2'] }), bankIds)).toBeNull();
    expect(loadMockTestSession(storedWith({ wrongIds: 'q2' }), bankIds)).toBeNull();
  });
});
