import type { EventQueue, RigidBody, World } from '@dimforge/rapier3d-deterministic-compat';
import { startContactHistory } from '../machine-contacts.ts';
import { shapedSpec } from '../machine-part-shape.ts';
import { PPM } from '../machine-physics-bodies.ts';
import { GRAVITY_PX, worldConditionsOf } from '../machine-world-conditions.ts';
import { STEP, type Body, type Link } from '../machine.ts';
import { rapier } from './rapier-load.ts';
import { bodyDesc, writeBack, type SpatialEntry } from './spatial-body.ts';
import { recordSpatialContacts } from './spatial-contacts.ts';
import { spatialFieldUpdater } from './spatial-fields.ts';
import { spatialLightUpdater } from './spatial-light.ts';
import { connectSpatialMechanism } from './spatial-joints.ts';
import { connectSpatialLinks } from './spatial-links.ts';
import { spatialColliders } from './spatial-shape.ts';
import { createSpatialTerrain, type SpatialDoor } from './spatial-terrain.ts';
import { spatialTerrainObserver } from './spatial-terrain-observer.ts';

export { writeBack, type SpatialEntry } from './spatial-body.ts';
/** Same pull as the planar world at normal gravity: 560 px/s² down the screen's y axis. */
export const SPATIAL_GRAVITY = GRAVITY_PX / PPM;
/** `colliders` maps a collider handle to its part; handles survive a snapshot restore. */
export type SpatialSimulation = {
  world: World;
  entries: SpatialEntry[];
  events: EventQueue;
  colliders: Map<number, Body>;
  /** Work before each solver step: fan and magnet forces, then G10 light. */
  update: () => void;
  doors: SpatialDoor[];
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
  const entries = items.toSorted(byId).map((model) => {
    const spec = shapedSpec(model);
    const body = world.createRigidBody(bodyDesc(R, model, spec));
    for (const desc of spatialColliders(R, model.kind, spec))
      colliders.set(world.createCollider(desc, body).handle, model);
    connectSpatialMechanism(R, world, body, model, spec);
    bodies.set(model.id, body);
    return { model, body };
  });
  connectSpatialLinks(R, world, bodies, items, links);
  const doors = createSpatialTerrain(R, world, items);
  startContactHistory(items);
  const update = spatialUpdater(world, entries, items, colliders);
  const observe = spatialTerrainObserver(world, entries, items, doors, colliders);
  return { world, entries, events: new R.EventQueue(true), colliders, update, doors, observe };
}

/** The work of each tick before the solver step: fan and magnet forces, then G10 light. */
export function spatialUpdater(world: World, entries: SpatialEntry[], items: Body[], colliders: Map<number, Body>) {
  const fields = spatialFieldUpdater(entries, items);
  const light = spatialLightUpdater(rapier(), world, entries, items, colliders);
  return () => {
    fields();
    light();
  };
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
  simulation.world.step(simulation.events);
  for (const entry of simulation.entries) writeBack(entry);
  recordSpatialContacts(items, simulation);
  simulation.observe();
}

/** Replaces the world after a snapshot restore; the model array keeps its identity. */
export function adoptSpatialWorld(items: Body[], simulation: SpatialSimulation) {
  simulations.get(items)?.world.free();
  simulations.set(items, simulation);
}
