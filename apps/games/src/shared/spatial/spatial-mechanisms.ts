import type { World } from '@dimforge/rapier3d-deterministic-compat';
import { animalUpdater } from '../machine-animal-physics.ts';
import { applianceUpdater } from '../machine-appliance-physics.ts';
import { airUpdater } from '../machine-air-physics.ts';
import { fireUpdater } from '../machine-fire-physics.ts';
import { launcherUpdater } from '../machine-launcher-physics.ts';
import { hasSignal } from '../machine-signal-graph.ts';
import { surpriseUpdater } from '../machine-surprise-physics.ts';
import { PARTS, type Body, type Link } from '../machine.ts';
import { rapier } from './rapier-load.ts';
import { spatialAirForces } from './spatial-air-forces.ts';
import type { SpatialEntry } from './spatial-body.ts';
import { spatialImpacts } from './spatial-impacts.ts';
import { spatialPneumatics } from './spatial-pneumatics.ts';
import { spatialRealm } from './spatial-realm.ts';
import { spatialRunners } from './spatial-runners.ts';
import { fireSpatialShot } from './spatial-shots.ts';
import { spatialSlides } from './spatial-slides.ts';
import { spatialStrikes } from './spatial-strikes.ts';
import { spatialJumpers } from './spatial-toys.ts';
import { spatialTreadmills } from './spatial-treadmills.ts';
import { spatialWinches } from './spatial-winches.ts';

// A latched part is a fixed body on its hinge until the first HIGH input lets it swing.
function latches(entries: SpatialEntry[], items: Body[]) {
  const { RigidBodyType } = rapier();
  const held = entries.filter(({ model }) => PARTS[model.kind].releaseLatch);
  return () => {
    for (const { model, body } of held)
      if (body.isFixed() && hasSignal(items, model.id)) body.setBodyType(RigidBodyType.Dynamic, true);
  };
}

/** Part mechanisms that act once a tick, after signals and before the solver step. */
export function spatialMechanisms(
  world: World,
  entries: SpatialEntry[],
  items: Body[],
  colliders: Map<number, Body>,
  links: Link[],
): () => void {
  const realm = spatialRealm(world, entries, items, colliders);
  const updates = [
    latches(entries, items),
    spatialSlides(entries, items),
    spatialJumpers(world, entries),
    spatialPneumatics(entries, items, links),
    spatialAirForces(entries, items),
    spatialWinches(entries, items, links),
    spatialStrikes(world, entries, items, colliders),
    spatialImpacts(world, entries, items, colliders),
    spatialRunners(world, entries, items, colliders),
    spatialTreadmills(world, entries, colliders),
    fireUpdater(realm, entries, items),
    launcherUpdater(realm, entries, items, links, fireSpatialShot(realm, entries, items)),
    applianceUpdater(realm, entries, items),
    surpriseUpdater(realm, entries, items),
    airUpdater(realm, entries, items),
    animalUpdater(realm, entries, items),
  ];
  return () => {
    for (const update of updates) update();
  };
}
