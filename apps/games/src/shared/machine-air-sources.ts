import { PARTS, type Body } from './machine.ts';
import { jetAir, type Air } from './machine-air-flows.ts';
import { heatsFrom } from './machine-air-profile.ts';
import { fieldProfile } from './machine-field-force.ts';
import { isBurning } from './machine-fire-state.ts';
import { PPM } from './machine-physics-scale.ts';
import type { Realm, Thing } from './machine-realm.ts';
import { isPowered } from './machine-signals.ts';

/** Powered fans and belt fans that turn; their own updaters already push bodies. */
export function blowingFans<E extends Thing>(realm: Realm<E>, entries: readonly E[], items: Body[]) {
  const fans = entries.filter(({ model }) => PARTS[model.kind].field === 'fan');
  const beltFans = entries.filter(({ model }) => PARTS[model.kind].runner?.mode === 'fan');
  return () => {
    const blows: { from: E; air: Air }[] = [];
    for (const from of fans) {
      const air = fieldProfile(from.model.kind);
      if (air && isPowered(items, from.model)) blows.push({ from, air });
    }
    for (const from of beltFans) {
      const { runner } = PARTS[from.model.kind];
      if (runner?.mode === 'fan' && Math.abs(realm.spin(from)) / runner.full >= 0.02)
        blows.push({ from, air: jetAir(runner) });
    }
    return blows;
  };
}

/** Whether a burning fire part sits under `entry`, within `reach` px and its width. */
export function flameBelow<E extends Thing>(
  realm: Realm<E>,
  fire: readonly E[],
  items: Body[],
  entry: E,
  reach: number,
) {
  const p = realm.at(entry);
  const half = PARTS[entry.model.kind].w / 2;
  return fire.some((flame) => {
    if (flame === entry || !isBurning(items, flame.model.id)) return false;
    const q = realm.at(flame);
    const aside = Math.hypot(q.x * PPM - p.x * PPM, q.z * PPM - p.z * PPM);
    return heatsFrom(0, p.y * PPM, half, aside, q.y * PPM, reach);
  });
}
