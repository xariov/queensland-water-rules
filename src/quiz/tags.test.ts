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

  it.each([
    'Which beacon satisfies the EPIRB carriage requirement?',
    'Can a PWC rider use a personal locator beacon (PLB) instead of carrying an EPIRB?',
    'You have activated your EPIRB after your boat started sinking. How do you manage the beacon while you wait?',
    'You steer for a prominent landmark on the headland. What should you check first?',
  ])('does not read an EPIRB, locator beacon or landmark as a mark: %s', (stem) => {
    expect(deriveTags(questionWith(stem))).not.toContain('buoys and marks');
  });

  it.each([
    'The fish always seem to bite beside a beacon in the shipping fairway. May you anchor there?',
    'A pile beacon stands at the edge of the river. Which side do you pass it on?',
    'At a port entrance you see a pair of leads, two beacons standing one behind the other. What does it mean when you line them up?',
    'You see a buoy ahead with a green conical top. Which side do you pass it on?',
    'You see a cardinal mark ahead. Where is the safe water?',
  ])('tags buoys and marks wording: %s', (stem) => {
    expect(deriveTags(questionWith(stem))).toContain('buoys and marks');
  });
});

describe('buoys and marks tag in the bank', () => {
  it('leaves off EPIRB and personal locator beacon questions', () => {
    for (const id of ['safety-epirb-406', 'safety-plb-on-pwc', 'prep-epirb-leave-on']) {
      const question = allQuestions.find((candidate) => candidate.id === id);
      expect(question, id).toBeDefined();
      expect(question!.tags, id).not.toContain('buoys and marks');
      expect(question!.tags, id).toContain('epirb');
    }
  });

  it('keeps every lateral and cardinal marks question', () => {
    const marks = allQuestions.filter((question) => ['lateral-marks', 'cardinal-marks'].includes(question.topicId));
    expect(marks.length).toBeGreaterThan(0);
    for (const question of marks) {
      expect(question.tags, question.id).toContain('buoys and marks');
    }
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
