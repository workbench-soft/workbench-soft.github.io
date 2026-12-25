import { PARTS, type Body } from './machine.ts';
import { hasState, markState } from './machine-part-state.ts';
import { isShotId } from './machine-shot-id.ts';
import { isBurning } from './machine-fire-state.ts';
import type { Realm, Thing } from './machine-realm.ts';

export const isBalloon = ({ model }: Thing) => !!PARTS[model.kind].buoyancy;

/** Pops the balloon: it lets go of its ropes and leaves the scene. */
export function popBalloon<E extends Thing>(realm: Realm<E>, entry: E, items: Body[]) {
  const { id } = entry.model;
  if (hasState(items, id, 'popped')) return;
  markState(items, id, 'popped');
  markState(items, id, 'gone');
  realm.cutRopes(entry);
  realm.vanish(entry);
}

/** G11: a spinning gear or pulley, a flying shot, a flame or a needle pops each balloon it touches. */
export function popUpdater<E extends Thing>(realm: Realm<E>, entries: readonly E[], items: Body[]) {
  if (!entries.some(isBalloon)) return () => {};
  const sharp = (other: E) => {
    const { surprise, transmission } = PARTS[other.model.kind];
    if (surprise?.mode === 'needle' || isShotId(other.model.id)) return true;
    return (transmission && Math.abs(realm.spin(other)) > 1) || isBurning(items, other.model.id);
  };
  return () => {
    for (const entry of entries) {
      if (!isBalloon(entry) || hasState(items, entry.model.id, 'popped')) continue;
      if (entries.some((other) => other !== entry && sharp(other) && realm.touching(entry, other)))
        popBalloon(realm, entry, items);
    }
  };
}
