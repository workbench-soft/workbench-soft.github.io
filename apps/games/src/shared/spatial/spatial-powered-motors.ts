import { isPowered } from '../machine-signals.ts';
import { PARTS, type Body } from '../machine.ts';
import type { SpatialEntry } from './spatial-body.ts';
import { spatialDriveTorque } from './spatial-joints.ts';
import { rotate } from './spatial-pose.ts';

/** A switched kinematic motor drives along its own axle only while its input is high. */
export function spatialPoweredMotorUpdater(entries: SpatialEntry[], items: Body[]) {
  const motors = entries.flatMap(({ body, model }) => {
    const spec = PARTS[model.kind];
    return spec.signal === 'actuator' && spec.motor !== undefined && body.isKinematic()
      ? [{ body, model, speed: spec.motor }]
      : [];
  });
  const rotors = entries.flatMap(({ body, model, rotor }) => {
    const spec = PARTS[model.kind];
    return rotor && spec.signal === 'actuator' && spec.drive !== undefined
      ? [{ body, model, rotor, torque: spatialDriveTorque(model, spec) }]
      : [];
  });
  return () => {
    for (const { body, model, speed } of motors) {
      const spin = isPowered(items, model) ? speed : 0;
      body.setAngvel(rotate(body.rotation(), { x: 0, y: 0, z: spin }), true);
    }
    for (const { body, model, rotor, torque } of rotors) {
      const force = isPowered(items, model) ? torque : 0;
      rotor.setMotorMaxForce(force);
      if (force > 0 && body.isSleeping()) body.wakeUp();
    }
  };
}
