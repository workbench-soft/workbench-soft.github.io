import type { Link, Part } from './machine.ts';
import { hasHoistPorts, HOIST_OFFSETS } from './machine-cable-ports.ts';
import { add, rotate } from './spatial/spatial-pose.ts';
import { loosePayload, validRopeLength } from './machine-rope-rules.ts';

export type HoistSide = 'hoistLeft' | 'hoistRight';
export const isHoistType = (type: unknown): type is HoistSide => type === 'hoistLeft' || type === 'hoistRight';
export const isHoist = (p: Part) => hasHoistPorts(p.kind);

export function hoistPort(p: Part, side: HoistSide) {
  const offset = HOIST_OFFSETS[side];
  if (!p.q) return { x: p.x + Math.cos(p.a) * offset, y: p.y + Math.sin(p.a) * offset, z: p.z ?? 0 };
  const [x, y, z, w] = p.q;
  return add({ x: p.x, y: p.y, z: p.z ?? 0 }, rotate({ x, y, z, w }, { x: offset, y: 0, z: 0 }));
}

/** From a port to the middle of its load, in px. */
export const strandLength = (load: Part, port: { x: number; y: number; z: number }) =>
  Math.hypot(load.x - port.x, load.y - port.y, (load.z ?? 0) - port.z);

function portLength(hoist: Part, load: Part, side: HoistSide) {
  const point = hoistPort(hoist, side);
  const aside = Math.hypot(load.x - point.x, (load.z ?? 0) - point.z);
  if (!isHoist(hoist) || !loosePayload(load) || load.y - point.y < 40 || aside > 32) return;
  const length = strandLength(load, point);
  return validRopeLength(length) ? length : undefined;
}

export function makeHoistLink(
  a: Part,
  b: Part,
  links: Link[],
  budget: number,
  id: string,
  requested?: HoistSide,
): Link | undefined {
  const hoist = isHoist(a) ? a : b;
  const load = hoist === a ? b : a;
  const ropes = links.filter((l) => l.type === 'rope' || isHoistType(l.type));
  if (ropes.length >= budget || ropes.some((l) => l.from === load.id || l.to === load.id)) return;
  for (const side of requested ? [requested] : (['hoistLeft', 'hoistRight'] as const)) {
    if (links.some((l) => l.type === side && l.from === hoist.id)) continue;
    const length = portLength(hoist, load, side);
    if (length !== undefined) return { id, from: hoist.id, to: load.id, length, type: side };
  }
}

export function hoistPair(hoist: Part, parts: Map<string, Part>, links: Link[]) {
  const sides = links.filter((l) => l.from === hoist.id && isHoistType(l.type));
  if (sides.length !== 2) return;
  const left = sides.find((l) => l.type === 'hoistLeft');
  const right = sides.find((l) => l.type === 'hoistRight');
  if (!left || !right || left.to === right.to) return;
  for (const link of [left, right]) {
    const load = parts.get(link.to);
    if (!load || !isHoistType(link.type) || !validRopeLength(link.length)) return;
    const length = portLength(hoist, load, link.type);
    if (length === undefined || Math.abs(length - link.length) > 1) return;
    if (links.some((l) => l !== link && (l.type === 'rope' || isHoistType(l.type)) && l.to === load.id)) return;
  }
  return { left, right };
}

export function hasInvalidHoist(parts: Part[], links: Link[]) {
  const byId = new Map(parts.map((p) => [p.id, p]));
  return links.some((l) => {
    if (!isHoistType(l.type)) return false;
    const hoist = byId.get(l.from);
    return !hoist || !isHoist(hoist) || !hoistPair(hoist, byId, links);
  });
}
