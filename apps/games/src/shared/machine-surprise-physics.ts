import { PARTS, type Body } from './machine.ts';
import { PPM } from './machine-physics-scale.ts';
import type { SurpriseProfile } from './machine-surprise-profile.ts';
import { markState } from './machine-part-state.ts';
import type { Realm, Thing } from './machine-realm.ts';
import { scissorsUpdater } from './machine-surprise-cut.ts';
import { popUpdater } from './machine-surprise-pop.ts';
import { kettles, windups } from './machine-surprise-toys.ts';

type Update = () => void;
type Box = Extract<SurpriseProfile, { mode: 'box' }>;

// Throws each loose part in the box's zone: sideways in front of it, or up from above it.
function open<E extends Thing>(realm: Realm<E>, entry: E, entries: readonly E[], items: Body[], profile: Box) {
  const at = realm.at(entry);
  const dir = entry.model.flip ? -1 : 1;
  const ahead = realm.ahead(entry);
  const half = PARTS[entry.model.kind].w / 2 / PPM;
  const reach = profile.reach / PPM;
  markState(items, entry.model.id, 'on');
  for (const other of entries) {
    if (other === entry || !realm.loose(other) || realm.axled(other)) continue;
    const p = realm.at(other);
    const [dx, dy, dz] = [p.x - at.x, p.y - at.y, p.z - at.z];
    const along = (dx * ahead.x + dz * ahead.z) * dir;
    const across = Math.abs(dz * ahead.x - dx * ahead.z);
    const side =
      profile.aim === 'side' && along > 0 && along <= half + reach && Math.max(Math.abs(dy), across) <= half + 0.5;
    const up =
      profile.aim === 'up' && Math.max(Math.abs(along), across) <= half + 0.25 && dy < 0 && -dy <= half + reach;
    if (!side && !up) continue;
    markState(items, other.model.id, 'hit');
    if (PARTS[other.model.kind].prop?.mode === 'fragile') realm.shatter(other);
    const kick = dir * profile.kick * (side ? 1 : 0.25);
    realm.setVelocity(other, { x: ahead.x * kick, y: -profile.kick * (side ? 0.3 : 1), z: ahead.z * kick });
  }
}

function boxes<E extends Thing>(realm: Realm<E>, entries: readonly E[], items: Body[]): Update {
  const watched = entries.flatMap((entry) => {
    const profile: SurpriseProfile | undefined = PARTS[entry.model.kind].surprise;
    return profile?.mode === 'box' ? [{ entry, profile, turned: realm.turned(entry), done: false }] : [];
  });
  return () => {
    for (const box of watched) {
      const { entry, profile, turned } = box;
      if (box.done || Math.abs(turned()) < profile.turns * 2 * Math.PI) continue;
      box.done = true;
      open(realm, entry, entries, items, profile);
    }
  };
}

/** G11 toys and surprise mechanisms, once a tick before the world step. */
export function surpriseUpdater<E extends Thing>(realm: Realm<E>, entries: readonly E[], items: Body[]): Update {
  const updates = [
    scissorsUpdater(realm, entries, items),
    popUpdater(realm, entries, items),
    boxes(realm, entries, items),
    windups(realm, entries, items),
    kettles(realm, entries, items),
  ];
  return () => {
    for (const update of updates) update();
  };
}
