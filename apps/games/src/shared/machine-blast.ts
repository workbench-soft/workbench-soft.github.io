import { PARTS, type Body, type Kind } from './machine.ts';
import { PPM } from './machine-physics-scale.ts';
import type { Realm, Thing } from './machine-realm.ts';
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

/**
 * A radial impulse that falls off linearly to zero at `radius`. Breakable
 * parts that take at least their material's impulse break; every other
 * body is pushed. Returns the parts the flash reached, nearest first.
 */
export function blast<E extends Thing>(
  realm: Realm<E>,
  items: Body[],
  entries: readonly E[],
  source: E,
  radius: number,
  impulse: number,
  tick: number,
): E[] {
  // Removes a part from the run: no collisions, no forces, drawn as gone.
  const remove = (entry: E) => {
    breakPart(items, entry.model.id);
    realm.remove(entry);
  };
  remove(source);
  markState(items, source.model.id, 'exploded');
  const centre = realm.centre(source);
  recordBlast(items, { id: source.model.id, x: centre.x * PPM, y: centre.y * PPM, radius, impulse, tick });
  blastWalls(items, [centre.x * PPM, centre.y * PPM, centre.z * PPM], radius, impulse);
  const reached: { entry: E; distance: number }[] = [];
  for (const entry of entries) {
    if (entry === source || isBroken(items, entry.model.id)) continue;
    const point = realm.centre(entry);
    const dx = (point.x - centre.x) * PPM;
    const dy = (point.y - centre.y) * PPM;
    const dz = (point.z - centre.z) * PPM;
    const distance = Math.hypot(dx, dy, dz);
    if (distance >= radius) continue;
    reached.push({ entry, distance });
    const strength = impulse * (1 - distance / radius);
    const breakable = breakableOf(entry.model.kind);
    recordPhysicsEvent(items, 'contact', source.model.id, entry.model.id);
    recordInteraction(items, entry.model, source.model);
    if (breakable && strength >= BREAK_IMPULSE[breakable]) {
      remove(entry);
      continue;
    }
    if (!realm.loose(entry)) continue;
    // Straight up when the centres meet, so the push never divides by zero.
    const [nx, ny, nz] = distance > 0 ? [dx / distance, dy / distance, dz / distance] : [0, -1, 0];
    realm.impulse(entry, { x: nx * strength, y: ny * strength, z: nz * strength });
  }
  return reached.toSorted((a, b) => a.distance - b.distance).map(({ entry }) => entry);
}
