import { partDistance, type Space } from './machine-space.ts';
import { spatialTransmissionSpan } from './machine-spatial-transmission.ts';
import { PARTS, type Link, type Part } from './machine.ts';
import { transmissionBudget } from './machine-inventory.ts';
import { rackPair, rackSpacing, rackOccupied } from './machine-rack-rules.ts';
import { mechanicalChannel } from './machine-ports.ts';

export function transmissionType(a: Part, b: Part) {
  if (rackPair(a, b)) return 'rack' as const;
  const kind = mechanicalChannel(a.kind);
  return kind && kind === mechanicalChannel(b.kind) ? kind : undefined;
}
/** The longest belt, between pulley centres, in world px. */
export const MAX_BELT_LENGTH = 480;

const centerSpan = (a: Part, b: Part, space?: Space) =>
  space === 'spatial' ? spatialTransmissionSpan(a, b) : Math.hypot(a.x - b.x, a.y - b.y);

export function validSpacing(a: Part, b: Part, space?: Space) {
  const kind = transmissionType(a, b);
  if (kind === 'rack') return rackSpacing(a, b, space);
  const distance = centerSpan(a, b, space);
  if (distance === undefined) return false;
  const sum = (PARTS[a.kind].w + PARTS[b.kind].w) / 2;
  return kind === 'gear'
    ? Math.abs(distance - sum) <= 5
    : kind === 'belt' && distance >= sum + 5 && distance <= MAX_BELT_LENGTH;
}
// A legacy Motor wheel only needs a physical axle when it drives a belt.
export function beltMotorIds(parts: readonly Part[], links: readonly Link[]) {
  const motors = new Set<string>();
  if (!links.some((link) => link.type === 'belt')) return motors;
  const byId = new Map(parts.map((part) => [part.id, part]));
  for (const link of links) {
    if (link.type !== 'belt') continue;
    const a = byId.get(link.from);
    const b = byId.get(link.to);
    if (!a || !b || transmissionType(a, b) !== 'belt' || !validSpacing(a, b)) continue;
    if (a.kind === 'wheel') motors.add(a.id);
    if (b.kind === 'wheel') motors.add(b.id);
  }
  return motors;
}

export const isTransmission = (link: Link) => link.type === 'gear' || link.type === 'belt' || link.type === 'rack';

// Keep transmission components acyclic: avoid redundant constraints and locked gear loops.
export function closesTransmissionCycle(from: string, to: string, links: Link[]): boolean {
  if (from === to) return true;
  const seen = new Set([from]);
  const stack = [from];
  while (stack.length) {
    const current = stack.pop()!;
    for (const link of links) {
      if (!isTransmission(link)) continue;
      const next = link.from === current ? link.to : link.to === current ? link.from : undefined;
      if (!next || seen.has(next)) continue;
      if (next === to) return true;
      seen.add(next);
      stack.push(next);
    }
  }
  return false;
}

export function transmissionLink(
  a: Part,
  b: Part,
  links: Link[],
  level: number,
  id: string,
  space?: Space,
): Link | undefined {
  const type = transmissionType(a, b);
  if (!type || !validSpacing(a, b, space) || links.filter(isTransmission).length >= transmissionBudget(level))
    return undefined;
  if (type === 'rack' && rackOccupied(a, b, links)) return undefined;
  if (closesTransmissionCycle(a.id, b.id, links)) return undefined;
  return { id, from: a.id, to: b.id, length: type === 'rack' ? partDistance(a, b) : centerSpan(a, b, space)!, type };
}
