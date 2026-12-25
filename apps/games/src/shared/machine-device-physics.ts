import type { World } from 'planck';
import type { Body, Link } from './machine.ts';
import type { Entry } from './machine-physics-bodies.ts';
import { runnerUpdater } from './machine-runner-physics.ts';
import { applianceUpdater } from './machine-appliance-physics.ts';
import { propUpdater } from './machine-prop-physics.ts';
import { launcherUpdater } from './machine-launcher-physics.ts';
import { fireShot } from './machine-launcher-shots.ts';
import { planarRealm } from './machine-planar-realm.ts';
import { strikeUpdater } from './machine-strike-physics.ts';
import { nailUpdater } from './machine-nail-physics.ts';
import { lightUpdater } from './machine-light-physics.ts';
import { surpriseUpdater } from './machine-surprise-physics.ts';
import { airUpdater } from './machine-air-physics.ts';
import { animalUpdater } from './machine-animal-physics.ts';

// W18 genre families update here, once a tick after the signal pass and
// before the world step. Append a family's updater at the end: the order
// is part of deterministic replay.
export function deviceUpdater(world: World, entries: Entry[], items: Body[], links: Link[]) {
  const realm = planarRealm(world, entries, items);
  const updates = [
    runnerUpdater(world, entries, items),
    applianceUpdater(world, entries, items),
    propUpdater(world, entries, items),
    launcherUpdater(realm, entries, items, links, (entry) => fireShot(world, entry, items, entries)),
    strikeUpdater(entries, items),
    nailUpdater(world, entries),
    lightUpdater(world, entries, items),
    surpriseUpdater(realm, entries, items),
    airUpdater(realm, entries, items),
    animalUpdater(world, entries, items),
  ];
  return () => {
    for (const update of updates) update();
  };
}
