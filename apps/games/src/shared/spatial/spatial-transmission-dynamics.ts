import { STEP, type Body } from '../machine.ts';
import { recordPhysicsEvent } from '../machine-physics-events.ts';
import { axleDot, type Rotor } from './spatial-transmission-graph.ts';

function inverseInertia({ body, axis }: Rotor) {
  const { x, y, z } = axis;
  const m = body.effectiveWorldInvInertia();
  return axleDot(axis, {
    x: m.m11 * x + m.m12 * y + m.m13 * z,
    y: m.m12 * x + m.m22 * y + m.m23 * z,
    z: m.m13 * x + m.m23 * y + m.m33 * z,
  });
}

export function sampleComponent(component: Rotor[]) {
  let momentum = 0;
  let combinedInertia = 0;
  const samples = component.map((rotor) => {
    const speed = axleDot(rotor.axis, rotor.body.angvel());
    const inertia = 1 / inverseInertia(rotor);
    momentum += inertia * rotor.factor * speed;
    combinedInertia += inertia * rotor.factor * rotor.factor;
    return { speed, inertia };
  });
  if (combinedInertia <= 0 || !Number.isFinite(combinedInertia)) return undefined;
  return {
    component,
    samples,
    combinedInertia,
    speed: momentum / combinedInertia,
    clutchImpulses: new Map<string, number>(),
  };
}

export type ComponentMotion = NonNullable<ReturnType<typeof sampleComponent>>;

/** Apply the final velocities once, and measure the reactions along the rigid tree. */
export function applyComponent(items: Body[], motion: ComponentMotion) {
  const { component, samples, speed, clutchImpulses } = motion;
  const reactions = component.map(({ id, body, axis, factor }, i) => {
    const change = speed * factor - samples[i].speed;
    const impulse = Math.abs(change) <= 1e-6 ? 0 : change * samples[i].inertia;
    if (impulse) body.applyTorqueImpulse({ x: axis.x * impulse, y: axis.y * impulse, z: axis.z * impulse }, true);
    // The belt directly supplied this impulse at the shaft. Rigid edges carry the remainder.
    return impulse * factor - (clutchImpulses.get(id) ?? 0);
  });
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
