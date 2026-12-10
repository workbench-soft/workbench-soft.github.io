import type { TerrainPiece, TunnelPreset } from './machine-terrain-types.ts';

// One straight run of a tunnel's centre line, with its unit direction and the
// unit normal of its left wall (y grows downward, as on screen).
export type Segment = {
  index: number;
  x: number;
  y: number;
  z: number;
  start: number;
  length: number;
  angle: number;
  ux: number;
  uy: number;
  nx: number;
  ny: number;
  first: boolean;
  last: boolean;
};

export function tunnelSegments(tunnel: TunnelPreset): Segment[] {
  const out: Segment[] = [];
  let start = 0;
  const count = tunnel.path.length - 1;
  for (let i = 0; i < count; i++) {
    const p = tunnel.path[i];
    const q = tunnel.path[i + 1];
    const length = Math.hypot(q.x - p.x, q.y - p.y);
    const [ux, uy] = [(q.x - p.x) / length, (q.y - p.y) / length];
    const z = ((p.z ?? 0) + (q.z ?? 0)) / 2;
    out.push({
      index: i,
      x: p.x,
      y: p.y,
      z,
      start,
      length,
      angle: Math.atan2(uy, ux),
      ux,
      uy,
      nx: uy,
      ny: -ux,
      first: i === 0,
      last: i === count - 1,
    });
    start += length;
  }
  return out;
}

// A point on the segment: `along` from its start, `offset` toward its left wall.
export function segmentPoint(segment: Segment, along: number, offset: number) {
  return {
    x: segment.x + segment.ux * along + segment.nx * offset,
    y: segment.y + segment.uy * along + segment.ny * offset,
  };
}

export function segmentBox(
  segment: Segment,
  id: string,
  span: readonly [number, number],
  offset: number,
  thickness: number,
  extra: Partial<TerrainPiece> = {},
): TerrainPiece {
  const along = (span[0] + span[1]) / 2;
  const centre = segmentPoint(segment, along, offset);
  return {
    id,
    shape: 'box',
    material: 'stone',
    ...centre,
    a: segment.angle,
    size: { w: span[1] - span[0], h: thickness },
    ...extra,
  };
}

// Cuts gaps out of a wall interval, keeping pieces longer than 1 unit.
export function subtractSpans(
  span: readonly [number, number],
  gaps: readonly (readonly [number, number])[],
): [number, number][] {
  let pieces: [number, number][] = [[span[0], span[1]]];
  for (const [g0, g1] of gaps)
    pieces = pieces.flatMap(([a, b]): [number, number][] => {
      if (g1 <= a || g0 >= b) return [[a, b]];
      return [
        [a, Math.min(b, g0)],
        [Math.max(a, g1), b],
      ].filter(([s, e]) => e - s > 1) as [number, number][];
    });
  return pieces;
}
