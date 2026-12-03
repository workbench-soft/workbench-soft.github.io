import { PARTS, type Link, type Part } from './machine.ts';
import { transmissionBudget } from './machine-inventory.ts';

export function transmissionType(a: Part, b: Part) {
  const kind = PARTS[a.kind].transmission;
  return kind && kind === PARTS[b.kind].transmission ? kind : undefined;
}
export function validSpacing(a: Part, b: Part) {
  const kind = transmissionType(a, b);
  const distance = Math.hypot(a.x - b.x, a.y - b.y);
  const sum = (PARTS[a.kind].w + PARTS[b.kind].w) / 2;
  return kind === 'gear' ? Math.abs(distance - sum) <= 5 : kind === 'belt' && distance >= sum + 5 && distance <= 480;
}
export const isTransmission = (link: Link) => link.type === 'gear' || link.type === 'belt';

export function transmissionLink(a: Part, b: Part, links: Link[], level: number, id: string): Link | undefined {
  const type = transmissionType(a, b);
  if (!type || !validSpacing(a, b) || links.filter(isTransmission).length >= transmissionBudget(level))
    return undefined;
  // Keep transmission components acyclic: avoid redundant constraints and locked gear loops.
  const seen = new Set([a.id]);
  const stack = [a.id];
  while (stack.length) {
    const current = stack.pop()!;
    for (const link of links) {
      if (!isTransmission(link)) continue;
      const next = link.from === current ? link.to : link.to === current ? link.from : undefined;
      if (!next || seen.has(next)) continue;
      if (next === b.id) return undefined;
      seen.add(next);
      stack.push(next);
    }
  }
  return { id, from: a.id, to: b.id, length: Math.hypot(a.x - b.x, a.y - b.y), type };
}
