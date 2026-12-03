import { LIMIT, PARTS, type Link, type Part } from './machine.ts';
import { isTransmission, transmissionLink } from './machine-transmission-rules.ts';
import { hasSignalOutput, signalInputCapacity } from './machine-ports.ts';
import { isHoist, isHoistType, makeHoistLink } from './machine-hoist-rules.ts';
import { makeRope, isRopeAnchor } from './machine-rope-rules.ts';
import { makeWeldLink } from './machine-weld-rules.ts';
import { makeSpringLink } from './machine-spring-rules.ts';
import { ropeBudget, springBudget, wireBudget, transmissionBudget, weldBudget } from './machine-inventory.ts';

export function wireDirection(a: Part, b: Part): [Part, Part] | undefined {
  if (hasSignalOutput(a.kind) && signalInputCapacity(b.kind)) return [a, b];
  if (hasSignalOutput(b.kind) && signalInputCapacity(a.kind)) return [b, a];
  return undefined;
}

export function canConnect(links: Link[], level: number) {
  return (
    links.length < LIMIT &&
    (links.filter((l) => l.type === 'wire').length < wireBudget(level) ||
      links.filter((l) => !l.type).length < springBudget(level) ||
      links.filter((l) => l.type === 'weld').length < weldBudget(level) ||
      links.filter(isTransmission).length < transmissionBudget(level) ||
      links.filter((l) => l.type === 'rope' || isHoistType(l.type)).length < ropeBudget(level))
  );
}

export function makeConnection(a: Part, b: Part, links: Link[], level: number, id: string): Link | undefined {
  if (a.id === b.id || !canConnect(links, level)) return undefined;
  if (links.some((l) => (l.from === a.id && l.to === b.id) || (l.from === b.id && l.to === a.id))) return undefined;
  if (PARTS[a.kind].weldMount || PARTS[b.kind].weldMount) return makeWeldLink(a, b, links, weldBudget(level), id);
  if (isHoist(a) || isHoist(b)) return makeHoistLink(a, b, links, ropeBudget(level), id);
  if (isRopeAnchor(a) || isRopeAnchor(b)) return makeRope(a, b, links, ropeBudget(level), id);
  if (PARTS[a.kind].rack || PARTS[b.kind].rack) return transmissionLink(a, b, links, level, id);
  if (PARTS[a.kind].transmission && PARTS[b.kind].transmission) return transmissionLink(a, b, links, level, id);
  const direction = wireDirection(a, b);
  if (direction) {
    if (links.filter((l) => l.type === 'wire').length >= wireBudget(level)) return undefined;
    const [from, to] = direction;
    const maxInputs = signalInputCapacity(to.kind);
    if (links.filter((l) => l.type === 'wire' && l.to === to.id).length >= maxInputs) return undefined;
    // Reject cycles so every circuit has a clear upstream path.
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
  if (PARTS[a.kind].signal || PARTS[b.kind].signal || PARTS[a.kind].transmission || PARTS[b.kind].transmission)
    return undefined;
  if (links.filter((l) => !l.type).length >= springBudget(level)) return undefined;
  return makeSpringLink(a, b, links, id);
}
