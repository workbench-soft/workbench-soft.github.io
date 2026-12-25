import type { UnitImpulseJoint } from '@dimforge/rapier3d-deterministic-compat';
import { STEP, type Body, type Link } from '../machine.ts';
import { rapier } from './rapier-load.ts';
import { adoptSpatialWorld, spatialSimulation, writeBack } from './spatial-world.ts';
import { spatialSolver } from './spatial-one-way.ts';
import { spatialConveyorUpdater } from './spatial-conveyors.ts';
import { spatialUpdater } from './spatial-updater.ts';
import { watchSpatialWalls } from './spatial-terrain.ts';
import { spatialTerrainObserver } from './spatial-terrain-observer.ts';
import { sha256Hex } from '../sha256-hex.ts';
import { packSpatialSnapshot, unpackSpatialSnapshot } from './spatial-snapshot-format.ts';
import { restoreSpatialStatefulRun } from './spatial-stateful-state.ts';
import { restoreLightReceiverIndicators } from './spatial-light-receivers.ts';
import { restoreSensorFlags } from './spatial-sensor-state.ts';
import { restoreSignalExtras } from './spatial-signal-snapshot.ts';
import { restoreSpatialTimerClock } from './spatial-timer-state.ts';

/**
 * Full solver state, contacts, warm starts and sensor state included. Mechanisms with their own
 * memory (spatial-mechanisms.ts) recover by replay, as rooms and local runs do.
 */
export function takeSpatialSnapshot(items: Body[]): Uint8Array {
  return packSpatialSnapshot(items, spatialSimulation(items).world.takeSnapshot());
}

/** Restores a snapshot into the run that took it and writes the restored pose back to the models. */
export function restoreSpatialSnapshot(items: Body[], bytes: Uint8Array, links: Link[] = []) {
  const { solver, flags, extras, clock, memory } = unpackSpatialSnapshot(items, bytes);
  const R = rapier();
  const previous = spatialSimulation(items, links);
  const world = R.World.restoreSnapshot(solver);
  world.timestep = STEP;
  const joint = (original?: UnitImpulseJoint) =>
    original ? (world.getImpulseJoint(original.handle) as UnitImpulseJoint) : undefined;
  const entries = previous.entries.map(({ model, body, rotor, pivot, slide }) => ({
    model,
    body: world.getRigidBody(body.handle),
    rotor: joint(rotor),
    pivot: joint(pivot),
    slide: joint(slide),
  }));
  restoreSensorFlags(items, flags);
  restoreLightReceiverIndicators(items);
  restoreSignalExtras(items, extras);
  restoreSpatialTimerClock(items, clock);
  restoreSpatialStatefulRun(items, memory);
  watchSpatialWalls(R, world, items, previous.walls);
  adoptSpatialWorld(items, {
    world,
    entries,
    ...spatialSolver(world, entries, items, previous.transmissionLinks, false),
    colliders: previous.colliders,
    links: previous.links,
    update: spatialUpdater(world, entries, items, previous.colliders, previous.links),
    driveConveyors: spatialConveyorUpdater(world, entries, items),
    doors: previous.doors,
    walls: previous.walls,
    observe: spatialTerrainObserver(world, entries, items, previous.doors, previous.colliders),
  });
  for (const entry of entries) writeBack(entry);
}

/** SHA-256 of a snapshot, stored with spatial replays. */
export async function snapshotHash(bytes: Uint8Array): Promise<string> {
  return sha256Hex(bytes);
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
