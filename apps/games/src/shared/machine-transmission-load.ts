import type { World } from 'planck';
import { STEP } from './machine.ts';
import type { Entry } from './machine-physics-bodies.ts';
import { frictionSamples } from './machine-friction-evidence.ts';

export const TRANSMISSION_LOAD_VERSION = 1;
export const MIN_REACTION_TORQUE = 0.01;

export type TransmissionLoad = Readonly<{
  partA: string;
  partB: string;
  portA: 'axle';
  portB: 'axle';
  reactionTorque: number;
}>;

// Read only after a fixed world step. A live gear constraint may transmit
// reaction torque, but the magnitude alone does not establish power direction.
export function transmissionLoadReader(world: World, entries: Entry[]) {
  const byBody = new Map(entries.filter((entry) => entry.axle).map((entry) => [entry.body, entry.model.id]));
  return (): TransmissionLoad[] => {
    const loads: TransmissionLoad[] = frictionSamples(world)
      .filter((sample) => Math.abs(sample.torqueA) >= MIN_REACTION_TORQUE)
      .map((sample) => ({
        partA: sample.partA,
        partB: sample.partB,
        portA: 'axle',
        portB: 'axle',
        reactionTorque: Math.abs(sample.torqueA),
      }));
    for (let joint = world.getJointList(); joint; joint = joint.getNext()) {
      if (joint.getType() !== 'gear-joint') continue;
      const a = joint.getBodyA();
      const b = joint.getBodyB();
      if (!a.isAwake() && !b.isAwake()) continue;
      const partA = byBody.get(a);
      const partB = byBody.get(b);
      if (!partA || !partB || partA === partB) continue;
      const reactionTorque = Math.abs(joint.getReactionTorque(1 / STEP));
      if (!Number.isFinite(reactionTorque) || reactionTorque < MIN_REACTION_TORQUE) continue;
      loads.push({ partA, partB, portA: 'axle', portB: 'axle', reactionTorque });
    }
    return loads;
  };
}
