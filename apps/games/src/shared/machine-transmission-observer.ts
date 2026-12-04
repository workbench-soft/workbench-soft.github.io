import type { World } from 'planck';
import type { Body, Link } from './machine.ts';
import type { Entry } from './machine-physics-bodies.ts';
import { recordPhysicsEvent } from './machine-physics-events.ts';
import { transmissionLoadReader } from './machine-transmission-load.ts';
import { transmissionPowerReader } from './machine-transmission-power.ts';

export function observeTransmissionLoads(world: World, entries: Entry[], links: Link[], items: Body[]) {
  if (!links.some((link) => link.type === 'gear' || link.type === 'belt')) return undefined;
  const read = transmissionLoadReader(world, entries);
  const power = transmissionPowerReader(world, entries);
  return () => {
    for (const load of read()) recordPhysicsEvent(items, 'transmission-load', load.partA, load.partB);
    for (const flow of power()) recordPhysicsEvent(items, 'transmission-power', flow.sourceId, flow.targetId);
  };
}
