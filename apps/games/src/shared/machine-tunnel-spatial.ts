import type { TunnelNiche, TunnelPreset } from './machine-terrain-types.ts';
import { quatFromAngle } from './machine-space.ts';
import { add, dot, mulQuat, scale, type V3 } from './machine-tunnel-frame.ts';
import { subtractSpans } from './machine-tunnel-joints.ts';
import type { CompiledTunnel } from './machine-tunnel.ts';
import {
  axis,
  box,
  DEFAULT_WIDTH,
  flip,
  halves,
  lateral,
  point,
  runOf,
  runs,
  type Dims,
  type Run,
} from './machine-tunnel-runs.ts';

// How far a wall on `s` runs past the joint toward `next`: outer walls meet on the bisector,
// inner walls stop at the other run's clear space and walls beside the turn cover the corner.
function reach(s: V3, half: number, wall: number, u: V3, next: V3, widest: number) {
  const c = dot(u, next);
  if (c > 0.9999) return 0;
  const k = dot(s, next);
  if (k < -1e-6) return ((half + wall) * -k) / (1 + c);
  if (k > 1e-6) return (-half * k) / (1 + c);
  return ((widest + wall) * Math.sqrt(1 - c * c)) / (1 + c);
}

function walls(t: TunnelPreset, list: Run[], run: Run, out: CompiledTunnel) {
  const { u } = run.frame;
  const widest = Math.max(t.inner.w, t.inner.h) / 2;
  for (const side of ['left', 'right', 'top', 'bottom'] as const) {
    if (side === 'top' && t.open === 'top') continue;
    const s = axis(run.frame, side);
    const [half, other] = halves(t, side);
    const before = run.first ? 0 : reach(s, half, t.wall, flip(u), flip(list[run.index - 1].frame.u), widest);
    const after = run.last ? 0 : reach(s, half, t.wall, u, list[run.index + 1].frame.u, widest);
    const gaps = (t.niches ?? [])
      .filter((n) => n.side === side && runOf(list, n.at) === run)
      .map((n) => [
        n.at - run.start - (n.width ?? DEFAULT_WIDTH) / 2,
        n.at - run.start + (n.width ?? DEFAULT_WIDTH) / 2,
      ]);
    const thick = lateral(side) ? other + t.wall : other;
    subtractSpans([-before, run.length + after], gaps as [number, number][]).forEach(([a, b], k) => {
      const centre = add(point(run, (a + b) / 2), scale(s, half + t.wall / 2));
      out.terrain.push(box(t, `${t.id}-${side}-${run.index}-${k}`, run, centre, side, [b - a, t.wall, 2 * thick]));
    });
  }
  const open = [run.first ? 0 : -widest, run.length + (run.last ? 0 : widest)];
  const [x, y, z] = point(run, (open[0] + open[1]) / 2);
  const size = { w: open[1] - open[0], h: t.inner.h, d: t.inner.w };
  out.zones.push({ id: `${t.id}-inside-${run.index}`, kind: 'noBuild', x, y, z, q: run.frame.q, size });
}

// A pocket outside the wall: a floor, two caps along the path and two sides, with a socket in it.
function niche(t: TunnelPreset, list: Run[], n: TunnelNiche, index: number, out: CompiledTunnel) {
  const run = runOf(list, n.at);
  const id = `${t.id}-niche-${index}`;
  const s = axis(run.frame, n.side);
  const o = lateral(n.side) ? run.frame.top : run.frame.left;
  const [half, other] = halves(t, n.side);
  const { wall, depth } = { wall: t.wall, depth: n.depth };
  const w = (n.width ?? DEFAULT_WIDTH) / 2;
  const base = point(run, n.at - run.start);
  const mid = half + (depth + wall) / 2;
  const at = (along: number, away: number, side = 0) =>
    add(add(add(base, scale(run.frame.u, along)), scale(s, away)), scale(o, side));
  const piece = (key: string, centre: V3, dims: Dims) => box(t, `${id}-${key}`, run, centre, n.side, dims);
  out.terrain.push(
    piece('back', at(0, half + depth + wall / 2), [2 * (w + wall), wall, 2 * (other + wall)]),
    piece('cap-a', at(-w - wall / 2, mid), [wall, depth + wall, 2 * (other + wall)]),
    piece('cap-b', at(w + wall / 2, mid), [wall, depth + wall, 2 * (other + wall)]),
    piece('side-a', at(0, mid, -other - wall / 2), [2 * w, depth + wall, wall]),
    piece('side-b', at(0, mid, other + wall / 2), [2 * w, depth + wall, wall]),
  );
  const [x, y, z] = at(0, half + depth / 2);
  const q = mulQuat(run.frame.q, quatFromAngle(n.a ?? 0));
  out.sockets.push({ id, x, y, z, q, accepts: n.accepts, ...(n.required ? { required: true } : {}) });
}

/** Lays a spatial tunnel out in three axes: four walls per run (three when open on top), pockets and sockets. */
export function compileSpatialTunnel(t: TunnelPreset): CompiledTunnel {
  const out: CompiledTunnel = { terrain: [], sockets: [], zones: [] };
  const list = runs(t);
  for (const run of list) walls(t, list, run, out);
  (t.niches ?? []).forEach((n, index) => niche(t, list, n, index, out));
  return out;
}
