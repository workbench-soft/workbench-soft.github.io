import { PARTS, type Body, type Link } from './machine.ts';
import { type Entry, PPM } from './machine-physics-bodies.ts';
import { slideJoint } from './machine-linear-physics.ts';
import { activeSignals } from './machine-signals.ts';
import { pneumaticNetwork } from './machine-pneumatic-network.ts';
import { recordPhysicsEvent } from './machine-physics-events.ts';

export function pneumaticUpdater(entries: Entry[], items: Body[], links: Link[]) {
  const cylinders = entries.filter(({ model }) => PARTS[model.kind].pneumatic?.role === 'cylinder');
  const hoses = links.filter((link) => link.type === 'hose');
  if (!cylinders.length && !hoses.length) return () => {};
  const evaluate = pneumaticNetwork(items, hoses);
  return () => {
    const pressures = evaluate(new Set(activeSignals(items)));
    for (const hose of hoses) {
      if ((pressures.get(hose.from) ?? 0) > 0) recordPhysicsEvent(items, 'pneumatic-pressure', hose.from, hose.to);
    }
    for (const { body, model } of cylinders) {
      const profile = PARTS[model.kind].pneumatic!;
      const joint = slideJoint(body);
      if (profile.role !== 'cylinder' || !joint) continue;
      const pressure = pressures.get(model.id) ?? 0;
      joint.enableMotor(pressure > 0);
      if (pressure > 0) {
        joint.setMotorSpeed(profile.speed / PPM);
        joint.setMaxMotorForce(pressure * 1000 * profile.area);
      } else {
        const force = Math.max(
          -profile.returnForce,
          Math.min(profile.returnForce, -joint.getJointTranslation() * 25 - joint.getJointSpeed() * 8),
        );
        body.applyForceToCenter({ x: Math.cos(model.a) * force, y: Math.sin(model.a) * force }, true);
      }
      body.setAwake(true);
    }
  };
}
