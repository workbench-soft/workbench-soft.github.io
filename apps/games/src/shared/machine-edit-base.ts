import { isPart, type Part } from './machine.ts';

export function samePose(a: Part, b: Part): boolean {
  return a.id === b.id && a.kind === b.kind && a.x === b.x && a.y === b.y && a.a === b.a;
}

export function matchesEditBase(current: Part, base: unknown): boolean {
  // Older clients omit the precondition. Updated clients always include it.
  return base === undefined || (isPart(base) && samePose(current, base));
}
