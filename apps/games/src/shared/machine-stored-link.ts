import type { Link, Part } from './machine.ts';
import { makeConnection } from './machine-wires.ts';
import { isHoistType, makeHoistLink } from './machine-hoist-rules.ts';
import { ropeBudget } from './machine-inventory.ts';

// Validate the saved role and direction while retaining its original rest length.
export function validStoredConnection(
  a: Part | undefined,
  b: Part | undefined,
  links: Link[],
  level: number,
  link: Link,
  parts: readonly Part[],
): boolean {
  if (!a || !b) return false;
  const admitted = isHoistType(link.type)
    ? makeHoistLink(a, b, links, ropeBudget(level), link.id, link.type)
    : makeConnection(a, b, links, level, link.id, parts, link.targetPort);
  return (
    !!admitted &&
    admitted.type === link.type &&
    admitted.from === link.from &&
    admitted.to === link.to &&
    admitted.targetPort === link.targetPort
  );
}
