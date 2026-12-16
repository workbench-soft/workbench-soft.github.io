import type { Collider, PhysicsHooks, Vector, World } from '@dimforge/rapier3d-deterministic-compat';
import { PARTS, STEP } from '../machine.ts';
import { rapier } from './rapier-load.ts';
import type { SpatialEntry } from './spatial-body.ts';
import { rotate } from './spatial-pose.ts';

const dot = (a: Vector, b: Vector) => a.x * b.x + a.y * b.y + a.z * b.z;

function pose(collider: Collider) {
  return { shape: collider.shape, position: collider.translation(), rotation: collider.rotation() };
}

type Cargo = ReturnType<typeof pose> & { velocity: Vector };

function allowsContact(guide: ReturnType<typeof pose>, cargo: Cargo) {
  const up = rotate(guide.rotation, { x: 0, y: -1, z: 0 });
  if (dot(cargo.velocity, up) > 0.05) return false;
  const prediction = Math.hypot(cargo.velocity.x, cargo.velocity.y, cargo.velocity.z) * STEP + 0.025;
  const contact = guide.shape.contactShape(
    guide.position,
    guide.rotation,
    cargo.shape,
    cargo.position,
    cargo.rotation,
    prediction,
  );
  return !!contact && dot(contact.normal1, up) >= 0.5;
}

export function spatialSolver(world: World, entries: SpatialEntry[]) {
  const R = rapier();
  const events = new R.EventQueue(true);
  const guides = new Map<number, ReturnType<typeof pose>>();
  for (const { model, body } of entries) {
    if (!PARTS[model.kind].oneWay) continue;
    for (let index = 0; index < body.numColliders(); index++) {
      const collider = body.collider(index);
      guides.set(collider.handle, pose(collider));
    }
  }
  if (!guides.size) return { events, solve: () => world.step(events) };
  const cargo = new Map<number, Cargo>();
  const hooks: PhysicsHooks = {
    filterContactPair(a, b) {
      const guide = guides.get(a) ?? guides.get(b);
      const target = cargo.get(guides.has(a) ? b : a);
      return guide && target && allowsContact(guide, target) ? R.SolverFlags.COMPUTE_IMPULSE : null;
    },
    filterIntersectionPair: () => true,
  };
  const solve = () => {
    cargo.clear();
    // The hook runs inside the solver's WASM borrow. Cache world data before calling world.step.
    world.forEachCollider((collider) => {
      const body = collider.parent();
      if (body?.isDynamic()) cargo.set(collider.handle, { ...pose(collider), velocity: body.linvel() });
    });
    world.step(events, hooks);
  };
  return { events, solve };
}
