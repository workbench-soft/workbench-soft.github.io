import { PARTS, type Body } from './machine.ts';
import { PPM } from './machine-physics-scale.ts';
import type { SurpriseProfile } from './machine-surprise-profile.ts';
import { markState } from './machine-part-state.ts';
import type { Realm, Thing } from './machine-realm.ts';
import { setRemoteSignal } from './machine-signal-graph.ts';
import { isBurning } from './machine-fire-state.ts';

type Update = () => void;
type Of<M> = Extract<SurpriseProfile, { mode: M }>;
const of = <E extends Thing>(entries: readonly E[], mode: SurpriseProfile['mode']) =>
  entries.filter((entry) => PARTS[entry.model.kind].surprise?.mode === mode);

// G11 wind-up toys and kettles.
export function windups<E extends Thing>(realm: Realm<E>, entries: readonly E[], items: Body[]): Update {
  const toys = of(entries, 'windup');
  let tick = 0;
  return () => {
    tick++;
    for (const toy of toys) {
      const { model } = toy;
      const profile = PARTS[model.kind].surprise as Of<'windup'>;
      if (tick > profile.ticks) continue;
      markState(items, model.id, 'on');
      const ahead = realm.ahead(toy);
      const speed = (model.flip ? -1 : 1) * profile.speed;
      realm.setVelocity(toy, { x: ahead.x * speed, y: realm.velocity(toy).y, z: ahead.z * speed });
    }
  };
}

// A kettle heats while a flame burns within reach below it, then whistles HIGH.
export function kettles<E extends Thing>(realm: Realm<E>, entries: readonly E[], items: Body[]): Update {
  const watched = of(entries, 'kettle').map((entry) => ({ entry, heat: 0 }));
  return () => {
    for (const kettle of watched) {
      const { model } = kettle.entry;
      const profile = PARTS[model.kind].surprise as Of<'kettle'>;
      const at = realm.at(kettle.entry);
      const reach = profile.reach / PPM;
      const flame = entries.some((other) => {
        if (!isBurning(items, other.model.id)) return false;
        const p = realm.at(other);
        return Math.hypot(p.x - at.x, p.z - at.z) <= reach / 2 && p.y > at.y && p.y - at.y <= reach;
      });
      if (flame) kettle.heat++;
      const whistle = kettle.heat >= profile.ticks;
      if (whistle) markState(items, model.id, 'on');
      setRemoteSignal(items, model.id, whistle);
    }
  };
}
