import type { Segment } from './machine-tunnel-segments.ts';

type Side = 'left' | 'right';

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

// How far a side wall runs past the joint from segment a into b. The outer
// wall of a bend reaches the outer corner; the inner wall stops where the
// inner faces meet, so the bend stays open.
export function jointReach(a: Segment | undefined, b: Segment | undefined, side: Side, half: number, wall: number) {
  if (!a || !b) return 0;
  const cross = a.ux * b.uy - a.uy * b.ux;
  if (Math.abs(cross) < 1e-9) return 0;
  const turn = Math.acos(Math.max(-1, Math.min(1, a.ux * b.ux + a.uy * b.uy)));
  const t = Math.min(3, Math.tan(turn / 2));
  return side === (cross > 0 ? 'right' : 'left') ? -half * t : (half + wall) * t;
}

// The wall spans of one segment along its length, per side, and their union.
export function wallSpans(segments: readonly Segment[], segment: Segment, half: number, wall: number) {
  const [prev, next] = [segments[segment.index - 1], segments[segment.index + 1]];
  const side = (which: Side) =>
    [
      -jointReach(prev, segment, which, half, wall),
      segment.length + jointReach(segment, next, which, half, wall),
    ] as const;
  const [left, right] = [side('left'), side('right')];
  return { left, right, span: [Math.min(left[0], right[0]), Math.max(left[1], right[1])] as const };
}
