import { setRemoteSignal } from '../machine-signal-graph.ts';
import { PARTS, STEP, type Body } from '../machine.ts';
import type { SpatialEntry } from './spatial-body.ts';
import { spatialRotorAxis } from './spatial-joints.ts';
import { spatialSensorState } from './spatial-sensor-state.ts';
import { axleDot } from './spatial-transmission-graph.ts';

/** A generator reads the shaft after the wire pass, like its planar counterpart. */
export function spatialGenerators(entries: SpatialEntry[], items: Body[]) {
  const generators = entries.flatMap(({ model, body, rotor }) => {
    const profile = PARTS[model.kind].runner;
    if (profile?.mode !== 'generator' || !rotor) return [];
    return [{ id: model.id, body, profile, axis: spatialRotorAxis(rotor) }];
  });
  if (generators.length) spatialSensorState(items);
  return () => {
    for (const { id, body, profile, axis } of generators) {
      const speed = axleDot(axis, body.angvel());
      setRemoteSignal(items, id, Math.abs(speed) >= profile.threshold);
      // Integrate the coil torque once. A Rapier torque would persist into the next tick.
      const impulse = -profile.load * speed * STEP;
      if (impulse) body.applyTorqueImpulse({ x: impulse * axis.x, y: impulse * axis.y, z: impulse * axis.z }, false);
    }
  };
}
