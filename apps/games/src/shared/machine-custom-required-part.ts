import type { Kind } from './machine.ts';
import type { Goal, Inventory } from './machine-level-types.ts';
import { objectiveError } from './machine-custom-goals.ts';

/** P04 required action: during the run the payload must touch a part of this kind, which the player can place. */
export function requirePart(goal: Goal, kind: unknown, inventory: Inventory): Goal {
  if (kind === undefined) return goal;
  if (typeof kind !== 'string' || !Object.hasOwn(inventory, kind)) throw objectiveError('required');
  return { ...goal, via: kind as Kind };
}
