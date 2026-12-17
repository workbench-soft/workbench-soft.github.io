import { describe, expect, it } from 'vitest';
import { gearGuide, gearOutline } from './startup-gear.ts';

type Point = [number, number];
type Edge = [Point, Point];

function edges(points: Point[], degrees: number, x: number, left: boolean): Edge[] {
  const angle = (degrees * Math.PI) / 180;
  const rotated: Point[] = points.map(([px, py]) => [
    x + px * Math.cos(angle) - py * Math.sin(angle),
    px * Math.sin(angle) + py * Math.cos(angle),
  ]);
  return rotated
    .map((point, index): Edge => [point, rotated[(index + 1) % rotated.length]!])
    .filter(([a, b]) => (left ? Math.max(a[0], b[0]) >= 43 : Math.min(a[0], b[0]) <= 53));
}

function cross(a: Point, b: Point, c: Point) {
  return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
}

function pointDistance(p: Point, a: Point, b: Point) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy);
}

function edgeDistance([a, b]: Edge, [c, d]: Edge) {
  if (cross(a, b, c) * cross(a, b, d) < 0 && cross(c, d, a) * cross(c, d, b) < 0) return 0;
  return Math.min(pointDistance(a, c, d), pointDistance(b, c, d), pointDistance(c, a, b), pointDistance(d, a, b));
}

describe('startup gear mesh', () => {
  it('leaves room for both outline strokes throughout a repeating tooth cycle', () => {
    const large = gearOutline(24);
    const small = gearOutline(18);
    let clearance = Infinity;
    for (let step = 0; step <= 72; step++) {
      const a = edges(large, (15 * step) / 72, 0, true);
      const b = edges(small, 10 - (20 * step) / 72, 84, false);
      for (const first of a) {
        for (const second of b) clearance = Math.min(clearance, edgeDistance(first, second));
      }
    }
    expect(clearance).toBeGreaterThan(0.65);
  });

  it('opens the two dotted guides toward the mesh', () => {
    expect(gearGuide(56, 0)).toBe('M37.471 41.616 A56 56 0 1 1 37.471 -41.616');
    expect(gearGuide(44, Math.PI)).toBe('M-29.442 -32.698 A44 44 0 1 1 -29.442 32.698');
  });
});
