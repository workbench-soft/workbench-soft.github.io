import type { Part } from './machine.ts';
import type { Level } from './machine-level-types.ts';
import type { Adjustable } from './machine-terrain-types.ts';

const EPS = 0.5;
const ANGLE_EPS = 1e-3;

export function adjustableFor(level: Level | undefined, id: string): Adjustable | undefined {
  return level?.adjustable?.find((item) => item.partId === id);
}

// A6: a locked part may only turn, or slide along its own x axis, inside the
// range the level gives, measured from the pose the level placed it in.
export function adjustAllowed(level: Level, next: Part): boolean {
  const rule = adjustableFor(level, next.id);
  const start = level.parts.find((part) => part.id === next.id);
  if (!rule || !start || start.kind !== next.kind) return false;
  const dx = next.x - start.x;
  const dy = next.y - start.y;
  if (rule.dof === 'rotate') {
    const turn = next.a - start.a;
    return Math.hypot(dx, dy) <= EPS && turn >= rule.min - ANGLE_EPS && turn <= rule.max + ANGLE_EPS;
  }
  const along = dx * Math.cos(start.a) + dy * Math.sin(start.a);
  const across = -dx * Math.sin(start.a) + dy * Math.cos(start.a);
  return (
    Math.abs(next.a - start.a) <= ANGLE_EPS &&
    Math.abs(across) <= EPS &&
    along >= rule.min - EPS &&
    along <= rule.max + EPS
  );
}

// The settings a locked adjustable part keeps from the level while it moves.
export function adjustedPart(current: Part, next: Part): Part {
  return { ...current, x: next.x, y: next.y, a: next.a };
}
