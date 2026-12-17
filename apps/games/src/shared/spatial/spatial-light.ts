import type { RigidBody, World } from '@dimforge/rapier3d-deterministic-compat';
import { flammable } from '../machine-fire-profile.ts';
import { ignite } from '../machine-fire-state.ts';
import { sourceLit } from '../machine-light-physics.ts';
import { isLightSource } from '../machine-light-profile.ts';
import { lightOf } from '../machine-light-sources.ts';
import { PPM } from '../machine-physics-bodies.ts';
import { quatFromAngle } from '../machine-space.ts';
import { PARTS, type Body, type Part } from '../machine.ts';
import type { RapierApi } from './rapier-load.ts';
import type { SpatialEntry } from './spatial-body.ts';
import { spatialLightReceivers } from './spatial-light-receivers.ts';
import { traceSpatialLight, type Cast, type SpatialPose } from './spatial-light-trace.ts';

export function spatialPose(part: Part): SpatialPose {
  const [x, y, z, w] = part.q ?? quatFromAngle(part.a);
  return { part, at: { x: part.x, y: part.y, z: part.z ?? 0 }, q: { x, y, z, w } };
}

/** Casts against the colliders of a Rapier world, in pixels; sensors let light through. */
export function rapierCast(
  R: RapierApi,
  world: World,
  colliders: Map<number, Body>,
  bodies: Map<string, RigidBody>,
): Cast {
  return (origin, dir, max, skip) => {
    const ray = new R.Ray({ x: origin.x / PPM, y: origin.y / PPM, z: origin.z / PPM }, dir);
    const flags = R.QueryFilterFlags.EXCLUDE_SENSORS;
    const hit = world.castRayAndGetNormal(ray, max / PPM, true, flags, undefined, undefined, bodies.get(skip));
    if (!hit) return undefined;
    return { id: colliders.get(hit.collider.handle)?.id, t: hit.timeOfImpact * PPM, normal: hit.normal };
  };
}

const speed = (body: RigidBody) => {
  const v = body.linvel();
  return Math.hypot(v.x, v.y, v.z);
};

/**
 * Whether a loose body touching `body` came in at `push` m/s or faster.
 * The solver has stopped it by now, so its speed a tick earlier counts too.
 */
function pressed(world: World, body: RigidBody, push: number, before: Map<number, number>) {
  let hit = false;
  for (let i = 0; i < body.numColliders(); i++) {
    const own = body.collider(i);
    world.contactPairsWith(own, (other) => {
      const loose = other.parent();
      if (hit || !loose?.isDynamic()) return;
      if (Math.max(speed(loose), before.get(loose.handle) ?? 0) < push) return;
      world.contactPair(own, other, (manifold) => (hit ||= manifold.numContacts() > 0));
    });
  }
  return hit;
}

/** Trace lighting and sample the receivers for the next circuit tick. */
export function spatialLightUpdater(
  R: RapierApi,
  world: World,
  entries: SpatialEntry[],
  items: Body[],
  colliders: Map<number, Body>,
): () => void {
  if (!entries.some(({ model }) => isLightSource(lightOf(model)))) return () => {};
  const torches = entries.flatMap((entry) => {
    const profile = PARTS[entry.model.kind].light;
    return profile?.mode === 'torch' ? [{ entry, push: profile.push }] : [];
  });
  const lenses = entries.flatMap(({ model }) => {
    const profile = PARTS[model.kind].light;
    return profile?.mode === 'lens' ? [profile.burnTicks] : [];
  });
  const burnTicks = lenses.length ? Math.min(...lenses) : Infinity;
  const cast = rapierCast(R, world, colliders, new Map(entries.map(({ model, body }) => [model.id, body])));
  const models = new Map(entries.map(({ model }) => [model.id, model]));
  const receive = spatialLightReceivers(items);
  const heat = new Map<string, number>();
  const before = new Map<number, number>();
  const loose = entries.filter(({ body }) => body.isDynamic());
  let tick = 0;
  return () => {
    tick++;
    for (const { entry, push } of torches)
      if (!entry.model.switchOn && pressed(world, entry.body, push, before)) entry.model.switchOn = true;
    if (torches.length) for (const { body } of loose) before.set(body.handle, speed(body));
    const poses = entries.map(({ model }) => spatialPose(model));
    const trace = traceSpatialLight(poses, cast, (part, profile) => sourceLit(items, models.get(part.id)!, profile));
    receive(trace.hits);
    for (const [id, hit] of trace.hits) {
      if (!hit.focused || !flammable(PARTS[models.get(id)!.kind].fire)) continue;
      const ticks = (heat.get(id) ?? 0) + 1;
      heat.set(id, ticks);
      if (ticks >= burnTicks) ignite(items, id, tick);
    }
  };
}
