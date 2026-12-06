import { partSignature } from './machine-part-settings.ts';
import { isPart, type Part } from './machine.ts';

export function samePose(a: Part, b: Part): boolean {
  return JSON.stringify(partSignature(a)) === JSON.stringify(partSignature(b));
}

export function matchesEditBase(current: Part, base: unknown): boolean {
  // Older clients omit the precondition. Updated clients always include it.
  return base === undefined || (isPart(base) && samePose(current, base));
}
