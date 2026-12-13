import type { TerrainPiece, TunnelNiche, TunnelPreset } from './machine-terrain-types.ts';
import { add, frameOf, length, scale, sub, type Frame, type V3 } from './machine-tunnel-frame.ts';

// The straight runs of a spatial tunnel and the boxes laid along them.
export type Side = TunnelNiche['side'];
export type Run = { index: number; at: V3; start: number; length: number; frame: Frame; first: boolean; last: boolean };
/** Extents of a box along the path, across `side` and across the other wall pair. */
export type Dims = readonly [along: number, across: number, other: number];
export const DEFAULT_WIDTH = 56;

export const flip = (v: V3): V3 => scale(v, -1);
export const lateral = (side: Side) => side === 'left' || side === 'right';
export const axis = ({ left, top }: Frame, side: Side) =>
  side === 'left' ? left : side === 'right' ? flip(left) : side === 'top' ? top : flip(top);
export const halves = (t: TunnelPreset, side: Side) =>
  lateral(side) ? ([t.inner.h / 2, t.inner.w / 2] as const) : ([t.inner.w / 2, t.inner.h / 2] as const);

export function runs(t: TunnelPreset): Run[] {
  const points = t.path.map((p): V3 => [p.x, p.y, p.z ?? 0]);
  let start = 0;
  return points.slice(1).map((end, index) => {
    const at = points[index];
    const size = length(sub(end, at));
    const run = { index, at, start, length: size, frame: frameOf(sub(end, at)), first: !index, last: false };
    start += size;
    return { ...run, last: index === points.length - 2 };
  });
}

export function box(t: TunnelPreset, id: string, run: Run, centre: V3, side: Side, [along, across, other]: Dims) {
  const size = lateral(side) ? { w: along, h: across, d: other } : { w: along, h: other, d: across };
  const [x, y, z] = centre;
  return { id, shape: 'box', material: t.material ?? 'stone', x, y, z, q: run.frame.q, size } as TerrainPiece;
}

export const point = (run: Run, along: number) => add(run.at, scale(run.frame.u, along));

export const runOf = (list: Run[], at: number) => list.find((r) => at < r.start + r.length) ?? list.at(-1)!;
