import type { Entry } from './machine-physics-bodies.ts';
import { PARTS } from './machine.ts';

/** Marks the static bodies of dirt walls. */
export const DIRT = 'terrain-dirt';
// Per step on dirt a rolling part keeps this share of its spin and speed.
const SPIN_KEEP = 0.9;
const SPEED_KEEP = 0.97;

// Planck has no rolling resistance, so a part touching dirt loses spin and
// speed each step. The loss is deterministic: the same run replays the same.
export function dirtDrag(entries: Entry[]): () => void {
  const movers = entries.filter(({ model }) => !PARTS[model.kind].fixed);
  return () => {
    for (const { body } of movers) {
      for (let edge = body.getContactList(); edge; edge = edge.next ?? null) {
        if (!edge.contact.isTouching() || edge.other?.getUserData() !== DIRT) continue;
        body.setAngularVelocity(body.getAngularVelocity() * SPIN_KEEP);
        body.setLinearVelocity(body.getLinearVelocity().clone().mul(SPEED_KEEP));
        break;
      }
    }
  };
}

/** One observer that runs each present observer in order. */
export function joinObservers(list: readonly ((() => void) | undefined)[]): (() => void) | undefined {
  const present = list.filter((item): item is () => void => !!item);
  if (present.length < 2) return present[0];
  return () => {
    for (const observe of present) observe();
  };
}
