import { PARTS, type Body } from './machine.ts';
import { isPowered } from './machine-signals.ts';
import { hasState, markState } from './machine-part-state.ts';
import type { AnimalProfile } from './machine-animal-profile.ts';
import { back, distance, nearestSeen, STILL } from './machine-animal-sight.ts';
import type { Realm, Thing } from './machine-realm.ts';

type Of<M> = Extract<AnimalProfile, { mode: M }>;
type Tick = (think: boolean) => void;
const profileOf = <M extends AnimalProfile['mode']>({ model }: Thing) => PARTS[model.kind].animal as Of<M>;

/** A powered can opener opens food cans in reach. */
export const opener =
  <E extends Thing>(realm: Realm<E>, entry: E, cans: E[], items: Body[]): Tick =>
  () => {
    if (!isPowered(items, entry.model)) return;
    for (const can of cans)
      if (distance(realm, entry, can) <= profileOf<'opener'>(entry).reach) markState(items, can.model.id, 'on');
  };

/** The monkey pedals its belt axle while it sees a banana. */
export const monkey =
  <E extends Thing>(realm: Realm<E>, entry: E, bananas: E[], items: Body[]): Tick =>
  (think) => {
    if (!think || !realm.axled(entry)) return;
    const on = !!nearestSeen(realm, entry, bananas, profileOf<'monkey'>(entry).sight);
    if (on) markState(items, entry.model.id, 'on');
    realm.drive(entry, on);
  };

/** A load jerking its rope taut at `pull` m/s draws the curtain open: it stops blocking sight and bodies. */
export function curtain<E extends Thing>(realm: Realm<E>, entry: E, items: Body[]): Tick {
  // The rope stops the load in the same step it goes taut, so the jerk is the speed one tick before.
  const before = new Map<unknown, number>();
  return () => {
    if (hasState(items, entry.model.id, 'on')) return;
    for (const { rope, speed, taut } of realm.tugs(entry)) {
      const jerk = before.get(rope) ?? 0;
      before.set(rope, speed);
      if (!taut || jerk < profileOf<'curtain'>(entry).pull) continue;
      markState(items, entry.model.id, 'on');
      return realm.open(entry);
    }
  };
}

/** The lizard flicks a slow loose body in front of it up and forward, then rests. */
export function lizard<E extends Thing>(realm: Realm<E>, entry: E, entries: readonly E[]): Tick {
  const profile = profileOf<'lizard'>(entry);
  let rest = 0;
  return (think) => {
    if (rest > 0) rest--;
    if (!think || rest > 0) return;
    const front = entry.model.flip ? back(realm.ahead(entry)) : realm.ahead(entry);
    const at = realm.at(entry);
    const target = entries.find((other) => {
      if (!realm.loose(other) || PARTS[other.model.kind].animal || realm.jointed(other)) return false;
      const v = realm.velocity(other);
      const p = realm.at(other);
      const inFront = (p.x - at.x) * front.x + (p.z - at.z) * front.z >= 0;
      return Math.hypot(v.x, v.y, v.z) < 1.5 && inFront && distance(realm, entry, other) <= profile.reach;
    });
    if (!target) return;
    const toss = profile.toss * realm.mass(target);
    realm.setVelocity(target, STILL);
    realm.impulse(target, { x: front.x * toss * 0.5, y: -toss, z: front.z * toss * 0.5 });
    rest = profile.cooldown;
  };
}
