import { PARTS, type Body } from './machine.ts';
import { markState } from './machine-part-state.ts';
import type { Realm, Thing } from './machine-realm.ts';
import { hasSignal } from './machine-signal-graph.ts';
import { isBalloon, popBalloon } from './machine-surprise-pop.ts';

/** G11: scissors snip once. Each rope at the blades is cut and both its ends are marked `cut`. */
export function scissorsUpdater<E extends Thing>(realm: Realm<E>, entries: readonly E[], items: Body[]) {
  const blades = entries.filter(({ model }) => PARTS[model.kind].surprise?.mode === 'scissors');
  if (!blades.length) return () => {};
  const done = new Set<E>();
  // A moving part presses the handle from above or below.
  const pressed = (blade: E) =>
    entries.some((other) => {
      if (other === blade || !realm.loose(other)) return false;
      const v = realm.velocity(other);
      return Math.hypot(v.x, v.y, v.z) > 1 && realm.touching(blade, other);
    });
  return () => {
    for (const blade of blades) {
      if (done.has(blade) || (!hasSignal(items, blade.model.id) && !pressed(blade))) continue;
      done.add(blade);
      markState(items, blade.model.id, 'on');
      const profile = PARTS[blade.model.kind].surprise as { reach: number };
      for (const { model } of realm.cutRopes(blade, profile.reach)) markState(items, model.id, 'cut');
      for (const other of entries)
        if (isBalloon(other) && realm.touching(blade, other)) popBalloon(realm, other, items);
    }
  };
}
