import { accumulatedFrictionImpulse } from '../machine-friction-impulse.ts';
import { recordPhysicsEvent } from '../machine-physics-events.ts';
import { STEP, type Body } from '../machine.ts';
import type { ComponentMotion } from './spatial-transmission-dynamics.ts';
import type { Coupling } from './spatial-transmission-graph.ts';

type Shaft = { motion: ComponentMotion; factor: number };

function prepareClutches(motions: ComponentMotion[], clutches: Coupling[]) {
  const shafts = new Map<string, Shaft>();
  for (const motion of motions) for (const { id, factor } of motion.component) shafts.set(id, { motion, factor });

  return clutches.flatMap(({ a, b, ratio, torque }) => {
    const first = shafts.get(a.id);
    const second = shafts.get(b.id);
    if (!first || !second) return [];
    const weightA = first.factor;
    const weightB = second.factor * ratio;
    const inverseInertia = weightA ** 2 / first.motion.combinedInertia + weightB ** 2 / second.motion.combinedInertia;
    return [{ a, b, first, second, weightA, weightB, inverseInertia, limit: torque * STEP, impulse: 0 }];
  });
}

function noteImpulse({ motion }: Shaft, id: string, impulse: number) {
  motion.clutchImpulses.set(id, (motion.clutchImpulses.get(id) ?? 0) + impulse);
}

/** A bounded velocity constraint. Only per-tick impulses are accumulated, so slips have no angle history. */
export function solveClutches(items: Body[], motions: ComponentMotion[], clutches: Coupling[]) {
  if (!clutches.length) return;
  const constraints = prepareClutches(motions, clutches);
  for (let iteration = 0; iteration < 12; iteration++) {
    for (const edge of constraints) {
      const { first, second, weightA, weightB, inverseInertia, limit, impulse } = edge;
      const speedError = weightA * first.motion.speed + weightB * second.motion.speed;
      edge.impulse = accumulatedFrictionImpulse(speedError, inverseInertia, limit, impulse);
      const change = edge.impulse - impulse;
      first.motion.speed += (weightA * change) / first.motion.combinedInertia;
      second.motion.speed += (weightB * change) / second.motion.combinedInertia;
    }
  }
  for (const { a, b, first, second, weightA, weightB, impulse } of constraints) {
    const impulseA = weightA * impulse;
    const impulseB = weightB * impulse;
    noteImpulse(first, a.id, impulseA);
    noteImpulse(second, b.id, impulseB);
    if (Math.abs(impulse / STEP) < 0.01) continue;
    recordPhysicsEvent(items, 'transmission-load', a.id, b.id);
    const powerA = (impulseA * first.motion.speed) / STEP;
    const powerB = (impulseB * second.motion.speed) / STEP;
    if (Math.min(Math.abs(powerA), Math.abs(powerB)) < 0.01 || Math.sign(powerA) === Math.sign(powerB)) continue;
    const [source, receiver] = powerA < 0 ? [a, b] : [b, a];
    recordPhysicsEvent(items, 'transmission-power', source.id, receiver.id);
  }
}
