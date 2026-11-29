/**
 * Plane geometry in screen coordinates (x right, y down) with compass
 * headings (0 = north/up, 90 = east/right, clockwise positive).
 */

export interface Vec {
  x: number;
  y: number;
}

export const vec = (x: number, y: number): Vec => ({ x, y });
export const add = (a: Vec, b: Vec): Vec => vec(a.x + b.x, a.y + b.y);
export const subtract = (a: Vec, b: Vec): Vec => vec(a.x - b.x, a.y - b.y);
export const multiply = (a: Vec, k: number): Vec => vec(a.x * k, a.y * k);
export const dot = (a: Vec, b: Vec): number => a.x * b.x + a.y * b.y;

/** Unit vector for a compass heading. North (0) points up: (0, -1). */
export function headingToVector(headingDegrees: number): Vec {
  const radians = (headingDegrees * Math.PI) / 180;
  return vec(Math.sin(radians), -Math.cos(radians));
}

/** Point on a circle at a compass angle, measured from the circle center. */
export function pointOnCircle(center: Vec, radius: number, compassDegrees: number): Vec {
  return add(center, multiply(headingToVector(compassDegrees), radius));
}

export const formatNumber = (n: number): string =>
  String(Math.round(n * 100) / 100);

export const formatPoint = (p: Vec): string => `${formatNumber(p.x)},${formatNumber(p.y)}`;
