import type { World } from '@dimforge/rapier3d-deterministic-compat';
import { PPM } from '../machine-physics-scale.ts';
import type { Realm } from '../machine-realm.ts';
import type { Body } from '../machine.ts';
import type { SpatialEntry } from './spatial-body.ts';
import { flowFrom } from './spatial-fields.ts';
import { spatialPresses } from './spatial-press.ts';
import { throwSpawned } from './spatial-shots.ts';
import { touches } from './spatial-touch.ts';

type Household = Pick<Realm<SpatialEntry>, 'flow' | 'leans' | 'spawn' | 'presses' | 'onPress'>;

/** What bellows, sockets, toasters and vacuum cleaners ask of Rapier. */
export function spatialHousehold(
  world: World,
  entries: readonly SpatialEntry[],
  items: Body[],
  colliders: Map<number, Body>,
): Household {
  const presses = spatialPresses(world, entries, colliders);
  return {
    flow: (air, origin, dir, target, speed) => flowFrom(air, origin, dir, target, target.body.mass(), speed),
    leans: (a, b) => touches(world, a.body, colliders).some(({ body }) => body.handle === b.body.handle),
    spawn: (parent, id, _kind, { x, y, z }, velocity) => {
      const body = throwSpawned(entries, items, parent, id, { x: x / PPM, y: y / PPM, z: z / PPM }, velocity);
      body.setRotation(parent.body.rotation(), true);
    },
    presses,
    onPress: (entry, push, press) => {
      const landed = presses(entry, push);
      return () => {
        if (landed()) press();
      };
    },
  };
}
