import { describe, expect, it } from 'vitest';
import type { Question } from '../src/quiz/model.ts';
import type { Layout, WaterFeature } from '../src/scene/model.ts';
import { applyScenePatch, type ScenePatch } from './scenePatches.ts';

/** A small in-memory question showing the given scene layout. */
function question(layout: Layout): Question {
  return {
    id: 'test-question',
    topicId: 'lifejacket-types',
    question: 'Which is right?',
    options: ['This one.', 'That one.'],
    correctIndex: 0,
    explanation: 'Because.',
    citations: [],
    scene: { id: 'test-question', title: 'A test scene', layout, vessels: [] },
  };
}

function cardQuestion(): Question {
  return question({ kind: 'card', icon: 'lifejacket', label: 'Level 100 lifejacket', badge: 'x4' });
}

function lightsViewQuestion(): Question {
  return question({
    kind: 'lightsView',
    lights: [{ color: 'red', x: 40, y: 30 }, { color: 'green', x: 60, y: 30 }],
    silhouette: 'sailboat',
  });
}

function ringsQuestion(kind: 'openWater' | 'channel'): Question {
  const features: WaterFeature[] = [
    { kind: 'mark', id: 'p1', markType: 'lateralPort', x: -20, y: 0 },
    { kind: 'distanceRing', id: 'ring30', around: 'A', radius: 30, label: '30 m' },
    { kind: 'distanceRing', id: 'ring60', around: 'A', radius: 60, label: '60 m' },
  ];
  return question(kind === 'openWater'
    ? { kind, width: 130, height: 110, features }
    : { kind, length: 150, channelWidth: 50, upstream: 'north', features });
}

/** The labels of the scene's distance rings, by ring id. */
function ringLabels(patched: Question): Record<string, string> {
  const layout = patched.scene.layout;
  if (layout.kind !== 'openWater' && layout.kind !== 'channel') return {};
  return Object.fromEntries((layout.features ?? []).flatMap(
    (feature) => (feature.kind === 'distanceRing' ? [[feature.id, feature.label]] : []),
  ));
}

describe('applyScenePatch on a card', () => {
  it('sets the label', () => {
    const patched = cardQuestion();
    expect(applyScenePatch(patched, { label: 'Lifejacket' })).toBe(true);
    expect(patched.scene.layout).toEqual({ kind: 'card', icon: 'lifejacket', label: 'Lifejacket', badge: 'x4' });
  });

  it('removes the label with null', () => {
    const patched = cardQuestion();
    expect(applyScenePatch(patched, { label: null })).toBe(true);
    expect(patched.scene.layout).toEqual({ kind: 'card', icon: 'lifejacket', badge: 'x4' });
    expect('label' in patched.scene.layout).toBe(false);
  });

  it('sets the badge', () => {
    const patched = cardQuestion();
    expect(applyScenePatch(patched, { badge: 'x2' })).toBe(true);
    expect(patched.scene.layout).toEqual({ kind: 'card', icon: 'lifejacket', label: 'Level 100 lifejacket', badge: 'x2' });
  });

  it('removes the badge with null', () => {
    const patched = cardQuestion();
    expect(applyScenePatch(patched, { badge: null })).toBe(true);
    expect(patched.scene.layout).toEqual({ kind: 'card', icon: 'lifejacket', label: 'Level 100 lifejacket' });
    expect('badge' in patched.scene.layout).toBe(false);
  });

  it('replaces the icon', () => {
    const patched = cardQuestion();
    expect(applyScenePatch(patched, { icon: 'lifebuoy' })).toBe(true);
    expect(patched.scene.layout).toEqual({ kind: 'card', icon: 'lifebuoy', label: 'Level 100 lifejacket', badge: 'x4' });
  });
});

describe('applyScenePatch on a lights view', () => {
  it('replaces the silhouette', () => {
    const patched = lightsViewQuestion();
    expect(applyScenePatch(patched, { silhouette: 'none' })).toBe(true);
    expect(patched.scene.layout).toMatchObject({ kind: 'lightsView', silhouette: 'none' });
  });
});

describe.each(['openWater', 'channel'] as const)('applyScenePatch rings on a %s layout', (kind) => {
  it('relabels the ring with the patched id only', () => {
    const patched = ringsQuestion(kind);
    expect(applyScenePatch(patched, { rings: [{ id: 'ring60', label: 'Keep clear' }] })).toBe(true);
    expect(ringLabels(patched)).toEqual({ ring30: '30 m', ring60: 'Keep clear' });
  });

  it('relabels every ring with *', () => {
    const patched = ringsQuestion(kind);
    expect(applyScenePatch(patched, { rings: [{ id: '*', label: '?' }] })).toBe(true);
    expect(ringLabels(patched)).toEqual({ ring30: '?', ring60: '?' });
  });
});

describe('applyScenePatch with patch fields that do not fit the scene', () => {
  const cases: [string, () => Question, ScenePatch][] = [
    ['a label patch on a lights view', lightsViewQuestion, { label: 'Sailing vessel' }],
    ['a silhouette patch on a card', cardQuestion, { silhouette: 'powerboat' }],
    ['a rings patch on a card', cardQuestion, { rings: [{ id: '*', label: '?' }] }],
    ['a rings patch naming no distance ring', () => ringsQuestion('openWater'), { rings: [{ id: 'ring90', label: '?' }] }],
  ];

  it.each(cases)('returns false and changes nothing for %s', (_name, makeQuestion, set) => {
    const patched = makeQuestion();
    const before = structuredClone(patched);
    expect(applyScenePatch(patched, set)).toBe(false);
    expect(patched).toStrictEqual(before);
  });
});
