import { RopeJoint, type PulleyJoint, type World } from 'planck';
import { PARTS, type Part } from './machine.ts';
import { PPM, type Entry } from './machine-physics-bodies.ts';
import { HOIST_OFFSETS } from './machine-cable-ports.ts';

function clearance(block: Part, load: Part) {
  const { w, h } = PARTS[block.kind];
  const cargo = PARTS[load.kind];
  const hub = Math.min(h / 2, w / 2 - HOIST_OFFSETS.hoistRight);
  const radius = cargo.fixtures ? 0 : Math.min(cargo.w / 2 - Math.abs(cargo.massOffsetX ?? 0), cargo.h / 2);
  return (hub + radius) / PPM;
}

// Fixed sheaves leave finite room for the two loads. Independent RopeJoints
// cap each strand against the other load's minimum clearance so an arrested
// load cannot let the other pay out more rope while the pulley solver settles.
export function capHoistTravel(world: World, block: Entry, a: Entry, b: Entry, joint: PulleyJoint) {
  const ratio = joint.getRatio();
  if (ratio <= 1) return;
  const left = joint.getLengthA();
  const right = joint.getLengthB();
  const minLeft = Math.min(left, clearance(block.model, a.model));
  const minRight = Math.min(right, clearance(block.model, b.model));
  const total = left + ratio * right + (PARTS[block.model.kind].hoistSlack ?? 0) / PPM;
  const strands = [
    { load: a.body, anchor: joint.getGroundAnchorA(), maxLength: total - ratio * minRight },
    { load: b.body, anchor: joint.getGroundAnchorB(), maxLength: (total - minLeft) / ratio },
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
