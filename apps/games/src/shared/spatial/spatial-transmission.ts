import { STEP, type Body, type Link } from '../machine.ts';
import { recordPhysicsEvent } from '../machine-physics-events.ts';
import { registerTransmissionGraph } from '../machine-transmission-evidence.ts';
import type { SpatialEntry } from './spatial-body.ts';
import { axleDot, spatialTransmissionGraph, type Rotor } from './spatial-transmission-graph.ts';

function inverseInertia({ body, axis }: Rotor) {
  const { x, y, z } = axis;
  const m = body.effectiveWorldInvInertia();
  return axleDot(axis, {
    x: m.m11 * x + m.m12 * y + m.m13 * z,
    y: m.m12 * x + m.m22 * y + m.m23 * z,
    z: m.m13 * x + m.m23 * y + m.m33 * z,
  });
}

/** Project each coupled component to one angular velocity while conserving generalized angular momentum. */
function project(items: Body[], component: Rotor[]) {
  let momentum = 0;
  let combinedInertia = 0;
  const samples = component.map((rotor) => {
    const speed = axleDot(rotor.axis, rotor.body.angvel());
    const inertia = 1 / inverseInertia(rotor);
    momentum += inertia * rotor.factor * speed;
    combinedInertia += inertia * rotor.factor * rotor.factor;
    return { speed, inertia };
  });
  if (combinedInertia <= 0 || !Number.isFinite(combinedInertia)) return;
  const speed = momentum / combinedInertia;
  const reactions = component.map(({ body, axis, factor }, i) => {
    const change = speed * factor - samples[i].speed;
    if (Math.abs(change) <= 1e-6) return 0;
    const impulse = change * samples[i].inertia;
    body.applyTorqueImpulse({ x: axis.x * impulse, y: axis.y * impulse, z: axis.z * impulse }, true);
    return impulse * factor;
  });
  // Each tree edge transfers the combined impulse supplied to the component below it.
  for (let i = component.length - 1; i > 0; i--) {
    const { id, factor, parent } = component[i];
    const from = component[parent].id;
    const reaction = reactions[i];
    reactions[parent] += reaction;
    if (Math.abs(reaction / factor / STEP) < 0.01) continue;
    recordPhysicsEvent(items, 'transmission-load', from, id);
    const power = (reaction * speed) / STEP;
    if (Math.abs(power) >= 0.01)
      recordPhysicsEvent(items, 'transmission-power', power > 0 ? from : id, power > 0 ? id : from);
  }
}

export function spatialTransmissionSolver(entries: SpatialEntry[], items: Body[], links: Link[], validate: boolean) {
  const { components, installed, meshes } = spatialTransmissionGraph(entries, links, validate);
  if (installed.length) registerTransmissionGraph(items, installed);
  return { installed, meshes, project: () => components.forEach((component) => project(items, component)) };
}
