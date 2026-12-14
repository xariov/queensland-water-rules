import { describe, expect, it } from 'vitest';
import { validateScene } from './validate.ts';
import { scenarios } from './scenarios.ts';
import type { Scene, Vessel } from './model.ts';

const base: Scene = {
  id: 'test',
  title: 'Test scene',
  layout: { kind: 'openWater', width: 100, height: 100 },
  vessels: [],
};

describe('validateScene', () => {
  it('accepts every spike scenario', () => {
    for (const scene of scenarios) {
      expect(validateScene(scene), scene.id).toEqual([]);
    }
  });

  it('rejects a vessel outside the water frame', () => {
    const problems = validateScene({
      ...base,
      vessels: [{ id: 'A', x: 500, y: 0, heading: 0 }],
    });
    expect(problems.join(' ')).toContain('outside the water frame');
  });

  it('rejects duplicate vessel ids and bad labels', () => {
    const problems = validateScene({
      ...base,
      vessels: [
        { id: 'A', x: 0, y: 0, heading: 0 },
        { id: 'A', x: 10, y: 10, heading: 90 },
        { id: 'long', x: -10, y: -10, heading: 45 },
      ],
    });
    expect(problems.join(' ')).toContain("duplicate vessel id 'A'");
    expect(problems.join(' ')).toContain('single capital letters');
  });

  it('rejects headings outside the compass range', () => {
    const problems = validateScene({
      ...base,
      vessels: [{ id: 'A', x: 0, y: 0, heading: 360 }],
    });
    expect(problems.join(' ')).toContain('outside [0, 360)');
  });

  it('rejects sails on a non-sailboat and trawling on a non-trawler', () => {
    const problems = validateScene({
      ...base,
      vessels: [
        { id: 'A', x: 0, y: 0, heading: 0, sails: 'up' },
        { id: 'B', x: 10, y: 10, heading: 0, trawling: true },
      ],
    });
    expect(problems.join(' ')).toContain('declares sails');
    expect(problems.join(' ')).toContain('declares trawling');
  });

  it('rejects towing on any vessel but a powerboat or PWC', () => {
    const kinds = ['sailboat', 'paddlecraft', 'ship', 'fishingVessel'] as const;
    for (const vesselKind of kinds) {
      const problems = validateScene({
        ...base,
        vessels: [{ id: 'A', vesselKind, x: 0, y: 0, heading: 0, towing: 'skier' }],
      });
      expect(problems, vesselKind).toContain(`vessel 'A' of kind '${vesselKind}' cannot tow a skier or tube`);
    }
  });

  it('accepts towing in a day scene on a vessel with no kind, a powerboat and a PWC', () => {
    const vessels: Vessel[] = [
      { id: 'A', x: -30, y: 0, heading: 0, towing: 'skier' },
      { id: 'B', vesselKind: 'powerboat', x: 0, y: 0, heading: 0, towing: 'tube' },
      { id: 'C', vesselKind: 'pwc', x: 30, y: 0, heading: 0, towing: 'skier' },
    ];
    for (const vessel of vessels) {
      expect(validateScene({ ...base, vessels: [vessel] }), vessel.vesselKind ?? 'no kind').toEqual([]);
    }
  });

  it('rejects an anchored vessel with a movement', () => {
    const problems = validateScene({
      ...base,
      vessels: [{ id: 'A', x: 0, y: 0, heading: 0, anchored: true, movement: { kind: 'straight' } }],
    });
    expect(problems.join(' ')).toContain('cannot also move');
  });

  it('rejects passing astern of an unknown or self vessel', () => {
    const problems = validateScene({
      ...base,
      vessels: [
        { id: 'A', x: 0, y: 0, heading: 0, movement: { kind: 'asternOf', vessel: 'Z' } },
        { id: 'B', x: 10, y: 10, heading: 0, movement: { kind: 'asternOf', vessel: 'B' } },
      ],
    });
    expect(problems.join(' ')).toContain("unknown vessel 'Z'");
    expect(problems.join(' ')).toContain('astern of itself');
  });

  it('rejects unknown mark types and piles on non-lateral marks', () => {
    const problems = validateScene({
      ...base,
      layout: {
        kind: 'openWater', width: 100, height: 100,
        features: [
          { kind: 'mark', id: 'm1', markType: 'sideways' as never, x: 0, y: 0 },
          { kind: 'mark', id: 'm2', markType: 'cardinalNorth', structure: 'pile', x: 10, y: 10 },
        ],
      },
    });
    expect(problems.join(' ')).toContain('unknown markType');
    expect(problems.join(' ')).toContain('only drawn for lateral marks');
  });

  it('rejects a distance ring circling an unknown id', () => {
    const problems = validateScene({
      ...base,
      layout: {
        kind: 'openWater', width: 100, height: 100,
        features: [
          { kind: 'distanceRing', id: 'ring', around: 'Q', radius: 30, label: '30 m' },
        ],
      },
    });
    expect(problems.join(' ')).toContain("unknown id 'Q'");
  });

  it('rejects a jetty on a side with no shore', () => {
    const problems = validateScene({
      ...base,
      layout: {
        kind: 'openWater', width: 100, height: 100,
        features: [{ kind: 'jetty', id: 'j', side: 'south', at: 0, length: 12 }],
      },
    });
    expect(problems.join(' ')).toContain('no shore');
  });

  it('rejects duplicate shores and out-of-range shore depths', () => {
    const problems = validateScene({
      ...base,
      layout: {
        kind: 'openWater', width: 100, height: 100,
        shores: [
          { side: 'south', depth: 20 },
          { side: 'south', depth: 80 },
        ],
      },
    });
    expect(problems.join(' ')).toContain('duplicate shore');
    expect(problems.join(' ')).toContain('depth 80');
  });

  it('requires lights and forbids vessels in a lights view', () => {
    const problems = validateScene({
      ...base,
      layout: { kind: 'lightsView', lights: [] },
      vessels: [{ id: 'A', x: 0, y: 0, heading: 0 }],
    });
    expect(problems.join(' ')).toContain('at least one light');
    expect(problems.join(' ')).toContain('must not declare vessels');
  });

  it('rejects bow-on sidelights drawn the wrong way round', () => {
    const problems = validateScene({
      ...base,
      layout: {
        kind: 'lightsView',
        lights: [
          { color: 'red', x: 44, y: 31 },
          { color: 'green', x: 56, y: 31 },
        ],
      },
    });
    expect(problems.join(' ')).toContain('mirror rule');
  });

  it('accepts bow-on sidelights with green on the left and red on the right', () => {
    const problems = validateScene({
      ...base,
      layout: {
        kind: 'lightsView',
        lights: [
          { color: 'white', x: 50, y: 22, size: 'small' },
          { color: 'green', x: 44, y: 31 },
          { color: 'red', x: 56, y: 31 },
        ],
      },
    });
    expect(problems).toEqual([]);
  });

  it("accepts a trawler's green over white all-round lights above correct sidelights", () => {
    const problems = validateScene({
      ...base,
      layout: {
        kind: 'lightsView',
        lights: [
          { color: 'green', x: 50, y: 18 },
          { color: 'white', x: 50, y: 22 },
          { color: 'green', x: 44, y: 31 },
          { color: 'red', x: 56, y: 31 },
        ],
      },
    });
    expect(problems).toEqual([]);
  });

  it('accepts a lone red or lone green sidelight', () => {
    for (const color of ['red', 'green'] as const) {
      const problems = validateScene({
        ...base,
        layout: { kind: 'lightsView', lights: [{ color, x: 50, y: 31 }] },
      });
      expect(problems, color).toEqual([]);
    }
  });

  it('rejects unknown card icons and night cards', () => {
    const problems = validateScene({
      ...base,
      night: true,
      layout: { kind: 'card', icon: 'sextant' as never },
    });
    expect(problems.join(' ')).toContain("unknown icon 'sextant'");
    expect(problems.join(' ')).toContain('do not support night');
  });

  it('rejects a card badge longer than 5 characters', () => {
    const problems = validateScene({
      ...base,
      layout: { kind: 'card', icon: 'lifejacket', badge: '4.8 m+' },
    });
    expect(problems.join(' ')).toContain('card badge is longer than 5 characters');
  });

  it('accepts a card badge of exactly 5 characters', () => {
    const problems = validateScene({
      ...base,
      layout: { kind: 'card', icon: 'lifejacket', badge: '4.8 m' },
    });
    expect(problems).toEqual([]);
  });

  it('rejects night scenes with a fishing vessel, ship or towing vessel', () => {
    const cases: [string, Vessel, string][] = [
      ['trawler', { id: 'A', vesselKind: 'fishingVessel', trawling: true, x: 0, y: 0, heading: 0 }, 'a fishing vessel'],
      ['fishing vessel', { id: 'A', vesselKind: 'fishingVessel', x: 0, y: 0, heading: 0 }, 'a fishing vessel'],
      ['ship', { id: 'A', vesselKind: 'ship', x: 0, y: 0, heading: 0 }, 'a ship'],
      ['ski tow', { id: 'A', x: 0, y: 0, heading: 0, towing: 'skier' }, 'a towing vessel'],
    ];
    for (const [name, vessel, kind] of cases) {
      const problems = validateScene({ ...base, night: true, vessels: [vessel] }).join(' ');
      expect(problems, name).toContain(`vessel 'A' is ${kind}`);
      expect(problems, name).toContain('lightsView');
    }
  });

  it('rejects a night channel scene with a ship', () => {
    const problems = validateScene({
      ...base,
      night: true,
      layout: { kind: 'channel', length: 160, channelWidth: 40, upstream: 'north' },
      vessels: [{ id: 'S', vesselKind: 'ship', x: 0, y: 0, heading: 0 }],
    });
    expect(problems.join(' ')).toContain("vessel 'S' is a ship");
  });

  it('rejects a fishing vessel or ship at night even when anchored or moored', () => {
    const problems = validateScene({
      ...base,
      night: true,
      vessels: [
        { id: 'A', vesselKind: 'fishingVessel', x: 0, y: 0, heading: 0, anchored: true },
        { id: 'B', vesselKind: 'ship', x: 20, y: 20, heading: 0, moored: true },
      ],
    });
    expect(problems.join(' ')).toContain("vessel 'A' is a fishing vessel");
    expect(problems.join(' ')).toContain("vessel 'B' is a ship");
  });

  it('accepts a fishing vessel, ship and towing vessel by day', () => {
    const problems = validateScene({
      ...base,
      vessels: [
        { id: 'A', vesselKind: 'fishingVessel', trawling: true, x: -30, y: -30, heading: 0 },
        { id: 'B', vesselKind: 'fishingVessel', x: 30, y: -30, heading: 0 },
        { id: 'C', vesselKind: 'ship', x: -30, y: 30, heading: 0 },
        { id: 'D', x: 30, y: 30, heading: 0, towing: 'skier' },
      ],
    });
    expect(problems).toEqual([]);
  });

  it('accepts a night scene whose lights the top-down view can draw', () => {
    const problems = validateScene({
      ...base,
      night: true,
      vessels: [
        { id: 'A', x: -30, y: -30, heading: 0, movement: { kind: 'straight', distance: 20 } },
        { id: 'B', vesselKind: 'sailboat', sails: 'up', x: 30, y: -30, heading: 180 },
        { id: 'C', vesselKind: 'paddlecraft', x: -30, y: 30, heading: 90 },
        { id: 'D', x: 30, y: 30, heading: 0, anchored: true },
      ],
    });
    expect(problems).toEqual([]);
  });

  it('rejects a swimmer outside the frame', () => {
    const problems = validateScene({
      ...base,
      swimmers: [{ x: 300, y: 0 }],
    });
    expect(problems.join(' ')).toContain('outside the water frame');
  });
});
