import { GearJoint, type World } from 'planck';
import { STEP } from './machine.ts';
import type { Entry } from './machine-physics-bodies.ts';
import { frictionSamples } from './machine-friction-evidence.ts';

export const MIN_TRANSFER_POWER = 0.01;
export type DirectedPower = Readonly<{ sourceId: string; targetId: string; watts: number }>;

// For two revolute axles, the gear constraint is angleA + ratio * angleB.
// Planck's GearJoint reaction torque is the signed A-axis impulse / dt;
// the B-axis torque is that value multiplied by the signed gear ratio.
// Restrict to stationary anchor bodies and require opposite power signs.
export function transmissionPowerReader(world: World, entries: Entry[]) {
  const byBody = new Map(entries.filter((entry) => entry.axle).map((entry) => [entry.body, entry]));
  return (): DirectedPower[] => {
    const result: DirectedPower[] = [];
    for (const { partA, partB, powerA, powerB } of frictionSamples(world)) {
      const watts = Math.min(Math.abs(powerA), Math.abs(powerB));
      if (watts < MIN_TRANSFER_POWER || Math.sign(powerA) === Math.sign(powerB)) continue;
      const [sourceId, targetId] = powerA < 0 ? [partA, partB] : [partB, partA];
      result.push({ sourceId, targetId, watts });
    }
    for (let joint = world.getJointList(); joint; joint = joint.getNext()) {
      if (!(joint instanceof GearJoint)) continue;
      const a = byBody.get(joint.getBodyA());
      const b = byBody.get(joint.getBodyB());
      if (!a?.axle || !b?.axle || a === b) continue;
      if (joint.getJoint1() !== a.axle || joint.getJoint2() !== b.axle) continue;
      if (!a.axle.getBodyA().isStatic() || !b.axle.getBodyA().isStatic()) continue;
      if (!a.body.isAwake() && !b.body.isAwake()) continue;
      const torque = joint.getReactionTorque(1 / STEP);
      const powerA = torque * a.body.getAngularVelocity();
      const powerB = torque * joint.getRatio() * b.body.getAngularVelocity();
      if (!Number.isFinite(powerA) || !Number.isFinite(powerB)) continue;
      const watts = Math.min(Math.abs(powerA), Math.abs(powerB));
      if (watts < MIN_TRANSFER_POWER || Math.sign(powerA) === Math.sign(powerB)) continue;
      const [source, target] = powerA < 0 ? [a, b] : [b, a];
      result.push({ sourceId: source.model.id, targetId: target.model.id, watts });
    }
    return result;
  };
}
