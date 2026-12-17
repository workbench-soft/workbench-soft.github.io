import type { World } from 'planck';
import { PARTS, type Body, type Link } from './machine.ts';
import { PPM, type Entry } from './machine-physics-bodies.ts';
import { hasSignal } from './machine-signal-graph.ts';
import { fireMark } from './machine-fire-state.ts';
import { touching } from './machine-fire-strikes.ts';
import { markState } from './machine-part-state.ts';
import { fireShot } from './machine-launcher-shots.ts';
import { isShotId, shotId, shotParent } from './machine-shot-id.ts';

// A flame at the touch-hole: a burning part, or a fuse that burned through.
function flameAt(items: Body[], entry: Entry, other: Entry) {
  const mark = fireMark(items, other.model.id);
  const fuse = PARTS[other.model.kind].fire?.role === 'fuse';
  return (fuse ? mark === 'spent' : mark === 'burning') && touching(entry.body, other.body);
}

function taut(entry: Entry, byId: Map<string, Entry>, links: Link[]) {
  return links.some((link) => {
    if (link.type !== 'rope' || (link.from !== entry.model.id && link.to !== entry.model.id)) return false;
    const other = byId.get(link.from === entry.model.id ? link.to : link.from);
    if (!other) return false;
    const a = entry.body.getPosition();
    const b = other.body.getPosition();
    return Math.hypot(a.x - b.x, a.y - b.y) * PPM >= link.length - 0.5;
  });
}

/**
 * G02: cannons and toy guns. Each launcher fires once a run; the shot's
 * presence in the live array is the only state, so a rebuilt world from
 * the same array never fires twice. Shots mark what they touch as `hit`.
 */
export function launcherUpdater(world: World, entries: Entry[], items: Body[], links: Link[]) {
  const launchers = entries.filter(({ model }) => PARTS[model.kind].launcher);
  if (!launchers.length) return () => {};
  const byId = new Map(entries.map((entry) => [entry.model.id, entry]));
  return () => {
    for (const entry of launchers) {
      const id = entry.model.id;
      if (byId.has(shotId(id)) || items.some((item) => item.id === shotId(id))) continue;
      const trigger = PARTS[entry.model.kind].launcher!.trigger;
      const fire =
        trigger === 'rope'
          ? taut(entry, byId, links)
          : hasSignal(items, id) || entries.some((other) => other !== entry && flameAt(items, entry, other));
      if (!fire) continue;
      fireShot(world, entry, items, entries);
      const shot = entries.at(-1)!;
      byId.set(shot.model.id, shot);
      markState(items, id, 'on');
    }
    for (const shot of entries) {
      if (!isShotId(shot.model.id)) continue;
      const parent = shotParent(shot.model.id);
      for (const other of entries)
        if (other !== shot && other.model.id !== parent && touching(shot.body, other.body))
          markState(items, other.model.id, 'hit');
    }
  };
}
