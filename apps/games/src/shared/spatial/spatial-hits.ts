import type { TempContactForceEvent } from '@dimforge/rapier3d-deterministic-compat';
import { AUDIBLE_IMPULSE, recordImpact } from '../machine-impacts.ts';
import { STEP, type Body } from '../machine.ts';
import type { SpatialEntry } from './spatial-body.ts';
import type { SpatialSimulation } from './spatial-world.ts';

type Hits = { record: (event: TempContactForceEvent) => void; endStep: () => void };
const trackers = new WeakMap<SpatialSimulation, Hits>();

/** Sounds each new contact once, like the planar engine: a pair sounds again after it has come apart. */
function track(items: Body[], { entries, colliders }: SpatialSimulation): Hits {
  const sides = new Map<Body, SpatialEntry>(entries.map((entry) => [entry.model, entry]));
  const side = (handle: number) => sides.get(colliders.get(handle)!);
  let played = new Set<string>();
  let touching = new Set<string>();
  return {
    record(event) {
      const [first, second] = [event.collider1(), event.collider2()];
      const pair = first < second ? `${first} ${second}` : `${second} ${first}`;
      if (played.has(pair)) return void touching.add(pair);
      const strength = event.maxForceMagnitude() * STEP;
      if (strength < AUDIBLE_IMPULSE) return;
      touching.add(pair);
      const [a, b] = [side(first), side(second)];
      if (!a || a !== b) recordImpact(items, strength, a, b);
    },
    endStep() {
      [played, touching] = [touching, played];
      touching.clear();
    },
  };
}

export function spatialHits(items: Body[], simulation: SpatialSimulation): Hits {
  let hits = trackers.get(simulation);
  if (!hits) trackers.set(simulation, (hits = track(items, simulation)));
  return hits;
}
