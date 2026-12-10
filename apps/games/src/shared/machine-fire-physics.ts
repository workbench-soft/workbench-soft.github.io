import type { World } from 'planck';
import { PARTS, type Body } from './machine.ts';
import { PPM, type Entry } from './machine-physics-bodies.ts';
import { hasSignal } from './machine-signal-graph.ts';
import { recordPhysicsEvent } from './machine-physics-events.ts';
import { flammable, type FireProfile } from './machine-fire-profile.ts';
import { burnOut, fireMark, ignite, isBurning, litAt } from './machine-fire-state.ts';
import { touching, trackStrikes } from './machine-fire-strikes.ts';
import { blast } from './machine-blast.ts';

/** Ticks a flame must touch a fire part before that part lights. */
export const IGNITE_TICKS = 12;
const profileOf = (entry: Entry) => PARTS[entry.model.kind].fire as FireProfile;

// G01: candles, matches, fuses, flint, rockets and charges. Fire spreads
// only by touch, never through the air; every choice runs in entry order.
export function fireUpdater(world: World, entries: Entry[], items: Body[]) {
  const fire = entries.filter(({ model }) => PARTS[model.kind].fire);
  if (!fire.length) return () => {};
  const strikes = trackStrikes(world, fire);
  const heat = new Map<string, number>();
  let tick = 0;
  const light = (entry: Entry, by?: Entry) => {
    if (!flammable(profileOf(entry)) || !ignite(items, entry.model.id, tick)) return;
    if (by) recordPhysicsEvent(items, 'contact', by.model.id, entry.model.id);
    entry.body.setAwake(true);
  };
  const explode = (entry: Entry) => {
    const profile = profileOf(entry);
    if (profile.role !== 'charge' || fireMark(items, entry.model.id) === 'broken') return;
    for (const reached of blast(items, entries, entry, profile.radius, profile.impulse, tick)) {
      if (fire.includes(reached)) light(reached, entry);
    }
  };
  const lightTouching = (source: Entry, delay: number) => {
    for (const target of fire) {
      if (target === source || fireMark(items, target.model.id) || !touching(source.body, target.body)) continue;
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
        const axis = entry.body.getWorldVector({ x: 0, y: -1 });
        entry.body.applyForceToCenter({ x: axis.x * profile.thrust, y: axis.y * profile.thrust }, true);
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

  function spark(flint: Entry, radius: number) {
    const centre = flint.body.getWorldCenter();
    for (const target of fire) {
      const point = target.body.getWorldCenter();
      if (target !== flint && Math.hypot(point.x - centre.x, point.y - centre.y) * PPM <= radius) light(target, flint);
    }
  }
}
