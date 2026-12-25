import { recordInteraction } from '../machine-contacts.ts';
import { recordPhysicsEvent } from '../machine-physics-events.ts';
import type { Body } from '../machine.ts';
import { spatialHits } from './spatial-hits.ts';
import type { SpatialSimulation } from './spatial-world.ts';

/** Feeds Rapier contact forces into the contact and event logs that goals and evidence read. */
export function recordSpatialContacts(items: Body[], simulation: SpatialSimulation) {
  const { events, colliders } = simulation;
  const hits = spatialHits(items, simulation);
  events.drainContactForceEvents((event) => {
    hits.record(event);
    const a = colliders.get(event.collider1());
    const b = colliders.get(event.collider2());
    if (!a || !b || a === b) return;
    recordPhysicsEvent(items, 'contact', a.id, b.id);
    recordPhysicsEvent(items, 'contact', b.id, a.id);
    recordInteraction(items, a, b);
    recordInteraction(items, b, a);
  });
  hits.endStep();
  events.clear();
}
