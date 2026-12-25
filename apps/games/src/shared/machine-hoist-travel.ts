import { RopeJoint, type PulleyJoint, type World } from 'planck';
import type { Entry } from './machine-physics-bodies.ts';
import { strandRoom } from './machine-hoist-room.ts';

// Fixed sheaves leave finite room for the two loads. Independent RopeJoints
// cap each strand against the other load's minimum clearance so an arrested
// load cannot let the other pay out more rope while the pulley solver settles.
export function capHoistTravel(world: World, block: Entry, a: Entry, b: Entry, joint: PulleyJoint) {
  const ratio = joint.getRatio();
  if (ratio <= 1) return;
  const [maxLeft, maxRight] = strandRoom(block.model, a.model, b.model, joint.getLengthA(), joint.getLengthB());
  const strands = [
    { load: a.body, anchor: joint.getGroundAnchorA(), maxLength: maxLeft },
    { load: b.body, anchor: joint.getGroundAnchorB(), maxLength: maxRight },
  ];
  for (const { load, anchor, maxLength } of strands) {
    world.createJoint(
      new RopeJoint({
        bodyA: block.body,
        bodyB: load,
        localAnchorA: block.body.getLocalPoint(anchor),
        localAnchorB: load.getLocalCenter(),
        maxLength,
        collideConnected: true,
      }),
    );
  }
}
