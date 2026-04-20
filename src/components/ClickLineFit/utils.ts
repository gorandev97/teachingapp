import type { Point, LineSegment } from "./types";

export function clamp(v: number, a: number, b: number) {
  return Math.max(a, Math.min(b, v));
}

export function calculateSlope(points: Point[]) {
  let sXX = 0;
  let sXY = 0;
  for (const p of points) {
    sXX += p.x * p.x;
    sXY += p.x * p.y;
  }
  const slope = sXX > 0 ? sXY / sXX : 0;
  return { m: slope, sumXX: sXX, sumXY: sXY };
}

export function calculateLineSegment(
  points: Point[],
  m: number,
  xMin: number,
  xMax: number,
  yMin: number,
  yMax: number,
): LineSegment | null {
  if (points.length === 0) return null;

  const candidates: Point[] = [];

  for (const x of [xMin, xMax]) {
    const y = m * x;
    if (y >= yMin && y <= yMax) candidates.push({ x, y });
  }

  if (Math.abs(m) > 1e-12) {
    for (const y of [yMin, yMax]) {
      const x = y / m;
      if (x >= xMin && x <= xMax) candidates.push({ x, y });
    }
  }

  if (candidates.length < 2) {
    const p1 = { x: xMin, y: clamp(m * xMin, yMin, yMax) };
    const p2 = { x: xMax, y: clamp(m * xMax, yMin, yMax) };
    return { p1, p2 };
  }

  let bestA = candidates[0];
  let bestB = candidates[1];
  let bestD = -1;

  for (let i = 0; i < candidates.length; i++) {
    for (let j = i + 1; j < candidates.length; j++) {
      const a = candidates[i];
      const b = candidates[j];
      const d = (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
      if (d > bestD) {
        bestD = d;
        bestA = a;
        bestB = b;
      }
    }
  }

  return { p1: bestA, p2: bestB };
}
