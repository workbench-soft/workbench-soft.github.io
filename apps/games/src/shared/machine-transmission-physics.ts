import { GearJoint, type World } from 'planck';
import { PARTS, type Body, type Link } from './machine.ts';
import type { Entry } from './machine-physics-bodies.ts';
import { connectRack } from './machine-rack-physics.ts';
import { rackOccupied } from './machine-rack-rules.ts';
import { clutchLink, clutchUpdater, type SwitchedTransmission } from './machine-clutch-physics.ts';
import { frictionLink } from './machine-friction-physics.ts';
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
  const fixed: Link[] = [];
  const switched: SwitchedTransmission[] = [];
  for (const link of links) {
    if (!isTransmission(link)) continue;
    const a = byId.get(link.from);
    const b = byId.get(link.to);
    if (!a || !b || transmissionType(a.model, b.model) !== link.type || !validSpacing(a.model, b.model)) continue;
    // Saved or imported layouts may bypass edit validation. Only install a forest of valid constraints.
    if (closesTransmissionCycle(link.from, link.to, connected)) continue;
    if (link.type === 'rack') {
      if (rackOccupied(a.model, b.model, connected) || !connectRack(world, a, b)) continue;
      connected.push(link);
      fixed.push(link);
      continue;
    }
    if (!a.axle || !b.axle) continue;
    const ratio = ((link.type === 'gear' ? 1 : -1) * PARTS[b.model.kind].w) / PARTS[a.model.kind].w;
    if (PARTS[a.model.kind].clutchTorque !== undefined || PARTS[b.model.kind].clutchTorque !== undefined) {
      switched.push(frictionLink(world, a, b, link, ratio));
    } else if (PARTS[a.model.kind].clutch || PARTS[b.model.kind].clutch) {
      switched.push(clutchLink(world, a, b, link, ratio));
    } else {
      world.createJoint(new GearJoint({ collideConnected: false }, a.body, b.body, a.axle, b.axle, ratio));
      fixed.push(link);
    }
    connected.push(link);
  }
  registerTransmissionGraph(items, fixed);
  return clutchUpdater(items, fixed, switched);
}
