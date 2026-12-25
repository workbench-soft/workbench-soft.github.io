import { PARTS, type Body } from './machine.ts';
import { clearState, markState } from './machine-part-state.ts';
import { burnOut, isBurning } from './machine-fire-state.ts';
import { worldConditionsOf } from './machine-world-conditions.ts';
import { hasSignal } from './machine-signal-graph.ts';
import { BLOW_OUT_TICKS, type AirProfile } from './machine-air-profile.ts';
import { jetAir, type Air } from './machine-air-flows.ts';
import { blowingFans, flameBelow } from './machine-air-sources.ts';
import type { Realm, Thing } from './machine-realm.ts';

/** Drag on a hot-air balloon, per second of speed. */
const HOT_DRAG = 2;
const never = () => false;
const blowable = ({ model }: Thing) => {
  const role = PARTS[model.kind].fire?.role;
  return role === 'candle' || role === 'match';
};

// G09: bellows puff when pressed, flames lift balloons, a whistling kettle steams, and any
// flow that stays on a candle or match blows it out. Runs in entry order.
export function airUpdater<E extends Thing>(realm: Realm<E>, entries: readonly E[], items: Body[]) {
  const air = entries.flatMap((entry) => {
    const profile: AirProfile | undefined = PARTS[entry.model.kind].air;
    if (!profile) return [];
    const pressed = profile.mode === 'bellows' ? realm.presses(entry, profile.push) : never;
    return [{ entry, profile, pressed, heat: 0, puff: 0 }];
  });
  const fire = entries.filter(({ model }) => PARTS[model.kind].fire);
  const candles = fire.filter(blowable);
  if (!air.length && !candles.length) return () => {};
  const density = worldConditionsOf(items).airDensity;
  const gravity = realm.gravity();
  const targets = entries.filter(realm.loose);
  const fans = blowingFans(realm, entries, items);
  const blown = new Map<string, number>();
  const jet = (from: E, flow: Air) => {
    for (const target of targets) {
      if (target === from || realm.jointed(target)) continue;
      const push = realm.blow(flow, from, target, realm.mass(target));
      if (push) realm.force(target, { x: push.x * density, y: push.y * density, z: push.z * density });
    }
  };
  // Lift against gravity, and drag in proportion to speed, both scaled by air density.
  const rise = (entry: E, warmth: number, lift: number) => {
    const mass = realm.mass(entry);
    const v = realm.velocity(entry);
    const up = lift * warmth * mass * gravity;
    const drag = HOT_DRAG * mass;
    realm.force(entry, { x: -drag * v.x * density, y: (-up - drag * v.y) * density, z: -drag * v.z * density });
  };
  return () => {
    const blows = fans();
    for (const part of air) {
      const { entry, profile, pressed } = part;
      const id = entry.model.id;
      if (profile.mode === 'hot') {
        const warm = flameBelow(realm, fire, items, entry, profile.reach);
        const cool = profile.warmTicks / profile.coolTicks;
        part.heat = warm ? Math.min(profile.warmTicks, part.heat + 1) : Math.max(0, part.heat - cool);
        rise(entry, part.heat / profile.warmTicks, profile.lift);
        continue;
      }
      if (profile.mode === 'bellows' && pressed()) part.puff = profile.puffTicks;
      // Bellows blow while a puff lasts; the G11 kettle steams while it whistles HIGH.
      const blowing = profile.mode === 'bellows' ? part.puff > 0 : hasSignal(items, id);
      if (profile.mode === 'bellows') {
        part.puff = Math.max(0, part.puff - 1);
        if (blowing) markState(items, id, 'on');
        else clearState(items, id, 'on');
      }
      if (!blowing) continue;
      jet(entry, jetAir(profile));
      blows.push({ from: entry, air: jetAir(profile) });
    }
    for (const candle of candles) {
      const id = candle.model.id;
      if (!isBurning(items, id)) continue;
      const reached = blows.some(({ from, air: flow }) => realm.blow(flow, from, candle, 1));
      const ticks = reached ? (blown.get(id) ?? 0) + 1 : 0;
      blown.set(id, ticks);
      if (ticks < BLOW_OUT_TICKS) continue;
      burnOut(items, id);
      markState(items, id, 'out');
    }
  };
}
