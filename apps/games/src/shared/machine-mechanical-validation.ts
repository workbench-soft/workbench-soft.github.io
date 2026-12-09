import type { PartSpec } from './machine-materials.ts';

const within = (value: number | undefined, min: number, max: number) =>
  value !== undefined && Number.isFinite(value) && value >= min && value <= max;

// Catalogue checks for W03 pulley and spring-release mechanisms.
export function mechanicalSpecError(spec: PartSpec): string | undefined {
  if (spec.hoistRatio !== undefined && (!spec.fixed || ![spec.hoistSlack ? 1 : 2, 2, 3].includes(spec.hoistRatio)))
    return 'hoist ratio';
  if (spec.hoistSlack !== undefined && !(spec.hoistRatio && within(spec.hoistSlack, 1, 120))) return 'hoist slack';
  const catapult = spec.catapult;
  if (!catapult) return undefined;
  const travel = spec.pivotTravel;
  if (!spec.releaseLatch || !spec.pivot || !travel || travel.max !== 0 || !within(travel.min, -1.6, -0.3))
    return 'catapult travel';
  if (!within(catapult.torque, 5, 400) || !within(catapult.speed, 1, 20)) return 'catapult spring';
  return undefined;
}
