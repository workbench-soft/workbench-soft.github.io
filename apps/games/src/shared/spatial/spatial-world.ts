import type { RigidBody, World } from '@dimforge/rapier3d-deterministic-compat';
import { startContactHistory } from '../machine-contacts.ts';
import { shapedSpec } from '../machine-part-shape.ts';
import { PPM } from '../machine-physics-bodies.ts';
import { GRAVITY_PX, worldConditionsOf } from '../machine-world-conditions.ts';
import { STEP, type Body, type Link } from '../machine.ts';
import { rapier } from './rapier-load.ts';
import { bodyDesc, writeBack, type SpatialEntry } from './spatial-body.ts';
import { spatialConveyorUpdater } from './spatial-conveyors.ts';
import { spatialSolver } from './spatial-one-way.ts';
import { recordSpatialContacts } from './spatial-contacts.ts';
import { spatialUpdater } from './spatial-updater.ts';
import { connectSpatialMechanism } from './spatial-joints.ts';
import { connectSpatialLinks } from './spatial-links.ts';
import { connectSpatialNails } from './spatial-nails.ts';
import { spatialColliders } from './spatial-shape.ts';
import { createSpatialTerrain, watchSpatialWalls, type SpatialDoor, type SpatialWalls } from './spatial-terrain.ts';
import { spatialTerrainObserver } from './spatial-terrain-observer.ts';

export { writeBack, type SpatialEntry } from './spatial-body.ts';
export { spatialUpdater } from './spatial-updater.ts';
/** Same pull as the planar world at normal gravity: 560 px/s² down the screen's y axis. */
export const SPATIAL_GRAVITY = GRAVITY_PX / PPM;
/** `colliders` maps a collider handle to its part; handles survive a snapshot restore. */
export type SpatialSimulation = ReturnType<typeof spatialSolver> & {
  world: World;
  entries: SpatialEntry[];
  colliders: Map<number, Body>;
  links: Link[];
  /** Work before each solver step: signals, fan and magnet forces, then G10 light. */
  update: () => void;
  driveConveyors: () => void;
  doors: SpatialDoor[];
  walls: SpatialWalls;
  /** Work after each step: sensors, A11 doors, gate and hazard events. */
  observe: () => void;
};

const simulations = new WeakMap<Body[], SpatialSimulation>();
const byId = (a: Body, b: Body) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);

/** Bodies, joints and colliders are created in ID order, so the array order can't change the result. */
export function createSpatialWorld(items: Body[], links: Link[] = []): SpatialSimulation {
  const R = rapier();
  const gravity = SPATIAL_GRAVITY * worldConditionsOf(items).gravity;
  const world = new R.World({ x: 0, y: gravity, z: 0 });
  world.timestep = STEP;
  const colliders = new Map<number, Body>();
  const bodies = new Map<string, RigidBody>();
  const entries = items.toSorted(byId).map((model): SpatialEntry => {
    const spec = shapedSpec(model);
    const body = world.createRigidBody(bodyDesc(R, model, spec));
    for (const desc of spatialColliders(R, model.kind, spec))
      colliders.set(world.createCollider(desc, body).handle, model);
    const joints = connectSpatialMechanism(R, world, body, model, spec);
    bodies.set(model.id, body);
    return { model, body, ...joints };
  });
  connectSpatialLinks(R, world, bodies, items, links);
  connectSpatialNails(R, world, entries);
  const { doors, walls } = createSpatialTerrain(R, world, items);
  watchSpatialWalls(R, world, items, walls);
  startContactHistory(items);
  const update = spatialUpdater(world, entries, items, colliders, links);
  const observe = spatialTerrainObserver(world, entries, items, doors, colliders);
  const driveConveyors = spatialConveyorUpdater(world, entries, items);
  const solver = spatialSolver(world, entries, items, links);
  return { world, entries, ...solver, colliders, links, update, driveConveyors, doors, walls, observe };
}

export function spatialSimulation(items: Body[], links: Link[] = []): SpatialSimulation {
  let simulation = simulations.get(items);
  if (!simulation) {
    simulation = createSpatialWorld(items, links);
    simulations.set(items, simulation);
  }
  return simulation;
}

/** One fixed 1/60 s tick of the spatial world, the twin of the planar `step`. */
export function stepSpatial(items: Body[], links: Link[] = []) {
  const simulation = spatialSimulation(items, links);
  simulation.update();
  simulation.solve();
  simulation.driveConveyors();
  for (const entry of simulation.entries) writeBack(entry);
  recordSpatialContacts(items, simulation);
  simulation.observe();
}

/** Replaces the world after a snapshot restore; the model array keeps its identity. */
export function adoptSpatialWorld(items: Body[], simulation: SpatialSimulation) {
  simulations.get(items)?.world.free();
  simulations.set(items, simulation);
}

export function spatialSleeping(items: Body[]): boolean {
  return simulations.get(items)?.entries.every(({ body }) => !body.isDynamic() || body.isSleeping()) ?? false;
}
