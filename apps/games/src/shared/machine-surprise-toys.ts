import { Vec2 } from 'planck';
import { PARTS, type Body } from './machine.ts';
import { PPM, type Entry } from './machine-physics-bodies.ts';
import type { SurpriseProfile } from './machine-surprise-profile.ts';
import { markState } from './machine-part-state.ts';
import { setRemoteSignal } from './machine-signal-graph.ts';
import { isBurning } from './machine-fire-state.ts';

type Update = () => void;
type Of<M> = Extract<SurpriseProfile, { mode: M }>;
const of = (entries: Entry[], mode: SurpriseProfile['mode']) =>
  entries.filter((entry) => PARTS[entry.model.kind].surprise?.mode === mode);

// G11 wind-up toys and kettles.
export function windups(entries: Entry[], items: Body[]): Update {
  const toys = of(entries, 'windup');
  let tick = 0;
  return () => {
    tick++;
    for (const { model, body } of toys) {
      const profile = PARTS[model.kind].surprise as Of<'windup'>;
      if (tick > profile.ticks) continue;
      markState(items, model.id, 'on');
      body.setLinearVelocity(Vec2((model.flip ? -1 : 1) * profile.speed, body.getLinearVelocity().y));
      body.setAwake(true);
    }
  };
}

// A kettle heats while a flame burns within reach below it, then whistles HIGH.
export function kettles(entries: Entry[], items: Body[]): Update {
  const watched = of(entries, 'kettle').map((entry) => ({ entry, heat: 0 }));
  return () => {
    for (const kettle of watched) {
      const { model, body } = kettle.entry;
      const profile = PARTS[model.kind].surprise as Of<'kettle'>;
      const at = body.getPosition();
      const reach = profile.reach / PPM;
      const flame = entries.some(({ model: other, body: b }) => {
        const p = b.getPosition();
        return isBurning(items, other.id) && Math.abs(p.x - at.x) <= reach / 2 && p.y > at.y && p.y - at.y <= reach;
      });
      if (flame) kettle.heat++;
      const whistle = kettle.heat >= profile.ticks;
      if (whistle) markState(items, model.id, 'on');
      setRemoteSignal(items, model.id, whistle);
    }
  };
}
