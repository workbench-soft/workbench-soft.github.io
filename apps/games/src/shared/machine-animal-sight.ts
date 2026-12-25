import { PPM } from './machine-physics-scale.ts';
import { distance as metres, type Realm, type Thing, type Vec } from './machine-realm.ts';

export const STILL: Vec = { x: 0, y: 0, z: 0 };
export const goes = (dir: Vec) => dir.x !== 0 || dir.z !== 0;
/** Speed along the ground, in m/s. */
export const pace = (v: Vec) => Math.hypot(v.x, v.z);
export const back = ({ x, z }: Vec): Vec => ({ x: -x, y: 0, z: -z });

export const distance = <E extends Thing>(realm: Realm<E>, a: E, b: E) => metres(realm.at(a), realm.at(b)) * PPM;

/** The way along the ground from one part to another, and how far it is in px. */
export function way<E extends Thing>(realm: Realm<E>, from: E, to: E): { ahead: Vec; far: number } {
  const [a, b] = [realm.at(from), realm.at(to)];
  const [dx, dz] = [(b.x - a.x) * PPM, (b.z - a.z) * PPM];
  const far = Math.hypot(dx, dz);
  return { ahead: far > 0 ? { x: dx / far, y: 0, z: dz / far } : STILL, far };
}

/** The nearest of `targets` within `range` px that `self` sees, in entry order on ties. */
export function nearestSeen<E extends Thing>(realm: Realm<E>, self: E, targets: readonly E[], range: number) {
  let best: E | undefined;
  let bestDistance = range;
  for (const target of targets) {
    if (target === self) continue;
    const d = distance(realm, self, target);
    if ((best ? d < bestDistance : d <= range) && realm.sees(self, target)) {
      best = target;
      bestDistance = d;
    }
  }
  return best;
}
