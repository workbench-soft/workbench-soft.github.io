import type { Polygon } from './machine-terrain-geometry.ts';

function project(poly: Polygon, nx: number, ny: number): [number, number] {
  let min = Infinity;
  let max = -Infinity;
  for (const [x, y] of poly) {
    const d = x * nx + y * ny;
    min = Math.min(min, d);
    max = Math.max(max, d);
  }
  return [min, max];
}

// Separating axis test; polygons closer than gap count as overlapping.
export function polygonsOverlap(a: Polygon, b: Polygon, gap = 0): boolean {
  for (const poly of [a, b])
    for (let i = 0; i < poly.length; i++) {
      const [x1, y1] = poly[i];
      const [x2, y2] = poly[(i + 1) % poly.length];
      const len = Math.hypot(x2 - x1, y2 - y1) || 1;
      const [nx, ny] = [(y1 - y2) / len, (x2 - x1) / len];
      const [aMin, aMax] = project(a, nx, ny);
      const [bMin, bMax] = project(b, nx, ny);
      if (bMin - aMax > gap || aMin - bMax > gap) return false;
    }
  return true;
}

export function pointInPolygon(poly: Polygon, x: number, y: number): boolean {
  return polygonsOverlap(poly, [[x, y]]);
}
