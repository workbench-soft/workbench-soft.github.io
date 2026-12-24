import type { World } from '@dimforge/rapier3d-deterministic-compat';
import { jetAir } from '../machine-air-flows.ts';
import { fieldProfile } from '../machine-field-force.ts';
import { hasSignal } from '../machine-signal-graph.ts';
import { isPowered } from '../machine-signals.ts';
import { PARTS, STEP, type Body } from '../machine.ts';
import type { SpatialEntry } from './spatial-body.ts';
import { flowOn, forwardOf } from './spatial-fields.ts';
import { spatialDriveTorque, spatialRotorAxis } from './spatial-joints.ts';
import { touches } from './spatial-touch.ts';
import { axleDot } from './spatial-transmission-graph.ts';

const runnerOf = ({ model }: SpatialEntry) => PARTS[model.kind].runner;
const spin = ({ body, rotor }: SpatialEntry) => axleDot(spatialRotorAxis(rotor!), body.angvel());

// A crank turns while its switch is on. A bumped mouse runs until its charge is spent.
function motors(world: World, entries: SpatialEntry[], items: Body[], colliders: Map<number, Body>) {
  const loose = new Set(entries.filter((e) => !e.rotor && !e.pivot && !e.slide).map(({ model }) => model));
  return entries.flatMap((entry) => {
    const { model, body, rotor } = entry;
    const runner = runnerOf(entry);
    if (!rotor || (runner?.mode !== 'crank' && runner?.mode !== 'bump')) return [];
    const torque = spatialDriveTorque(model, PARTS[model.kind]);
    let charge = 0;
    const running = () => {
      if (runner.mode === 'crank') return hasSignal(items, model.id);
      const bumped = touches(world, body, colliders).some(
        ({ body: other, part, impulse }) => other.isDynamic() && part && loose.has(part) && impulse >= runner.impulse,
      );
      charge = bumped ? runner.charge : Math.max(0, charge - 1);
      return charge > 0;
    };
    return [
      () => {
        const on = running();
        rotor.setMotorMaxForce(on ? torque : 0);
        if (on && body.isSleeping()) body.wakeUp();
      },
    ];
  });
}

// A belt fan blows along the way it was placed, scaled by its shaft speed. A windmill takes
// torque from every blow that reaches its hub, up to its top speed.
function air(entries: SpatialEntry[], items: Body[]) {
  const mills = entries.filter((entry) => runnerOf(entry)?.mode === 'windmill');
  const blowers = entries.flatMap((entry) => {
    const runner = runnerOf(entry);
    const belt = runner?.mode === 'fan' ? runner : undefined;
    const field = PARTS[entry.model.kind].field === 'fan' ? fieldProfile(entry.model.kind) : undefined;
    const profile = belt ? jetAir(belt) : field;
    if (!profile) return [];
    const speed = () => (belt ? Math.min(1, Math.abs(spin(entry)) / belt.full) : +isPowered(items, entry.model));
    return [{ entry, belt, profile, forward: forwardOf(entry), speed }];
  });
  const targets = entries.filter((e) => e.body.isDynamic() && !e.rotor && !e.pivot && !e.slide);
  return () => {
    const blows = blowers.map((blower) => ({ ...blower, scale: blower.speed() })).filter(({ scale }) => scale >= 0.02);
    for (const { entry, belt, profile, forward, scale } of blows) {
      if (!belt) continue;
      for (const { model, body } of targets) {
        const f = flowOn(profile, entry, forward, { model, body });
        const k = scale * STEP;
        if (f) body.applyImpulse({ x: f.x * k, y: f.y * k, z: f.z * k }, true);
      }
    }
    for (const mill of mills) {
      const runner = runnerOf(mill);
      if (runner?.mode !== 'windmill') continue;
      let push = 0;
      for (const { entry, profile, forward, scale } of blows) {
        const f = flowOn(profile, entry, forward, mill);
        if (f) push += Math.hypot(f.x, f.y, f.z) * scale;
      }
      const axis = spatialRotorAxis(mill.rotor!);
      const torque = -runner.torque * push * Math.max(0, 1 - Math.abs(spin(mill)) / runner.top) * STEP;
      if (torque) mill.body.applyTorqueImpulse({ x: axis.x * torque, y: axis.y * torque, z: axis.z * torque }, true);
    }
  };
}

export function spatialRunners(world: World, entries: SpatialEntry[], items: Body[], colliders: Map<number, Body>) {
  const updates = [...motors(world, entries, items, colliders), air(entries, items)];
  return () => {
    for (const update of updates) update();
  };
}
