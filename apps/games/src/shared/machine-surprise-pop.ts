import { Vec2, type World } from 'planck';
import { PARTS, type Body } from './machine.ts';
import type { Entry } from './machine-physics-bodies.ts';
import { hasState, markState } from './machine-part-state.ts';
import { touching } from './machine-fire-strikes.ts';
import { isShotId } from './machine-launcher-shots.ts';
import { isBurning } from './machine-fire-state.ts';

export const isBalloon = (entry: Entry) => !!PARTS[entry.model.kind].buoyancy;

/** Pops the balloon: it lets go of its ropes and leaves the scene. */
export function popBalloon(world: World, entry: Entry, items: Body[]) {
  const { model, body } = entry;
  if (hasState(items, model.id, 'popped')) return;
  markState(items, model.id, 'popped');
  markState(items, model.id, 'gone');
  for (let edge = body.getJointList(); edge;) {
    const next = edge.next;
    if (edge.joint?.getType() === 'rope-joint') world.destroyJoint(edge.joint);
    edge = next;
  }
  body.setLinearVelocity(Vec2(0, 0));
  body.setTransform(Vec2(body.getPosition().x, -100), 0);
  body.setActive(false);
}

// A spinning gear or pulley, a flying shot, a flame or a needle pops a balloon it touches.
function sharp(items: Body[], other: Entry) {
  const spec = PARTS[other.model.kind];
  if (spec.surprise?.mode === 'needle' || isShotId(other.model.id)) return true;
  if (spec.transmission && Math.abs(other.body.getAngularVelocity()) > 1) return true;
  return isBurning(items, other.model.id);
}

/** G11: pops each balloon that touches something sharp, hot or spinning. */
export function popUpdater(world: World, entries: Entry[], items: Body[]) {
  if (!entries.some(isBalloon)) return () => {};
  return () => {
    for (const entry of entries) {
      if (!isBalloon(entry) || hasState(items, entry.model.id, 'popped')) continue;
      for (const other of entries)
        if (other !== entry && sharp(items, other) && touching(entry.body, other.body)) {
          popBalloon(world, entry, items);
          break;
        }
    }
  };
}
