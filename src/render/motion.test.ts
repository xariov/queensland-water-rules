import { describe, expect, it } from 'vitest';
import { allQuestions } from '../quiz/bank/index.ts';
import type { Scene, Vessel } from '../scene/model.ts';
import { renderChannel } from './channel.ts';
import type { MovementPath } from './context.ts';
import {
  add, dot, headingToVector, multiply, pointOnCircle, subtract, vec, type Vec,
} from './geometry.ts';
import { movementPath } from './motion.ts';
import { renderOpenWater } from './openWater.ts';
import type { PathSegment } from './path.ts';
import { vesselDimensions } from './vessels.ts';

const SAMPLES_PER_SEGMENT = 64;

/** Point at parameter t (0 to 1) along a path segment. */
function pointOnSegment(segment: PathSegment, t: number): Vec {
  const u = 1 - t;
  switch (segment.kind) {
    case 'line':
      return add(multiply(segment.from, u), multiply(segment.to, t));
    case 'quadratic':
      return add(
        add(multiply(segment.from, u * u), multiply(segment.control, 2 * u * t)),
        multiply(segment.to, t * t),
      );
    case 'cubic':
      return add(
        add(multiply(segment.from, u * u * u), multiply(segment.control1, 3 * u * u * t)),
        add(multiply(segment.control2, 3 * u * t * t), multiply(segment.to, t * t * t)),
      );
    case 'arc': {
      const sweep = ((segment.toDegrees - segment.fromDegrees) % 360 + 360) % 360;
      return pointOnCircle(segment.center, segment.radius, segment.fromDegrees + sweep * t);
    }
  }
}

function samplePath(path: MovementPath): Vec[] {
  const points: Vec[] = [];
  for (const segment of path.segments) {
    for (let step = 0; step <= SAMPLES_PER_SEGMENT; step += 1) {
      points.push(pointOnSegment(segment, step / SAMPLES_PER_SEGMENT));
    }
  }
  return points;
}

/**
 * A point relative to the target's track line, which runs through the
 * target's starting position along its heading: how far ahead of the
 * target's center it lies, and which side of the line (by sign).
 */
function trackFrame(target: Vessel): (point: Vec) => { along: number; side: number } {
  const origin = vec(target.x, target.y);
  const forward = headingToVector(target.heading);
  return (point) => {
    const offset = subtract(point, origin);
    return {
      along: dot(offset, forward),
      side: forward.x * offset.y - forward.y * offset.x,
    };
  };
}

/** Along-track distances where the sampled path crosses the target's track line. */
function trackCrossings(path: MovementPath, target: Vessel): number[] {
  const toFrame = trackFrame(target);
  const samples = samplePath(path).map(toFrame);
  const crossings: number[] = [];
  for (let index = 1; index < samples.length; index += 1) {
    const before = samples[index - 1];
    const after = samples[index];
    if (Math.sign(before.side) === Math.sign(after.side)) continue;
    const t = before.side / (before.side - after.side);
    crossings.push(before.along + (after.along - before.along) * t);
  }
  return crossings;
}

/** Along-track distance of the target's stern from its center. */
const sternAlong = (target: Vessel): number => -vesselDimensions(target).length / 2;

function expectPassesAstern(path: MovementPath | null, target: Vessel, label: string): void {
  expect(path, label).not.toBeNull();
  if (!path) return;
  const stern = sternAlong(target);
  expect(trackFrame(target)(path.end).along, `${label}: path end`).toBeLessThan(stern);
  for (const crossing of trackCrossings(path, target)) {
    expect(crossing, `${label}: crosses the track line`).toBeLessThan(stern);
  }
}

/** The movement path exactly as the scene's own layout renderer builds it. */
function layoutMovementPath(scene: Scene, vessel: Vessel): MovementPath | null {
  switch (scene.layout.kind) {
    case 'openWater':
      return renderOpenWater(scene.layout, scene.vessels).movementPath(vessel);
    case 'channel':
      return renderChannel(scene.layout, scene.vessels).movementPath(vessel);
    default:
      throw new Error(`${scene.id}: asternOf movement in a ${scene.layout.kind} layout`);
  }
}

describe('asternOf movement path', () => {
  // A heads east, B heads north across A's bow from A's starboard side.
  const target: Vessel = { id: 'B', x: 18, y: 38, heading: 0 };
  const giveWay: Vessel = {
    id: 'A', x: -32, y: 8, heading: 90, movement: { kind: 'asternOf', vessel: 'B' },
  };
  const path = movementPath(giveWay, [giveWay, target], 40);

  it('ends behind the target vessel\'s stern', () => {
    expect(path).not.toBeNull();
    const end = trackFrame(target)(path!.end);
    expect(end.along).toBeLessThan(sternAlong(target));
  });

  it('never crosses the target\'s track line ahead of its stern', () => {
    expect(path).not.toBeNull();
    for (const crossing of trackCrossings(path!, target)) {
      expect(crossing).toBeLessThan(sternAlong(target));
    }
  });

  it('flags a path that crosses ahead of the target', () => {
    // A straight run across B's bow is the behavior the check must catch.
    const ahead: MovementPath = {
      segments: [{ kind: 'line', from: vec(-20, -10), to: vec(40, -10) }],
      end: vec(40, -10),
      endTangentDegrees: 90,
    };
    const crossings = trackCrossings(ahead, target);
    expect(crossings).toHaveLength(1);
    expect(crossings[0]).toBeGreaterThan(sternAlong(target));
  });
});

describe('every bank give-way animation', () => {
  const cases = allQuestions.flatMap((question) =>
    question.scene.vessels
      .filter((vessel) => vessel.movement?.kind === 'asternOf')
      .map((vessel) => ({ label: `${question.id} vessel ${vessel.id}`, question, vessel })));

  it('has asternOf scenes to check', () => {
    expect(cases.length).toBeGreaterThan(0);
  });

  it.each(cases)('$label passes astern of the vessel it gives way to', ({ label, question, vessel }) => {
    const movement = vessel.movement;
    if (movement?.kind !== 'asternOf') throw new Error(`${label}: not an asternOf movement`);
    const target = question.scene.vessels.find((candidate) => candidate.id === movement.vessel);
    expect(target, `${label}: target vessel`).toBeDefined();
    if (!target) return;
    expectPassesAstern(layoutMovementPath(question.scene, vessel), target, label);
  });
});
