import { Vec2, type World } from 'planck';
import { PARTS, type Body } from './machine.ts';
import { PPM, type Entry } from './machine-physics-bodies.ts';
import type { SurpriseProfile } from './machine-surprise-profile.ts';
import { markState } from './machine-part-state.ts';
import { shatter } from './machine-prop-impact.ts';
import { scissorsUpdater } from './machine-surprise-cut.ts';
import { popUpdater } from './machine-surprise-pop.ts';
import { kettles, windups } from './machine-surprise-toys.ts';

type Update = () => void;
type Of<M> = Extract<SurpriseProfile, { mode: M }>;
const profileOf = (entry: Entry) => PARTS[entry.model.kind].surprise;
const of = <M extends SurpriseProfile['mode']>(entries: Entry[], mode: M) =>
  entries.filter((entry) => profileOf(entry)?.mode === mode);

// Throws each loose part in the box's zone: sideways in front of it, or up from above it.
function open(entry: Entry, entries: Entry[], items: Body[], profile: Of<'box'>) {
  const at = entry.body.getPosition();
  const dir = entry.model.flip ? -1 : 1;
  const half = PARTS[entry.model.kind].w / 2 / PPM;
  const reach = profile.reach / PPM;
  markState(items, entry.model.id, 'on');
  for (const other of entries) {
    if (other === entry || !other.body.isDynamic() || other.axle) continue;
    const p = other.body.getPosition();
    const dx = (p.x - at.x) * dir;
    const dy = p.y - at.y;
    const side = profile.aim === 'side' && dx > 0 && dx <= half + reach && Math.abs(dy) <= half + 0.5;
    const up = profile.aim === 'up' && Math.abs(dx) <= half + 0.25 && dy < 0 && -dy <= half + reach;
    if (!side && !up) continue;
    markState(items, other.model.id, 'hit');
    if (PARTS[other.model.kind].prop?.mode === 'fragile') shatter(other, items);
    const kick = profile.kick;
    other.body.setLinearVelocity(side ? Vec2(dir * kick, -kick * 0.3) : Vec2(dir * kick * 0.25, -kick));
    other.body.setAwake(true);
  }
}

function boxes(entries: Entry[], items: Body[]): Update {
  const watched = of(entries, 'box').map((entry) => ({ entry, start: entry.body.getAngle(), done: false }));
  return () => {
    for (const box of watched) {
      const profile = profileOf(box.entry) as Of<'box'>;
      if (box.done || Math.abs(box.entry.body.getAngle() - box.start) < profile.turns * 2 * Math.PI) continue;
      box.done = true;
      open(box.entry, entries, items, profile);
    }
  };
}

/** G11 toys and surprise mechanisms, once a tick before the world step. */
export function surpriseUpdater(world: World, entries: Entry[], items: Body[]): Update {
  const updates = [
    scissorsUpdater(world, entries, items),
    popUpdater(world, entries, items),
    boxes(entries, items),
    windups(entries, items),
    kettles(entries, items),
  ];
  return () => {
    for (const update of updates) update();
  };
}
