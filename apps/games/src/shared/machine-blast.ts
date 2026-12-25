import { PARTS, type Body, type Kind } from './machine.ts';
import { PPM, type Entry } from './machine-physics-bodies.ts';
import { recordInteraction } from './machine-contacts.ts';
import { recordPhysicsEvent } from './machine-physics-events.ts';
import { breakPart, isBroken } from './machine-fire-state.ts';
import { recordBlast } from './machine-blast-log.ts';
import { BREAK_IMPULSE, type Breakable } from './machine-blast-materials.ts';
import { markState } from './machine-part-state.ts';
import { blastWalls } from './machine-wall-breaks.ts';

// Existing wooden and brick parts break too; metal, stone, rubber and glass stay whole.
const LEGACY: Partial<Record<Kind, Breakable>> = {
  brick: 'brick',
  crate: 'wood',
  timber: 'wood',
  hardwoodCube: 'wood',
};

export const breakableOf = (kind: Kind): Breakable | undefined => PARTS[kind].breakable ?? LEGACY[kind];

/** Removes a part from the run: no collisions, no forces, drawn as gone. */
export function removeFromRun(items: Body[], entry: Entry) {
  breakPart(items, entry.model.id);
  entry.body.setActive(false);
}

/**
 * A radial impulse that falls off linearly to zero at `radius`. Breakable
 * parts that take at least their material's impulse break; every other
 * body is pushed. Returns the parts the flash reached, nearest first.
 */
export function blast(
  items: Body[],
  entries: readonly Entry[],
  source: Entry,
  radius: number,
  impulse: number,
  tick: number,
): Entry[] {
  removeFromRun(items, source);
  markState(items, source.model.id, 'exploded');
  const centre = source.body.getWorldCenter();
  recordBlast(items, { id: source.model.id, x: centre.x * PPM, y: centre.y * PPM, radius, impulse, tick });
  blastWalls(items, [centre.x * PPM, centre.y * PPM, 0], radius, impulse);
  const reached: { entry: Entry; distance: number }[] = [];
  for (const entry of entries) {
    if (entry === source || isBroken(items, entry.model.id)) continue;
    const point = entry.body.getWorldCenter();
    const dx = (point.x - centre.x) * PPM;
    const dy = (point.y - centre.y) * PPM;
    const distance = Math.hypot(dx, dy);
    if (distance >= radius) continue;
    reached.push({ entry, distance });
    const strength = impulse * (1 - distance / radius);
    const breakable = breakableOf(entry.model.kind);
    recordPhysicsEvent(items, 'contact', source.model.id, entry.model.id);
    recordInteraction(items, entry.model, source.model);
    if (breakable && strength >= BREAK_IMPULSE[breakable]) {
      removeFromRun(items, entry);
      continue;
    }
    if (!entry.body.isDynamic()) continue;
    // Straight up when the centres meet, so the push never divides by zero.
    const nx = distance > 0 ? dx / distance : 0;
    const ny = distance > 0 ? dy / distance : -1;
    entry.body.applyLinearImpulse({ x: nx * strength, y: ny * strength }, point, true);
  }
  return reached.toSorted((a, b) => a.distance - b.distance).map(({ entry }) => entry);
}
