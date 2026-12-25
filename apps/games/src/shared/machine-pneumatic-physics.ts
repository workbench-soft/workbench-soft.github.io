import { PARTS, type Body, type Link } from './machine.ts';
import { type Entry, PPM } from './machine-physics-bodies.ts';
import { slideJoint } from './machine-linear-physics.ts';
import { airSupply, springReturn } from './machine-pneumatic-supply.ts';

export function pneumaticUpdater(entries: Entry[], items: Body[], links: Link[]) {
  const cylinders = entries.filter(({ model }) => PARTS[model.kind].pneumatic?.role === 'cylinder');
  const hoses = links.filter((link) => link.type === 'hose');
  if (!cylinders.length && !hoses.length) return () => {};
  const supply = airSupply(items, hoses);
  return () => {
    const pressures = supply();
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
        const force = springReturn(profile.returnForce, joint.getJointTranslation(), joint.getJointSpeed());
        body.applyForceToCenter({ x: Math.cos(model.a) * force, y: Math.sin(model.a) * force }, true);
      }
      body.setAwake(true);
    }
  };
}
