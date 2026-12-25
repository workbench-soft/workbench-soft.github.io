import type { RigidBody, World } from '@dimforge/rapier3d-deterministic-compat';
import { shapedSpec } from '../machine-part-shape.ts';
import type { Body, Link } from '../machine.ts';
import type { RapierApi } from './rapier-load.ts';
import { bodyDesc, type SpatialEntry } from './spatial-body.ts';
import { connectSpatialHoists } from './spatial-hoist-links.ts';
import { connectSpatialMechanism } from './spatial-joints.ts';
import { connectSpatialLinks } from './spatial-links.ts';
import { balanceToy } from './spatial-toys.ts';
import { connectSpatialNails } from './spatial-nails.ts';
import { spatialColliders } from './spatial-shape.ts';
import { loadShots } from './spatial-shots.ts';

const byId = (a: Body, b: Body) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);

/** Bodies, joints and colliders are created in ID order, so the array order can't change the result. */
export function createSpatialEntries(
  R: RapierApi,
  world: World,
  items: Body[],
  links: Link[],
  colliders: Map<number, Body>,
): SpatialEntry[] {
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
  for (const entry of entries) balanceToy(R, world, entry);
  connectSpatialHoists(R, world, entries, items, links);
  connectSpatialNails(R, world, entries);
  entries.push(...loadShots(R, world, entries, colliders));
  return entries;
}
