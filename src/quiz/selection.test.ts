import { describe, expect, it } from 'vitest';
import {
  addNewQuestions, applyAnswer, currentQuestionId, newPass, removeQuestions, REQUEUE_DISTANCE, shuffled,
} from './selection.ts';
import type { PassPriority } from './selection.ts';

/** Deterministic random source cycling through the given values. */
function fixedRandom(values: number[]): () => number {
  let index = 0;
  return () => values[index++ % values.length];
}

const IDS = ['q1', 'q2', 'q3', 'q4', 'q5'];

/** A pass priority built from the ids last answered wrong and the ids never answered. */
function priorityFrom(wrong: readonly string[], unseen: readonly string[]): PassPriority {
  const wrongIds = new Set(wrong);
  const unseenIds = new Set(unseen);
  return { isWrong: (id) => wrongIds.has(id), isUnseen: (id) => unseenIds.has(id) };
}

/**
 * Assert the queue is exactly the given groups back to back, comparing each
 * segment's sorted contents so the check does not depend on shuffle order.
 */
function expectSegments(queue: readonly string[], groups: readonly string[][]): void {
  expect(queue).toHaveLength(groups.reduce((total, group) => total + group.length, 0));
  let start = 0;
  for (const group of groups) {
    expect(queue.slice(start, start + group.length).sort()).toEqual([...group].sort());
    start += group.length;
  }
}

const RANDOM_VALUES = [[0], [0.5], [0.3, 0.7, 0.1, 0.9], [0.99]];

describe('shuffled', () => {
  it('returns a permutation without mutating the input', () => {
    const input = [...IDS];
    const result = shuffled(input, fixedRandom([0.3, 0.7, 0.1, 0.9]));
    expect(input).toEqual(IDS);
    expect([...result].sort()).toEqual([...IDS].sort());
  });
});

describe('the practice queue', () => {
  it('deals every question exactly once when all answers are correct', () => {
    let state = newPass(IDS, fixedRandom([0.5]));
    const dealt: string[] = [];
    for (let i = 0; i < IDS.length; i++) {
      dealt.push(currentQuestionId(state)!);
      state = applyAnswer(state, IDS, fixedRandom([0.5]), true);
    }
    expect([...dealt].sort()).toEqual([...IDS].sort());
  });

  it('requeues a wrong answer into the bottom half of the remaining queue', () => {
    const longIds = Array.from({ length: 12 }, (_, i) => `n${i}`);
    let state = { queue: [...longIds], pass: 1 };
    const first = longIds[0];
    state = applyAnswer(state, longIds, fixedRandom([0]), false);
    expect(state.pass).toBe(1);
    // 11 remain, so it lands at floor(11/2) = 5 (also >= REQUEUE_DISTANCE).
    expect(state.queue.indexOf(first)).toBe(Math.max(REQUEUE_DISTANCE, 5));
    expect(state.queue.filter((id) => id === first)).toHaveLength(1);
  });

  it('requeues at the end when fewer questions remain than the requeue distance', () => {
    let state = { queue: ['q1', 'q2'], pass: 1 };
    state = applyAnswer(state, IDS, fixedRandom([0]), false);
    expect(state.queue).toEqual(['q2', 'q1']);
  });

  it('starts a new shuffled pass when the queue is exhausted', () => {
    let state = { queue: ['q3'], pass: 1 };
    state = applyAnswer(state, IDS, fixedRandom([0.2]), true);
    expect(state.pass).toBe(2);
    expect([...state.queue].sort()).toEqual([...IDS].sort());
  });

  it('a wrong answer on the final question stays in the current pass', () => {
    let state = { queue: ['q3'], pass: 1 };
    state = applyAnswer(state, IDS, fixedRandom([0.2]), false);
    expect(state.pass).toBe(1);
    expect(state.queue).toEqual(['q3']);
  });
});

describe('pass priority', () => {
  const priority = priorityFrom(['q4'], ['q2', 'q5']);

  it('deals every id once: last-wrong ids, then unseen ids, then the rest', () => {
    for (const values of RANDOM_VALUES) {
      const state = newPass(IDS, fixedRandom(values), 1, priority);
      expect(state.pass).toBe(1);
      expectSegments(state.queue, [['q4'], ['q2', 'q5'], ['q1', 'q3']]);
    }
  });

  it('groups an id that is both wrong and unseen as wrong', () => {
    const state = newPass(IDS, fixedRandom([0.3, 0.7, 0.1, 0.9]), 1, priorityFrom(['q4', 'q2'], ['q2', 'q5']));
    expectSegments(state.queue, [['q2', 'q4'], ['q5'], ['q1', 'q3']]);
  });

  it('without a priority still deals a permutation of all ids', () => {
    const state = newPass(IDS, fixedRandom([0.3, 0.7, 0.1, 0.9]));
    expect(state.pass).toBe(1);
    expectSegments(state.queue, [IDS]);
  });

  it('puts unseen ids first when nothing was answered wrong', () => {
    const state = newPass(IDS, fixedRandom([0.3, 0.7, 0.1, 0.9]), 1, priorityFrom([], ['q2', 'q5']));
    expectSegments(state.queue, [['q2', 'q5'], ['q1', 'q3', 'q4']]);
  });

  it('deals a permutation of all ids when nothing is wrong or unseen', () => {
    const state = newPass(IDS, fixedRandom([0.3, 0.7, 0.1, 0.9]), 1, priorityFrom([], []));
    expectSegments(state.queue, [IDS]);
  });

  it('applies the priority when an exhausted queue rolls over into a new pass', () => {
    const state = applyAnswer({ queue: ['q3'], pass: 1 }, IDS, fixedRandom([0.3, 0.7, 0.1, 0.9]), true, priority);
    expect(state.pass).toBe(2);
    expectSegments(state.queue, [['q4'], ['q2', 'q5'], ['q1', 'q3']]);
  });

  it('leaves the remaining queue and pass alone when the queue is not exhausted', () => {
    const state = applyAnswer(
      { queue: ['q1', 'q2', 'q3'], pass: 4 }, IDS, fixedRandom([0.3, 0.7, 0.1, 0.9]), true,
      priorityFrom(['q3'], ['q2']),
    );
    expect(state).toEqual({ queue: ['q2', 'q3'], pass: 4 });
  });
});

describe('removing questions from the queue', () => {
  it('drops the given ids and keeps the rest in order, in the same pass', () => {
    const state = { queue: ['q1', 'q2', 'q3', 'q4', 'q5'], pass: 3 };
    expect(removeQuestions(state, ['q4', 'q2'])).toEqual({ queue: ['q1', 'q3', 'q5'], pass: 3 });
  });

  it('can drop the current question, so the next one becomes current', () => {
    const state = { queue: ['q1', 'q2', 'q3'], pass: 1 };
    expect(currentQuestionId(removeQuestions(state, ['q1']))).toBe('q2');
  });

  it('ignores ids that are not queued and leaves the input unchanged', () => {
    const state = { queue: ['q1', 'q2'], pass: 1 };
    expect(removeQuestions(state, ['q9'])).toEqual({ queue: ['q1', 'q2'], pass: 1 });
    expect(removeQuestions(state, ['q1', 'q2']).queue).toEqual([]);
    expect(state).toEqual({ queue: ['q1', 'q2'], pass: 1 });
  });
});

describe('adding questions new to the bank', () => {
  it('puts the new ids straight after the current question, keeping the rest and the pass', () => {
    for (const values of RANDOM_VALUES) {
      const state = { queue: ['q1', 'q3', 'q2'], pass: 4 };
      const result = addNewQuestions(state, [...IDS, 'q6'], ['q1', 'q2', 'q3', 'q4'], fixedRandom(values));
      expect(result.pass).toBe(4);
      expect(result.queue[0]).toBe('q1');
      expectSegments(result.queue, [['q1'], ['q5', 'q6'], ['q3', 'q2']]);
      expect(result.queue.slice(3)).toEqual(['q3', 'q2']);
    }
  });

  it('skips ids already queued, ids outside the pool and ids already known', () => {
    const state = { queue: ['q1', 'q2'], pass: 1 };
    // q2 is queued though not known, q4 is known though not queued, and q5
    // is not known but outside the pool (another topic, say).
    const result = addNewQuestions(state, ['q1', 'q2', 'q3', 'q4'], ['q1', 'q4'], fixedRandom([0.5]));
    expect(result).toEqual({ queue: ['q1', 'q3', 'q2'], pass: 1 });
  });

  it('returns the state unchanged when nothing is new', () => {
    const state = { queue: ['q2', 'q1'], pass: 2 };
    expect(addNewQuestions(state, ['q1', 'q2', 'q3'], ['q1', 'q2', 'q3'], fixedRandom([0.5]))).toBe(state);
    expect(state).toEqual({ queue: ['q2', 'q1'], pass: 2 });
  });

  it('leaves the input state alone when it adds ids', () => {
    const state = { queue: ['q1', 'q2'], pass: 1 };
    addNewQuestions(state, IDS, ['q1', 'q2'], fixedRandom([0.5]));
    expect(state).toEqual({ queue: ['q1', 'q2'], pass: 1 });
  });
});
