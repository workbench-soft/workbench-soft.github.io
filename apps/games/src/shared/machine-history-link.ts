import type { Space } from './machine-space.ts';
import { LIMIT, type Link, type Part } from './machine.ts';
import { makeConnection } from './machine-wires.ts';
import { makeRope } from './machine-rope-rules.ts';
import { isHoistType, makeHoistLink } from './machine-hoist-rules.ts';
import { makeSpringLink } from './machine-spring-rules.ts';
import { makeWeldLink } from './machine-weld-rules.ts';
import { ropeBudget, springBudget, weldBudget } from './machine-inventory.ts';

export function restoreHistoryLink(
  link: Link,
  a: Part,
  b: Part,
  links: Link[],
  level: number,
  parts: readonly Part[],
  space?: Space,
) {
  const savedMechanical =
    link.type === undefined || link.type === 'rope' || link.type === 'weld' || isHoistType(link.type);
  if (!savedMechanical) return makeConnection(a, b, links, level, link.id, parts, link.targetPort, space);
  if (
    link.targetPort !== undefined ||
    links.length >= LIMIT ||
    links.some((other) => (other.from === a.id && other.to === b.id) || (other.from === b.id && other.to === a.id))
  )
    return;
  if (link.type === undefined) {
    if (links.filter((other) => !other.type).length >= springBudget(level)) return;
    return makeSpringLink(a, b, links, link.id);
  }
  if (isHoistType(link.type)) {
    const next = makeHoistLink(a, b, links, ropeBudget(level), link.id, link.type);
    return next && Math.abs(next.length - link.length) <= 1 ? next : undefined;
  }
  const next =
    link.type === 'rope'
      ? makeRope(a, b, links, ropeBudget(level), link.id, link.length)
      : makeWeldLink(a, b, links, weldBudget(level), link.id);
  // Saved undirected rope and weld endpoints may be in either order.
  return next ? { ...next, from: a.id, to: b.id } : undefined;
}
