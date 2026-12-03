import { GearJoint, type World } from 'planck';
import { PARTS, type Body, type Link } from './machine.ts';
import type { Entry } from './machine-physics-bodies.ts';
import { registerTransmissionGraph } from './machine-transmission-evidence.ts';
import {
  closesTransmissionCycle,
  isTransmission,
  transmissionType,
  validSpacing,
} from './machine-transmission-rules.ts';

export function connectTransmissions(world: World, entries: Entry[], links: Link[], items: Body[]) {
  const byId = new Map(entries.map((entry) => [entry.model.id, entry]));
  const connected: Link[] = [];
  for (const link of links) {
    if (!isTransmission(link)) continue;
    const a = byId.get(link.from);
    const b = byId.get(link.to);
    if (!a?.axle || !b?.axle || transmissionType(a.model, b.model) !== link.type || !validSpacing(a.model, b.model))
      continue;
    // Saved or imported layouts may bypass edit validation. Only install a forest of valid constraints.
    if (closesTransmissionCycle(link.from, link.to, connected)) continue;
    const ratio = ((link.type === 'gear' ? 1 : -1) * PARTS[b.model.kind].w) / PARTS[a.model.kind].w;
    world.createJoint(new GearJoint({ collideConnected: false }, a.body, b.body, a.axle, b.axle, ratio));
    connected.push(link);
  }
  registerTransmissionGraph(items, connected);
}
