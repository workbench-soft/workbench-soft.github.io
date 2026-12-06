import { WeldJoint, type World } from 'planck';
import type { Link } from './machine.ts';
import type { Entry } from './machine-physics-bodies.ts';
import { weldOccupied, weldPair, weldSpacing } from './machine-weld-rules.ts';

export function connectWelds(world: World, entries: Entry[], links: Link[]) {
  const byId = new Map(entries.map((e) => [e.model.id, e]));
  const accepted: Link[] = [];
  for (const link of links) {
    if (link.type !== 'weld') continue;
    const a = byId.get(link.from);
    const b = byId.get(link.to);
    if (!a || !b || !weldSpacing(a.model, b.model) || weldOccupied(a.model, b.model, accepted)) continue;
    const pair = weldPair(a.model, b.model);
    if (!pair) continue;
    const mount = pair.mount.id === a.model.id ? a : b;
    const load = mount === a ? b : a;
    const anchor = load.body.getWorldCenter();
    const joint = new WeldJoint({ collideConnected: false, frequencyHz: 0 }, mount.body, load.body, anchor);
    if (world.createJoint(joint)) accepted.push(link);
  }
}
