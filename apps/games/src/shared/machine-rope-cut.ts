import type { Joint, World } from 'planck';
import { PPM, type Entry } from './machine-physics-bodies.ts';
import { segmentDistance } from './machine-realm.ts';

const flat = ({ x, y }: { x: number; y: number }) => ({ x, y, z: 0 });

/** Destroys the ropes within `reach` px of a part, or those tied to it, and returns the parts they held. */
export function cutPlanarRopes(world: World, entries: readonly Entry[], { body }: Entry, reach?: number): Entry[] {
  const found: Joint[] = [];
  for (let joint = world.getJointList(); joint; joint = joint.getNext()) {
    if (joint.getType() !== 'rope-joint') continue;
    const near =
      reach === undefined
        ? joint.getBodyA() === body || joint.getBodyB() === body
        : segmentDistance(flat(body.getPosition()), flat(joint.getAnchorA()), flat(joint.getAnchorB())) <= reach / PPM;
    if (near) found.push(joint);
  }
  return found.flatMap((joint) => {
    const held = entries.filter((entry) => entry.body === joint.getBodyA() || entry.body === joint.getBodyB());
    world.destroyJoint(joint);
    return held;
  });
}
