import { describe, expect, it } from 'vitest';
import { headingToVector, pointOnCircle, vec } from './geometry.ts';

const expectVecClose = (actual: { x: number; y: number }, expected: { x: number; y: number }) => {
  expect(actual.x).toBeCloseTo(expected.x, 6);
  expect(actual.y).toBeCloseTo(expected.y, 6);
};

describe('headingToVector', () => {
  it('maps compass cardinal directions to screen vectors (y down)', () => {
    expectVecClose(headingToVector(0), vec(0, -1));
    expectVecClose(headingToVector(90), vec(1, 0));
    expectVecClose(headingToVector(180), vec(0, 1));
    expectVecClose(headingToVector(270), vec(-1, 0));
  });
});

describe('pointOnCircle', () => {
  it('places compass angles on screen correctly', () => {
    expectVecClose(pointOnCircle(vec(0, 0), 10, 0), vec(0, -10));
    expectVecClose(pointOnCircle(vec(0, 0), 10, 90), vec(10, 0));
  });
});
