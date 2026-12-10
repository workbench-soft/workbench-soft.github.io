import type { EventQueue, RigidBody, RigidBodyDesc, World } from '@dimforge/rapier3d-deterministic-compat';
import { bodyType } from '../machine-body-contract.ts';
import { PPM } from '../machine-physics-bodies.ts';
import { quatFromAngle } from '../machine-space.ts';
import { PARTS, STEP, type Body } from '../machine.ts';
import { rapier, type RapierApi } from './rapier-load.ts';
import { spatialColliders } from './spatial-shape.ts';
import { recordSpatialContacts } from './spatial-contacts.ts';
import { startContactHistory } from '../machine-contacts.ts';

/** Same pull as the planar world: 560 px/s² down the screen's y axis. */
export const SPATIAL_GRAVITY = 560 / PPM;
export type SpatialEntry = { model: Body; body: RigidBody };
/** `colliders` maps a collider handle to its part; handles survive a snapshot restore. */
export type SpatialSimulation = {
  world: World;
  entries: SpatialEntry[];
  events: EventQueue;
  colliders: Map<number, Body>;
};

const simulations = new WeakMap<Body[], SpatialSimulation>();
const byId = (a: Body, b: Body) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);

function bodyDesc(R: RapierApi, model: Body): RigidBodyDesc {
  const spec = PARTS[model.kind];
  const type = bodyType(spec);
  const desc =
    type === 'static'
      ? R.RigidBodyDesc.fixed()
      : type === 'kinematic'
        ? R.RigidBodyDesc.kinematicVelocityBased()
        : R.RigidBodyDesc.dynamic();
  const [x, y, z, w] = model.q ?? quatFromAngle(model.a);
  return desc
    .setTranslation(model.x / PPM, model.y / PPM, (model.z ?? 0) / PPM)
    .setRotation({ x, y, z, w })
    .setLinvel(model.vx / PPM, model.vy / PPM, 0)
    .setAngvel({ x: 0, y: 0, z: type === 'kinematic' ? (spec.motor ?? 0) : model.spin })
    .setLinearDamping(0.06)
    .setAngularDamping(0.12)
    .setCcdEnabled(!spec.fixed);
}

/** Bodies and colliders are created in part ID order, so the array order can't change the result. */
export function createSpatialWorld(items: Body[]): SpatialSimulation {
  const R = rapier();
  const world = new R.World({ x: 0, y: SPATIAL_GRAVITY, z: 0 });
  world.timestep = STEP;
  const colliders = new Map<number, Body>();
  const entries = items.toSorted(byId).map((model) => {
    const body = world.createRigidBody(bodyDesc(R, model));
    for (const desc of spatialColliders(R, model.kind)) colliders.set(world.createCollider(desc, body).handle, model);
    return { model, body };
  });
  startContactHistory(items);
  return { world, entries, events: new R.EventQueue(true), colliders };
}

// Writes the solver pose back into the shared model that goals, frames and renderers read.
export function writeBack({ model, body }: SpatialEntry) {
  const t = body.translation();
  const r = body.rotation();
  const v = body.linvel();
  model.x = t.x * PPM;
  model.y = t.y * PPM;
  model.z = t.z * PPM;
  model.q = [r.x, r.y, r.z, r.w];
  model.a = 2 * Math.atan2(r.z, r.w);
  model.vx = v.x * PPM;
  model.vy = v.y * PPM;
  model.spin = body.angvel().z;
}

export function spatialSimulation(items: Body[]): SpatialSimulation {
  let simulation = simulations.get(items);
  if (!simulation) {
    simulation = createSpatialWorld(items);
    simulations.set(items, simulation);
  }
  return simulation;
}

/** One fixed 1/60 s tick of the spatial world, the twin of the planar `step`. */
export function stepSpatial(items: Body[]) {
  const simulation = spatialSimulation(items);
  simulation.world.step(simulation.events);
  for (const entry of simulation.entries) writeBack(entry);
  recordSpatialContacts(items, simulation);
}

/** Replaces the world after a snapshot restore; the model array keeps its identity. */
export function adoptSpatialWorld(items: Body[], simulation: SpatialSimulation) {
  simulations.get(items)?.world.free();
  simulations.set(items, simulation);
}
