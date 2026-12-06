import type { World } from 'planck';
import { STEP } from './machine.ts';
import { FrictionBeltJoint } from './machine-friction-joint.ts';

export type FrictionSample = Readonly<{
  partA: string;
  partB: string;
  torqueA: number;
  torqueB: number;
  powerA: number;
  powerB: number;
}>;

// Read actual accumulated reaction impulses after the native world step.
// Solver iteration work is not physical elapsed work. As for GearJoint,
// signed final shaft power identifies transfer; release destroys the row.
export function frictionSamples(world: World): readonly FrictionSample[] {
  const samples: FrictionSample[] = [];
  for (let joint = world.getJointList(); joint; joint = joint.getNext()) {
    if (!(joint instanceof FrictionBeltJoint)) continue;
    const a = joint.getBodyA();
    const b = joint.getBodyB();
    if (!a.isAwake() && !b.isAwake()) continue;
    const torqueA = joint.shaftTorqueA(1 / STEP);
    const torqueB = joint.getReactionTorque(1 / STEP);
    const powerA = torqueA * a.getAngularVelocity();
    const powerB = torqueB * b.getAngularVelocity();
    if (![torqueA, torqueB, powerA, powerB].every(Number.isFinite) || !torqueA) continue;
    samples.push({ partA: joint.partA, partB: joint.partB, torqueA, torqueB, powerA, powerB });
  }
  return samples;
}
