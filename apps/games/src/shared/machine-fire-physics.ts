import { PARTS, type Body } from './machine.ts';
import { PPM } from './machine-physics-scale.ts';
import { hasSignal } from './machine-signal-graph.ts';
import { recordPhysicsEvent } from './machine-physics-events.ts';
import { flammable, type FireProfile } from './machine-fire-profile.ts';
import { burnOut, fireMark, ignite, isBurning, litAt } from './machine-fire-state.ts';
import { blast } from './machine-blast.ts';
import { distance, type Realm, type Thing } from './machine-realm.ts';

/** Ticks a flame must touch a fire part before that part lights. */
export const IGNITE_TICKS = 12;
const profileOf = (entry: Thing) => PARTS[entry.model.kind].fire as FireProfile;

// G01: candles, matches, fuses, flint, rockets and charges. Fire spreads
// only by touch, never through the air; every choice runs in entry order.
export function fireUpdater<E extends Thing>(realm: Realm<E>, entries: readonly E[], items: Body[]) {
  const fire = entries.filter(({ model }) => PARTS[model.kind].fire);
  if (!fire.length) return () => {};
  const strikes = realm.strikes(fire);
  const heat = new Map<string, number>();
  let tick = 0;
  const light = (entry: E, by?: E) => {
    if (!flammable(profileOf(entry)) || !ignite(items, entry.model.id, tick)) return;
    if (by) recordPhysicsEvent(items, 'contact', by.model.id, entry.model.id);
    realm.wake(entry);
  };
  const explode = (entry: E) => {
    const profile = profileOf(entry);
    if (profile.role !== 'charge' || fireMark(items, entry.model.id) === 'broken') return;
    for (const reached of blast(realm, items, entries, entry, profile.radius, profile.impulse, tick)) {
      if (fire.includes(reached)) light(reached, entry);
    }
  };
  const lightTouching = (source: E, delay: number) => {
    for (const target of fire) {
      if (target === source || fireMark(items, target.model.id) || !realm.touching(source, target)) continue;
      const key = source.model.id + '>' + target.model.id;
      const ticks = (heat.get(key) ?? 0) + 1;
      heat.set(key, ticks);
      if (ticks >= delay) light(target, source);
    }
  };
  for (const entry of fire) if (profileOf(entry).role === 'candle') light(entry);
  return () => {
    tick++;
    for (const [entry, strength] of strikes()) {
      const profile = profileOf(entry);
      if (profile.role === 'match' && strength >= profile.strike) light(entry);
      if (profile.role === 'flint' && strength >= profile.strike) spark(entry, profile.radius);
      if (profile.role === 'charge' && profile.shock !== undefined && strength >= profile.shock) explode(entry);
    }
    for (const entry of fire) {
      const profile = profileOf(entry);
      const id = entry.model.id;
      if (profile.role === 'charge' && !fireMark(items, id) && hasSignal(items, id)) explode(entry);
      if (!isBurning(items, id)) continue;
      const age = tick - litAt(items, id)!;
      if (profile.role === 'charge') {
        if (age >= profile.fuseTicks) explode(entry);
        continue;
      }
      if (profile.role === 'rocket' && age < profile.burnTicks) {
        const nose = realm.axis(entry, { x: 0, y: -1, z: 0 });
        const push = profile.thrust;
        realm.force(entry, { x: nose.x * push, y: nose.y * push, z: nose.z * push });
      }
      const spent =
        (profile.role === 'match' || profile.role === 'fuse' || profile.role === 'rocket') && age >= profile.burnTicks;
      // A fuse carries its flame to the far end, then lights whatever touches it there.
      // A rocket in flight lights a fuse on the first touch of its exhaust.
      if (profile.role === 'fuse') {
        if (spent) lightTouching(entry, 1);
      } else if (!spent) lightTouching(entry, profile.role === 'rocket' ? 1 : IGNITE_TICKS);
      if (spent) burnOut(items, id);
    }
  };

  function spark(flint: E, radius: number) {
    const centre = realm.centre(flint);
    for (const target of fire)
      if (target !== flint && distance(realm.centre(target), centre) * PPM <= radius) light(target, flint);
  }
}
