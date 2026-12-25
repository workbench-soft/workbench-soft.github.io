import { airSupply, springReturn } from '../machine-pneumatic-supply.ts';
import { PPM } from '../machine-physics-scale.ts';
import { PARTS, STEP, type Body, type Link } from '../machine.ts';
import { rapier } from './rapier-load.ts';
import type { SpatialEntry } from './spatial-body.ts';
import { drive } from './spatial-joints.ts';
import { rotate } from './spatial-pose.ts';
import { slidePosition } from './spatial-slides.ts';
import { axleDot } from './spatial-transmission-graph.ts';

/** Pressure drives each piston along its own rail; a vented one springs back. */
export function spatialPneumatics(entries: SpatialEntry[], items: Body[], links: Link[]) {
  const R = rapier();
  const cylinders = entries.flatMap((entry) => {
    const profile = PARTS[entry.model.kind].pneumatic;
    return profile?.role === 'cylinder' && entry.slide ? [{ entry, joint: entry.slide, profile }] : [];
  });
  if (!cylinders.length && !links.some(({ type }) => type === 'hose')) return () => {};
  const supply = airSupply(items, links);
  return () => {
    const pressures = supply();
    for (const { entry, joint, profile } of cylinders) {
      const { model, body } = entry;
      const newtons = (pressures.get(model.id) ?? 0) * 1000 * profile.area;
      drive(R, joint, profile.speed / PPM, newtons);
      body.wakeUp();
      if (newtons > 0) continue;
      const rail = rotate(joint.body1().rotation(), { x: 1, y: 0, z: 0 });
      const k = springReturn(profile.returnForce, slidePosition(entry), axleDot(rail, body.linvel())) * STEP;
      body.applyImpulse({ x: rail.x * k, y: rail.y * k, z: rail.z * k }, true);
    }
  };
}
