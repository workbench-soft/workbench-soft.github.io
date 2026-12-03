import { GearJoint, type World } from 'planck';
import { PARTS } from './machine.ts';
import { PPM, type Entry } from './machine-physics-bodies.ts';
import { slideJoint } from './machine-linear-physics.ts';
import { rackPose } from './machine-rack-rules.ts';

// Angle + ratio * translation is constant; pitch radius is in metres.
export function connectRack(world: World, a: Entry, b: Entry) {
  const pose = rackPose(a.model, b.model);
  if (!pose) return false;
  const rack = pose.rack.id === a.model.id ? a : b;
  const pinion = rack === a ? b : a;
  const slide = slideJoint(rack.body);
  if (!slide || !pinion.axle) return false;
  const radius = PARTS[pinion.model.kind].w / (2 * PPM);
  const ratio = -Math.sign(pose.normal) / radius;
  const joint = new GearJoint({ collideConnected: false }, pinion.body, rack.body, pinion.axle, slide, ratio);
  return !!world.createJoint(joint);
}
