import { describe, expect, it } from 'vitest';
import {
  emptyProgress, isMastered, isMistake, loadProgress, loadSession, loadStudied, markStudied, masteredCount,
  PROGRESS_KEY, type ProgressV1, recordAnswer, saveProgress, saveSession, saveStudied, SESSION_KEY,
  type StringStorage, STUDY_KEY,
} from './progress.ts';

function memoryStorage(initial: Record<string, string> = {}): StringStorage {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
  };
}

const fixedNow = () => new Date('2026-06-10T10:00:00.000Z');

describe('progress store', () => {
  it('starts empty and round-trips through storage', () => {
    const storage = memoryStorage();
    let progress = loadProgress(storage);
    expect(progress).toEqual(emptyProgress());

    progress = recordAnswer(progress, 'q1', true, fixedNow);
    progress = recordAnswer(progress, 'q1', false, fixedNow);
    saveProgress(storage, progress);

    const reloaded = loadProgress(storage);
    expect(reloaded.questions['q1']).toEqual({
      seen: 2, correct: 1, wrong: 1,
      lastResult: 'wrong', lastSeenAt: '2026-06-10T10:00:00.000Z', streak: 0,
    });
  });

  it('recovers from corrupt stored progress', () => {
    const storage = memoryStorage({ [PROGRESS_KEY]: 'not json {' });
    expect(loadProgress(storage)).toEqual(emptyProgress());
  });
});

describe('mastery', () => {
  const answer = (progress: ProgressV1, id: string, ...results: boolean[]): ProgressV1 =>
    results.reduce((current, correct) => recordAnswer(current, id, correct, fixedNow), progress);

  it('masters a question after two correct answers in a row', () => {
    let progress = answer(emptyProgress(), 'q1', true);
    expect(isMastered(progress, 'q1')).toBe(false);
    progress = answer(progress, 'q1', true);
    expect(isMastered(progress, 'q1')).toBe(true);
    expect(masteredCount(progress, ['q1', 'q2'])).toBe(1);
  });

  it('does not master a question answered correct then wrong', () => {
    const progress = answer(emptyProgress(), 'q1', true, false);
    expect(isMastered(progress, 'q1')).toBe(false);
    expect(masteredCount(progress, ['q1'])).toBe(0);
  });

  it('masters a question answered wrong then correct twice', () => {
    let progress = answer(emptyProgress(), 'q1', false, true);
    expect(isMastered(progress, 'q1')).toBe(false);
    progress = answer(progress, 'q1', true);
    expect(isMastered(progress, 'q1')).toBe(true);
  });

  it('resets a mastered question on a wrong answer', () => {
    let progress = answer(emptyProgress(), 'q1', true, true);
    expect(isMastered(progress, 'q1')).toBe(true);
    progress = answer(progress, 'q1', false);
    expect(isMastered(progress, 'q1')).toBe(false);
    progress = answer(progress, 'q1', true);
    expect(isMastered(progress, 'q1')).toBe(false);
    progress = answer(progress, 'q1', true);
    expect(isMastered(progress, 'q1')).toBe(true);
  });

  it('does not count questions never answered', () => {
    expect(masteredCount(emptyProgress(), ['q1', 'q2'])).toBe(0);
  });

  it('loads progress saved before per-question streaks without loss, not yet mastered', () => {
    const saved = {
      version: 1,
      questions: {
        q1: { seen: 3, correct: 3, wrong: 0, lastResult: 'correct', lastSeenAt: '2026-06-01T09:00:00.000Z' },
        q2: { seen: 2, correct: 1, wrong: 1, lastResult: 'wrong', lastSeenAt: '2026-06-02T09:00:00.000Z' },
      },
      streak: 4,
      bestStreak: 7,
    };
    const storage = memoryStorage({ [PROGRESS_KEY]: JSON.stringify(saved) });
    let progress = loadProgress(storage);
    expect(progress).toEqual(saved);
    expect(masteredCount(progress, ['q1', 'q2'])).toBe(0);

    progress = answer(progress, 'q1', true);
    expect(isMastered(progress, 'q1')).toBe(false);
    progress = answer(progress, 'q1', true);
    expect(isMastered(progress, 'q1')).toBe(true);
    expect(progress.questions['q1']).toMatchObject({ seen: 5, correct: 5, wrong: 0, streak: 2 });
    expect(progress.questions['q2']).toEqual(saved.questions.q2);
    expect(progress.streak).toBe(6);
    expect(progress.bestStreak).toBe(7);
  });

  it('keeps the per-question streak across a save and reload', () => {
    const storage = memoryStorage();
    saveProgress(storage, answer(emptyProgress(), 'q1', true, true));
    expect(isMastered(loadProgress(storage), 'q1')).toBe(true);
  });
});

describe('mistakes', () => {
  const answer = (progress: ProgressV1, id: string, ...results: boolean[]): ProgressV1 =>
    results.reduce((current, correct) => recordAnswer(current, id, correct, fixedNow), progress);

  it('does not count a question never answered', () => {
    expect(isMistake(emptyProgress(), 'q1')).toBe(false);
  });

  it('counts a question whose last answer was wrong', () => {
    expect(isMistake(answer(emptyProgress(), 'q1', false), 'q1')).toBe(true);
  });

  it('counts a question missed more often than answered right', () => {
    expect(isMistake(answer(emptyProgress(), 'q1', false, false, true), 'q1')).toBe(true);
  });

  it('does not count a question answered right as often as it was missed', () => {
    expect(isMistake(answer(emptyProgress(), 'q1', false, true), 'q1')).toBe(false);
  });

  it('does not count a mastered question, however often it was missed before', () => {
    const progress = answer(emptyProgress(), 'q1', false, false, false, true, true);
    expect(isMastered(progress, 'q1')).toBe(true);
    expect(isMistake(progress, 'q1')).toBe(false);
  });

  it('counts a mastered question again once it is answered wrong', () => {
    const progress = answer(emptyProgress(), 'q1', true, true, false);
    expect(isMistake(progress, 'q1')).toBe(true);
  });
});

describe('session persistence', () => {
  it('round-trips the queue state', () => {
    const storage = memoryStorage();
    saveSession(storage, { queue: ['q2', 'q1'], pass: 3 });
    expect(loadSession(storage, ['q1', 'q2'])).toEqual({ queue: ['q2', 'q1'], pass: 3, filter: null });
  });

  it('round-trips an active selection filter', () => {
    const storage = memoryStorage();
    saveSession(storage, {
      queue: ['q1'], pass: 1,
      filter: { tags: ['give way'], search: 'small' },
    });
    expect(loadSession(storage, ['q1'])).toEqual({
      queue: ['q1'], pass: 1,
      filter: { tags: ['give way'], search: 'small' },
    });
  });

  it('round-trips a mistakes-only selection', () => {
    const storage = memoryStorage();
    saveSession(storage, {
      queue: ['q2', 'q1'], pass: 2,
      filter: { tags: [], search: '', mistakesOnly: true },
    });
    expect(loadSession(storage, ['q1', 'q2'])).toEqual({
      queue: ['q2', 'q1'], pass: 2,
      filter: { tags: [], search: '', mistakesOnly: true },
    });
  });

  it('drops a stored mistakesOnly that is not exactly true', () => {
    for (const mistakesOnly of ['true', 1, null, false, {}]) {
      const storage = memoryStorage({
        [SESSION_KEY]: JSON.stringify({
          queue: ['q1'], pass: 1,
          filter: { tags: ['lights'], search: '', mistakesOnly },
        }),
      });
      expect(loadSession(storage, ['q1'])).toEqual({
        queue: ['q1'], pass: 1,
        filter: { tags: ['lights'], search: '' },
      });
    }
  });

  it('round-trips practice of a study lesson\'s topic', () => {
    const storage = memoryStorage();
    saveSession(storage, {
      queue: ['q1', 'q2'], pass: 1,
      filter: { tags: [], search: '', topicId: 'anchoring' },
    });
    expect(loadSession(storage, ['q1', 'q2'])).toEqual({
      queue: ['q1', 'q2'], pass: 1,
      filter: { tags: [], search: '', topicId: 'anchoring' },
    });
  });

  it('drops a stored topicId that is not a string', () => {
    for (const topicId of [1, null, true, ['anchoring'], {}]) {
      const storage = memoryStorage({
        [SESSION_KEY]: JSON.stringify({
          queue: ['q1'], pass: 1,
          filter: { tags: [], search: '', topicId },
        }),
      });
      expect(loadSession(storage, ['q1'])).toEqual({
        queue: ['q1'], pass: 1,
        filter: { tags: [], search: '' },
      });
    }
  });

  it('round-trips the bank ids recorded with the session', () => {
    const storage = memoryStorage();
    saveSession(storage, { queue: ['q2'], pass: 1, filter: null, bankIds: ['q1', 'q2'] });
    expect(loadSession(storage, ['q1', 'q2', 'q3'])).toEqual({
      queue: ['q2'], pass: 1, filter: null, bankIds: ['q1', 'q2'],
    });
  });

  it('loads a malformed bankIds as absent and keeps the rest of the session', () => {
    for (const bankIds of ['q1', 1, null, true, {}, ['q1', 2], [['q1']]]) {
      const storage = memoryStorage({
        [SESSION_KEY]: JSON.stringify({ queue: ['q1'], pass: 2, filter: { tags: ['lights'], search: '' }, bankIds }),
      });
      const session = loadSession(storage, ['q1']);
      expect(session).toEqual({ queue: ['q1'], pass: 2, filter: { tags: ['lights'], search: '' } });
      expect(session).not.toHaveProperty('bankIds');
    }
  });

  it('loads a session saved without bankIds', () => {
    const storage = memoryStorage({
      [SESSION_KEY]: JSON.stringify({ queue: ['q2', 'q1'], pass: 3, filter: null }),
    });
    const session = loadSession(storage, ['q1', 'q2']);
    expect(session).toEqual({ queue: ['q2', 'q1'], pass: 3, filter: null });
    expect(session).not.toHaveProperty('bankIds');
  });

  it('discards a stored session referencing questions no longer in the bank', () => {
    const storage = memoryStorage({
      [SESSION_KEY]: JSON.stringify({ queue: ['q1', 'removed'], pass: 1 }),
    });
    expect(loadSession(storage, ['q1', 'q2'])).toBeNull();
  });

  it('discards corrupt or empty sessions', () => {
    expect(loadSession(memoryStorage({ [SESSION_KEY]: '][' }), ['q1'])).toBeNull();
    expect(loadSession(
      memoryStorage({ [SESSION_KEY]: JSON.stringify({ queue: [], pass: 1 }) }),
      ['q1'],
    )).toBeNull();
  });
});

describe('studied lessons', () => {
  it('starts with nothing studied and round-trips through storage', () => {
    const storage = memoryStorage();
    expect(loadStudied(storage)).toEqual([]);
    saveStudied(storage, ['licences', 'registration']);
    expect(loadStudied(storage)).toEqual(['licences', 'registration']);
  });

  it('marks a lesson studied once, however often it is read', () => {
    const once = markStudied([], 'licences');
    expect(once).toEqual(['licences']);
    expect(markStudied(once, 'licences')).toEqual(['licences']);
    expect(markStudied(once, 'registration')).toEqual(['licences', 'registration']);
  });

  it('leaves the list it was given unchanged', () => {
    const studied = ['licences'];
    markStudied(studied, 'registration');
    expect(studied).toEqual(['licences']);
  });

  it('keeps studied lessons apart from question progress', () => {
    const storage = memoryStorage();
    saveStudied(storage, ['licences']);
    expect(loadProgress(storage)).toEqual(emptyProgress());
    saveProgress(storage, recordAnswer(emptyProgress(), 'q1', true, fixedNow));
    expect(loadStudied(storage)).toEqual(['licences']);
  });

  it('recovers from corrupt or unrecognised stored data', () => {
    for (const raw of ['][', 'null', '[]', '{"version":2,"studied":["licences"]}', '{"version":1,"studied":"licences"}']) {
      expect(loadStudied(memoryStorage({ [STUDY_KEY]: raw })), raw).toEqual([]);
    }
  });

  it('drops stored entries that are not topic ids', () => {
    const storage = memoryStorage({
      [STUDY_KEY]: JSON.stringify({ version: 1, studied: ['licences', 3, null, 'anchoring'] }),
    });
    expect(loadStudied(storage)).toEqual(['licences', 'anchoring']);
  });
});
