import { step } from '../machine-physics.ts';
import { quatFromAngle } from '../machine-space.ts';
import { bodies, type Blueprint, type Body, type Part } from '../machine.ts';
import { multiply } from './spatial-pose.ts';
import { stepSpatial } from './spatial-world.ts';

const HALF = Math.SQRT1_2;
export const at = (id: string, kind: Part['kind'], x: number, y: number, a = 0, more: Partial<Part> = {}): Part => ({
  id,
  kind,
  x,
  y,
  a,
  ...more,
});
export const wire = (from: string, to: string) => ({ id: from + to, from, to, type: 'wire' as const, length: 0 });

/** The same machine turned a quarter turn about the vertical: the sheet's x axis becomes depth. */
export function intoDepth({ parts, links }: Blueprint): Blueprint {
  const turned = parts.map((part) => {
    const [x, y, z, w] = quatFromAngle(part.a);
    const q = multiply({ x: 0, y: -HALF, z: 0, w: HALF }, { x, y, z, w });
    return { ...part, x: 0, z: part.x, a: 0, q: [q.x, q.y, q.z, q.w] as [number, number, number, number] };
  });
  return { space: 'spatial', parts: turned, links };
}

function run(design: Blueprint, ticks: number, tick: (live: Body[]) => void) {
  const live = bodies(design);
  for (let i = 0; i < ticks; i++) tick(live);
  return (id: string) => live.find((part) => part.id === id)!;
}

/** Runs a flat machine in Planck and its quarter turn in Rapier. `along` is x on the sheet, z in depth. */
export function bothWorlds(design: Blueprint, ticks: number) {
  const turned = intoDepth(design);
  const flat = run(design, ticks, (live) => step(live, design.links));
  const deep = run(turned, ticks, (live) => stepSpatial(live, turned.links));
  return (id: string) => ({
    flat: { along: flat(id).x, y: flat(id).y },
    deep: { along: deep(id).z!, y: deep(id).y },
  });
}
