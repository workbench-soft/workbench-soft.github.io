import type { Collider, RigidBody, World } from '@dimforge/rapier3d-deterministic-compat';
import { PARTS, type Body } from '../machine.ts';
import type { SpatialEntry } from './spatial-body.ts';

import { spatialSensorState } from './spatial-sensor-state.ts';

/** Optical, contact, limit and pressure sensors; rockers and remote sensors stay planned. */
const sensing = (model: Body) => {
  const spec = PARTS[model.kind];
  return spec.signal === 'sensor' && spec.rockAngle === undefined && !spec.remoteSensor;
};

// The same rules as the planar sensors: a pressure plate counts dynamic bodies up to its mass,
// a limit switch any body that is not fixed, a contact sensor any part that is not fixed.
function counts(sensor: Body, target: Body | undefined, body: RigidBody) {
  const mode = PARTS[sensor.kind].sensorMode;
  if (mode === 'pressure') return body.isDynamic();
  if (mode === 'limit') return !body.isFixed();
  return !!target && !PARTS[target.kind].fixed;
}

function touching(world: World, sensor: SpatialEntry, colliders: Map<number, Body>) {
  const bodies = new Map<number, RigidBody>();
  const mode = PARTS[sensor.model.kind].sensorMode;
  const intersection = mode === undefined || mode === 'momentary';
  for (let i = 0; i < sensor.body.numColliders(); i++) {
    const own = sensor.body.collider(i);
    if (intersection) {
      world.intersectionPairsWith(own, (other: Collider) => {
        const body = other.parent();
        if (body && body.handle !== sensor.body.handle && counts(sensor.model, colliders.get(other.handle), body))
          bodies.set(body.handle, body);
      });
      continue;
    }
    world.contactPairsWith(own, (other: Collider) => {
      const body = other.parent();
      if (!body || body.handle === sensor.body.handle || bodies.has(body.handle)) return;
      if (!counts(sensor.model, colliders.get(other.handle), body)) return;
      world.contactPair(own, other, (manifold) => {
        if (manifold.numContacts() > 0) bodies.set(body.handle, body);
      });
    });
  }
  return [...bodies.values()];
}

/**
 * Sets the signal of each sensor from the Rapier contacts of the last step, so A11 doors and
 * other readers of `hasSignal` see it as in the planar world.
 */
export function spatialSensors(world: World, entries: SpatialEntry[], items: Body[], colliders: Map<number, Body>) {
  const sensors = entries.filter(({ model }) => sensing(model));
  if (!sensors.length) return () => {};
  const { active, history } = spatialSensorState(items);
  return () => {
    for (const sensor of sensors) {
      const id = sensor.model.id;
      const spec = PARTS[sensor.model.kind];
      // Like the planar optical sensor, the first crossing latches until the run resets.
      if (spec.sensorMode === undefined && active.has(id)) continue;
      const bodies = touching(world, sensor, colliders);
      const threshold = spec.sensorMass;
      const mass = bodies.reduce((sum, body) => sum + body.mass(), 0);
      const on = bodies.length > 0 && (threshold === undefined || mass >= threshold);
      if (on) {
        active.add(sensor.model.id);
        history.add(sensor.model.id);
      } else active.delete(sensor.model.id);
    }
  };
}
