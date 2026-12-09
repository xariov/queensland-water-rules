import { describe, expect, it } from 'vitest';
import { allQuestions } from './bank/index.ts';
import { cardScene } from './bank/scenes.ts';
import type { Question } from './model.ts';
import { deriveTags } from './tags.ts';

/** A question whose tags come only from its topic and the given stem. */
function questionWith(stem: string, topicId = 'boat-handling'): Question {
  return {
    id: 'tags-test',
    topicId,
    question: stem,
    options: ['Yes.', 'No.'],
    correctIndex: 0,
    explanation: 'Test question.',
    citations: [],
    scene: cardScene('tags-test', 'Test scene', 'chart'),
  };
}

describe('deriveTags', () => {
  it.each([
    'Two power-driven vessels meet head-on. What should each skipper do?',
    'You leave the bay between Skirmish Point and Comboyuro Point. Where does the need for an EPIRB begin?',
  ])('does not read a word that only starts with "ski" as skiing: %s', (stem) => {
    expect(deriveTags(questionWith(stem))).not.toContain('towing and skiing');
  });

  it.each([
    'You are towing a skier. Who must watch them?',
    'Where is waterskiing allowed on this lake?',
    'A water-skier falls. What do you do first?',
    'A rider on a tube falls off. What do you do first?',
    'A tug is towing a barge across your path. What do you do?',
  ])('tags towing and skiing wording: %s', (stem) => {
    expect(deriveTags(questionWith(stem))).toContain('towing and skiing');
  });

  it('tags every towing topic question from its topic', () => {
    expect(deriveTags(questionWith('Who must be aboard?', 'towing'))).toContain('towing and skiing');
  });
});

describe('towing and skiing tag in the bank', () => {
  it('leaves off questions that only say "skipper"', () => {
    for (const id of ['gwp-head-on', 'gw-crossing-give-way-starboard', 'ops-wl-why-matter', 'sea-forecast-before-during']) {
      const question = allQuestions.find((candidate) => candidate.id === id);
      expect(question, id).toBeDefined();
      expect(question!.tags, id).not.toContain('towing and skiing');
    }
  });

  it('keeps every towing topic question', () => {
    const towing = allQuestions.filter((question) => question.topicId === 'towing');
    expect(towing.length).toBeGreaterThan(0);
    for (const question of towing) {
      expect(question.tags, question.id).toContain('towing and skiing');
    }
  });
});
