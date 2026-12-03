import { LIMIT, PARTS, type Link, type Part } from './machine.ts';
import { springBudget, wireBudget } from './machine-inventory.ts';

const output = (p: Part) => !!PARTS[p.kind].signal && PARTS[p.kind].signal !== 'actuator';
const input = (p: Part) => !!PARTS[p.kind].signal && PARTS[p.kind].signal !== 'sensor';

export function wireDirection(a: Part, b: Part): [Part, Part] | undefined {
  if (output(a) && input(b)) return [a, b];
  if (output(b) && input(a)) return [b, a];
  return undefined;
}

export function canConnect(links: Link[], level: number) {
  return (
    links.length < LIMIT &&
    (links.filter((l) => l.type === 'wire').length < wireBudget(level) ||
      links.filter((l) => l.type !== 'wire').length < springBudget(level))
  );
}

export function makeConnection(a: Part, b: Part, links: Link[], level: number, id: string): Link | undefined {
  if (a.id === b.id || !canConnect(links, level)) return undefined;
  if (links.some((l) => (l.from === a.id && l.to === b.id) || (l.from === b.id && l.to === a.id))) return undefined;
  const direction = wireDirection(a, b);
  if (direction) {
    if (links.filter((l) => l.type === 'wire').length >= wireBudget(level)) return undefined;
    const [from, to] = direction;
    const type = PARTS[to.kind].signal;
    if ((type === 'and' || type === 'or') && links.filter((l) => l.type === 'wire' && l.to === to.id).length >= 2)
      return undefined;
    // Signals latch for this run; reject cycles so every circuit has a clear upstream path.
    const seen = new Set<string>();
    const stack = [to.id];
    while (stack.length) {
      const current = stack.pop()!;
      if (current === from.id) return undefined;
      if (seen.has(current)) continue;
      seen.add(current);
      for (const link of links) if (link.type === 'wire' && link.from === current) stack.push(link.to);
    }
    return { id, from: from.id, to: to.id, length: 0, type: 'wire' };
  }
  if (PARTS[a.kind].signal || PARTS[b.kind].signal) return undefined;
  if (links.filter((l) => l.type !== 'wire').length >= springBudget(level)) return undefined;
  if (PARTS[a.kind].fixed && PARTS[b.kind].fixed) return undefined;
  return { id, from: a.id, to: b.id, length: Math.max(12, Math.hypot(a.x - b.x, a.y - b.y)) };
}
