import type { Collider, World } from '@dimforge/rapier3d-deterministic-compat';
import { checkedMaterial } from '../machine-physical-parameters.ts';
import { shapedSpec } from '../machine-part-shape.ts';
import { isPowered } from '../machine-signals.ts';
import { PARTS, type Body } from '../machine.ts';
import type { SpatialEntry } from './spatial-body.ts';
import { driveConveyorContact } from './spatial-conveyor-contact.ts';
import { spatialWheelToys } from './spatial-toys.ts';
import { rotate } from './spatial-pose.ts';

function driveBelt(world: World, belt: SpatialEntry, speed: number, friction: number) {
  const axis = rotate(belt.body.rotation(), { x: 0, y: 0, z: 1 });
  for (let i = 0; i < belt.body.numColliders(); i++) {
    const own = belt.body.collider(i);
    const contacts: Collider[] = [];
    world.contactPairsWith(own, (target) => contacts.push(target));
    contacts.sort((a, b) => a.handle - b.handle);
    for (const target of contacts) {
      const body = target.parent();
      if (!body?.isDynamic()) continue;
      world.contactPair(own, target, (manifold, flipped) => {
        driveConveyorContact(manifold, flipped, target, body, axis, speed, friction);
      });
    }
  }
}

/** Conveyors, then the wheels of toys. Use the just-solved normal loads. No conveyor state exists outside the solver snapshot. */
export function spatialConveyorUpdater(world: World, entries: SpatialEntry[], items: Body[]) {
  const toys = spatialWheelToys(world, entries);
  const belts = entries
    .filter(({ model }) => PARTS[model.kind].belt !== undefined)
    .map((entry) => {
      const spec = shapedSpec(entry.model);
      return { entry, speed: spec.belt!, friction: checkedMaterial(entry.model.kind, spec).friction };
    });
  return () => {
    for (const { entry, speed, friction } of belts) {
      driveBelt(world, entry, isPowered(items, entry.model) ? speed : 0, friction);
    }
    toys();
  };
}
