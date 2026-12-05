import { PARTS, type Blueprint, type Link, type Part } from './machine.ts';
import { hasRopeLoad } from './machine-cable-ports.ts';

export function weldPair(a: Part, b: Part) {
  const mount = PARTS[a.kind].weldMount ? a : PARTS[b.kind].weldMount ? b : undefined;
  const load = mount === a ? b : a;
  if (!mount || !hasRopeLoad(load.kind) || PARTS[load.kind].weldMount || a.id === b.id) return;
  return { mount, load };
}

function distance(a: Part, b: Part) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function weldSpacing(a: Part, b: Part) {
  if (!weldPair(a, b)) return false;
  const pa = PARTS[a.kind];
  const pb = PARTS[b.kind];
  const reach = (Math.hypot(pa.w, pa.h) + Math.hypot(pb.w, pb.h)) / 2 + 12;
  return distance(a, b) >= 12 && distance(a, b) <= reach;
}

export function weldOccupied(a: Part, b: Part, links: Link[]) {
  return links.some((l) => l.type === 'weld' && [l.from, l.to].some((id) => id === a.id || id === b.id));
}

export function makeWeldLink(a: Part, b: Part, links: Link[], budget: number, id: string): Link | undefined {
  const pair = weldPair(a, b);
  if (!pair || !weldSpacing(a, b) || weldOccupied(a, b, links)) return;
  if (links.filter((l) => l.type === 'weld').length >= budget) return;
  return { id, from: pair.mount.id, to: pair.load.id, type: 'weld', length: distance(a, b) };
}

export function weldRunIssue(design: Blueprint, budget: number) {
  const welds = design.links.filter((l) => l.type === 'weld');
  if (welds.length > budget) return 'Remove excess rigid joints before running.';
  const byId = new Map(design.parts.map((p) => [p.id, p]));
  const accepted: Link[] = [];
  for (const link of welds) {
    const a = byId.get(link.from);
    const b = byId.get(link.to);
    if (!a || !b || !weldSpacing(a, b)) return 'Repair rigid joint spacing and compatible endpoints before running.';
    if (weldOccupied(a, b, accepted)) return 'Use only one rigid joint per bracket and load before running.';
    accepted.push(link);
  }
}
