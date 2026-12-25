import { partSignature } from './machine-part-settings.ts';
import { isPart, type Part } from './machine.ts';

/** Normalising a turn again can move its last binary digit, so a turn never compares byte for byte. */
const TURN_ERROR = 1e-12;

function sameTurn(a: Part['q'], b: Part['q']) {
  if (!a || !b) return a === b;
  return a.every((value, index) => Math.abs(value - b[index]) <= TURN_ERROR);
}

const signature = (part: Part) => JSON.stringify(partSignature(part.q ? { ...part, q: [0, 0, 0, 1] } : part));

export function samePose(a: Part, b: Part): boolean {
  return sameTurn(a.q, b.q) && signature(a) === signature(b);
}

export function matchesEditBase(current: Part, base: unknown): boolean {
  // Older clients omit the precondition. Updated clients always include it.
  return base === undefined || (isPart(base) && samePose(current, base));
}
