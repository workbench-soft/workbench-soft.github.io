import { STEP, type Body } from '../machine.ts';
import { rapier } from './rapier-load.ts';
import { adoptSpatialWorld, spatialSimulation, spatialUpdater, writeBack } from './spatial-world.ts';
import { spatialTerrainObserver } from './spatial-terrain-observer.ts';

/** Full solver state, contacts and warm starts included. */
export function takeSpatialSnapshot(items: Body[]): Uint8Array {
  return spatialSimulation(items).world.takeSnapshot();
}

/** Restores a snapshot into the run that took it and writes the restored pose back to the models. */
export function restoreSpatialSnapshot(items: Body[], bytes: Uint8Array) {
  const R = rapier();
  const previous = spatialSimulation(items);
  const world = R.World.restoreSnapshot(bytes);
  world.timestep = STEP;
  const entries = previous.entries.map(({ model, body }) => ({ model, body: world.getRigidBody(body.handle) }));
  adoptSpatialWorld(items, {
    world,
    entries,
    events: new R.EventQueue(true),
    colliders: previous.colliders,
    update: spatialUpdater(world, entries, items, previous.colliders),
    doors: previous.doors,
    observe: spatialTerrainObserver(world, entries, items, previous.doors, previous.colliders),
  });
  for (const entry of entries) writeBack(entry);
}

/** SHA-256 of a snapshot, stored with spatial replays. */
export async function snapshotHash(bytes: Uint8Array): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', bytes as Uint8Array<ArrayBuffer>);
  return Array.from(new Uint8Array(digest), (n) => n.toString(16).padStart(2, '0')).join('');
}

/** FNV-1a over the float32 bits of every pose, in part ID order: equal hashes mean equal worlds. */
export function positionHash(items: readonly Body[]): string {
  const values = new Float32Array(8);
  const bits = new Uint32Array(values.buffer);
  let hash = 0x811c9dc5;
  for (const p of items.toSorted((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))) {
    values.set([p.x, p.y, p.z ?? 0, ...(p.q ?? [0, 0, 0, 1]), p.spin]);
    for (const word of bits) hash = Math.imul(hash ^ word, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, '0');
}
