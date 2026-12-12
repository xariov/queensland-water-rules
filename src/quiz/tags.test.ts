import { readFileSync } from 'node:fs';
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

  it.each([
    'A large ship at speed needs a long way to stop. How far does it travel?',
    'You shut the throttle from full speed. How far does a PWC keep going?',
    'You put the engine into reverse at low speed. Which way does the stern walk?',
    'Your tender has a top speed of 6 knots. Which lights must it show?',
    'Your speed boat can plane. What must you check first?',
    'You are being overtaken. Must you hold course and speed?',
  ])('does not read how fast a boat is going as a speed limit: %s', (stem) => {
    expect(deriveTags(questionWith(stem))).not.toContain('speed limits');
  });

  it.each([
    'What speed limit applies?',
    'What is the maximum speed within 30 metres?',
    'What does the safe speed rule require at night?',
  ])('tags speed limits wording: %s', (stem) => {
    expect(deriveTags(questionWith(stem))).toContain('speed limits');
  });

  it.each([
    'You are sailing with the wind on your port side. Who must keep clear?',
    'Another sailing boat has the wind on its starboard side. Who gives way?',
    'Both sailing boats have the wind on the same side. Who must keep clear?',
    'You cannot tell which side the other boat has the wind on. What must you do?',
    'You are to windward of another sailing boat. Who must keep clear?',
    'You are to leeward of another sailing boat. Who must keep clear?',
  ])("does not read a sailing boat's wind side as weather: %s", (stem) => {
    expect(deriveTags(questionWith(stem))).not.toContain('weather');
  });

  it.each([
    'A strong wind warning is current for your area. What should you do?',
    'You are anchored and the wind is now rising sharply. What should you do?',
    'You are picking up a mooring in a fresh wind. Which way do you approach it?',
    'It is too windy to cross the bay. What should you do?',
    'A strong crosswind pushes you off the ramp. What should you do?',
  ])('tags weather wording: %s', (stem) => {
    expect(deriveTags(questionWith(stem))).toContain('weather');
  });

  it.each([
    'Which VHF channel do you use?',
    'Which is the VHF distress channel?',
    'You listen on channel 67. What will you hear?',
  ])('does not read a radio channel as a channel: %s', (stem) => {
    expect(deriveTags(questionWith(stem))).not.toContain('channels');
  });

  it.each([
    'You are heading up a marked channel. Where should you keep?',
    'You need to cross a busy shipping channel. What is the correct way to do it?',
    'You are sailing across a dredged channel as a big ship approaches. What do you do?',
    'You ride a PWC through Paradise Point Channel. What limit applies?',
  ])('tags channels wording: %s', (stem) => {
    expect(deriveTags(questionWith(stem))).toContain('channels');
  });

  it('uses no regex lookbehind, which Safari before 16.4 cannot parse', () => {
    const source = readFileSync(new URL('./tags.ts', import.meta.url), 'utf8');
    expect(source).not.toMatch(/\(\?<[=!]/);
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

describe('speed limits tag in the bank', () => {
  it('leaves off questions that only say how fast a boat is going', () => {
    for (const id of [
      'gw-overtaken-hold-course',
      'gw-ship-stopping-distance',
      'lights-own-under-7-slow',
      'ops-reg-planing-height',
      'pwc-extra-turning-at-speed',
      'pwctow-pwc-stopping-distance',
      'sea-prop-walk-astern',
      'sea-pivot-stern-swings',
    ]) {
      const question = allQuestions.find((candidate) => candidate.id === id);
      expect(question, id).toBeDefined();
      expect(question!.tags, id).not.toContain('speed limits');
    }
  });

  it('keeps every speed and distance question and every question that says "speed limit"', () => {
    const speedLimits = allQuestions.filter(
      (question) => question.topicId === 'speed-distance' || /speed limit/i.test(question.question),
    );
    expect(speedLimits.some((question) => question.topicId !== 'speed-distance')).toBe(true);
    for (const question of speedLimits) {
      expect(question.tags, question.id).toContain('speed limits');
    }
  });
});

describe('weather tag in the bank', () => {
  it("leaves off questions that only give a sailing boat's wind side", () => {
    for (const id of ['sail-meets-sail-wind-different-sides', 'sail-meets-sail-wind-same-side', 'sail-meets-sail-unknown-tack']) {
      const question = allQuestions.find((candidate) => candidate.id === id);
      expect(question, id).toBeDefined();
      expect(question!.tags, id).not.toContain('weather');
      expect(question!.tags, id).toContain('sailing vessels');
    }
  });

  it('keeps every weather topic question', () => {
    const weather = allQuestions.filter((question) => question.topicId === 'weather');
    expect(weather.length).toBeGreaterThan(0);
    for (const question of weather) {
      expect(question.tags, question.id).toContain('weather');
    }
  });
});

describe('channels tag in the bank', () => {
  it('leaves off the VHF distress channel question', () => {
    const question = allQuestions.find((candidate) => candidate.id === 'prep-vhf-16');
    expect(question).toBeDefined();
    expect(question!.tags).not.toContain('channels');
    expect(question!.tags).toContain('marine radio');
  });

  it('keeps every channels and traffic and lateral marks question', () => {
    const channels = allQuestions.filter((question) => ['channels-traffic', 'lateral-marks'].includes(question.topicId));
    expect(channels.length).toBeGreaterThan(0);
    for (const question of channels) {
      expect(question.tags, question.id).toContain('channels');
    }
  });
});
