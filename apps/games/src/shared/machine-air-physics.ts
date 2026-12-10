import type { World } from 'planck';
import { PARTS, type Body } from './machine.ts';
import type { Entry } from './machine-physics-bodies.ts';
import { fieldTargets } from './machine-field-targets.ts';
import { clearState, markState } from './machine-part-state.ts';
import { burnOut, isBurning } from './machine-fire-state.ts';
import { worldConditionsOf } from './machine-world-conditions.ts';
import { onPress } from './machine-press.ts';
import { hasSignal } from './machine-signal-graph.ts';
import { BLOW_OUT_TICKS, type AirProfile } from './machine-air-profile.ts';
import { airOn, blowFrom, fanBlows, flameBelow, jetAir, type Blow } from './machine-air-flows.ts';

/** Drag on a hot-air balloon, per second of speed. */
const HOT_DRAG = 2;
type Air = { entry: Entry; profile: AirProfile; heat: number; puff: number };
const blowable = (entry: Entry) => {
  const role = PARTS[entry.model.kind].fire?.role;
  return role === 'candle' || role === 'match';
};

// G09: bellows puff when pressed, flames lift balloons, a whistling kettle steams, and any
// flow that stays on a candle or match blows it out. Runs in entry order.
export function airUpdater(world: World, entries: Entry[], items: Body[]) {
  const air: Air[] = entries.flatMap((entry) => {
    const profile = PARTS[entry.model.kind].air;
    return profile ? [{ entry, profile, heat: 0, puff: 0 }] : [];
  });
  const fire = entries.filter(({ model }) => PARTS[model.kind].fire);
  const candles = fire.filter(blowable);
  if (!air.length && !candles.length) return () => {};
  const density = worldConditionsOf(items).airDensity;
  const gravity = world.getGravity().y;
  const targets = fieldTargets(world, entries);
  const fans = fanBlows(entries, items);
  const blown = new Map<string, number>();
  for (const part of air) {
    const { profile } = part;
    if (profile.mode === 'bellows') onPress(world, part.entry, profile.push, () => (part.puff = profile.puffTicks));
  }
  const jet = (blow: Blow) => {
    for (const target of targets(blow.origin, blow.air.range)) {
      if (target.body.getJointList()) continue;
      const force = airOn(blow, target);
      if (force) target.body.applyForceToCenter({ x: force.x * density, y: force.y * density }, true);
    }
  };
  return () => {
    const blows = fans();
    for (const part of air) {
      const { entry, profile } = part;
      const id = entry.model.id;
      if (profile.mode === 'hot') {
        // Lift against gravity, and drag in proportion to speed, both scaled by air density.
        const warm = flameBelow(fire, items, entry, profile.reach);
        const cool = profile.warmTicks / profile.coolTicks;
        part.heat = warm ? Math.min(profile.warmTicks, part.heat + 1) : Math.max(0, part.heat - cool);
        const mass = entry.body.getMass();
        const v = entry.body.getLinearVelocity();
        const lift = profile.lift * (part.heat / profile.warmTicks) * mass * gravity;
        const drag = HOT_DRAG * mass;
        entry.body.applyForceToCenter({ x: -drag * v.x * density, y: (-lift - drag * v.y) * density }, true);
        continue;
      }
      // Bellows blow while a puff lasts; the G11 kettle steams while it whistles HIGH.
      const blowing = profile.mode === 'bellows' ? part.puff > 0 : hasSignal(items, id);
      if (profile.mode === 'bellows') {
        part.puff = Math.max(0, part.puff - 1);
        if (blowing) markState(items, id, 'on');
        else clearState(items, id, 'on');
      }
      if (!blowing) continue;
      const blow = blowFrom(entry, jetAir(profile));
      jet(blow);
      blows.push(blow);
    }
    for (const candle of candles) {
      const id = candle.model.id;
      if (!isBurning(items, id)) continue;
      const reached = blows.some((blow) => airOn(blow, candle, 1));
      const ticks = reached ? (blown.get(id) ?? 0) + 1 : 0;
      blown.set(id, ticks);
      if (ticks < BLOW_OUT_TICKS) continue;
      burnOut(items, id);
      markState(items, id, 'out');
    }
  };
}
