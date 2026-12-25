import { PARTS, type Body, type Link } from './machine.ts';
import { PPM } from './machine-physics-scale.ts';
import { distance, type Realm, type Thing } from './machine-realm.ts';
import { hasSignal } from './machine-signal-graph.ts';
import { fireMark } from './machine-fire-state.ts';
import { markState } from './machine-part-state.ts';
import { isShotId, shotId, shotParent } from './machine-shot-id.ts';

// A flame at the touch-hole: a burning part, or a fuse that burned through.
function flameAt<E extends Thing>(realm: Realm<E>, items: Body[], entry: E, other: E) {
  const mark = fireMark(items, other.model.id);
  const fuse = PARTS[other.model.kind].fire?.role === 'fuse';
  return (fuse ? mark === 'spent' : mark === 'burning') && realm.touching(entry, other);
}

function taut<E extends Thing>(realm: Realm<E>, entry: E, byId: Map<string, E>, links: Link[]) {
  return links.some((link) => {
    if (link.type !== 'rope' || (link.from !== entry.model.id && link.to !== entry.model.id)) return false;
    const other = byId.get(link.from === entry.model.id ? link.to : link.from);
    return !!other && distance(realm.at(entry), realm.at(other)) * PPM >= link.length - 0.5;
  });
}

/**
 * G02: cannons and toy guns. Each launcher fires once a run; the shot's
 * presence in the live array is the only state, so a rebuilt world from
 * the same array never fires twice. `fireShot` puts the shot into the array
 * and the world. Shots mark what they touch as `hit`.
 */
export function launcherUpdater<E extends Thing>(
  realm: Realm<E>,
  entries: readonly E[],
  items: Body[],
  links: Link[],
  fireShot: (launcher: E) => void,
) {
  const launchers = entries.filter(({ model }) => PARTS[model.kind].launcher);
  if (!launchers.length) return () => {};
  const byId = new Map(entries.map((entry) => [entry.model.id, entry]));
  return () => {
    for (const entry of launchers) {
      const id = entry.model.id;
      if (items.some((item) => item.id === shotId(id))) continue;
      const trigger = PARTS[entry.model.kind].launcher!.trigger;
      const fire =
        trigger === 'rope'
          ? taut(realm, entry, byId, links)
          : hasSignal(items, id) || entries.some((other) => other !== entry && flameAt(realm, items, entry, other));
      if (!fire) continue;
      fireShot(entry);
      markState(items, id, 'on');
    }
    for (const shot of entries) {
      if (!isShotId(shot.model.id)) continue;
      const parent = shotParent(shot.model.id);
      for (const other of entries)
        if (other !== shot && other.model.id !== parent && realm.touching(shot, other))
          markState(items, other.model.id, 'hit');
    }
  };
}
