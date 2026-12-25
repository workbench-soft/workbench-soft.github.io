import { RopeJoint, type World } from 'planck';
import { PARTS, type Body, type Link } from './machine.ts';
import { effectiveWinch, winchMaximum } from './machine-winch-settings.ts';
import { winchUpdater } from './machine-winch-physics.ts';
import { reversibleWinchUpdater } from './machine-reversible-winch.ts';
import { hasState } from './machine-part-state.ts';
import { hasSignal } from './machine-signal-graph.ts';
import { hasSignalOutput } from './machine-ports.ts';
import { PPM, type Entry } from './machine-physics-bodies.ts';
import { ropeEndpoints, validRopePose } from './machine-rope-rules.ts';
import { localRopeEnd } from './machine-rope-ends.ts';

const scaled = ({ x, y }: { x: number; y: number }) => ({ x: x / PPM, y: y / PPM });

export function connectRopes(world: World, entries: Entry[], links: Link[], items: Body[]) {
  const byId = new Map(entries.map((entry) => [entry.model.id, entry]));
  const used = new Set<string>();
  const update: (() => void)[] = [];
  for (const link of links) {
    if (link.type !== 'rope') continue;
    const a = byId.get(link.from);
    const b = byId.get(link.to);
    if (!a || !b || !validRopePose(a.model, b.model, link.length)) continue;
    const endpoints = ropeEndpoints(a.model, b.model)!;
    if (used.has(endpoints[0].id)) continue;
    const spec = PARTS[endpoints[0].kind].winch;
    world.createJoint(
      new RopeJoint({
        bodyA: a.body,
        bodyB: b.body,
        localAnchorA: scaled(localRopeEnd(a.model, b.model)),
        localAnchorB: scaled(localRopeEnd(b.model, a.model)),
        maxLength: (spec ? winchMaximum(link.length, spec) : link.length) / PPM,
        collideConnected: true,
      }),
    );
    if (spec) {
      const anchor = byId.get(endpoints[0].id)!;
      const load = byId.get(endpoints[1].id)!;
      const settings = effectiveWinch(anchor.model, spec);
      const connected = links.some((l) => {
        const source = byId.get(l.from)?.model;
        return l.type === 'wire' && l.to === anchor.model.id && !!source && hasSignalOutput(source.kind);
      });
      const direction = () => (!connected ? 0 : hasSignal(items, anchor.model.id) ? -1 : 1);
      const wind = spec.payout
        ? reversibleWinchUpdater(anchor.body, load.body, settings, link.length, direction)
        : winchUpdater(anchor.body, load.body, settings, link.length);
      // Scissors mark both ends of a rope they cut; the winch then turns empty.
      const cut = () => endpoints.every(({ id }) => hasState(items, id, 'cut'));
      update.push(() => (cut() ? undefined : wind()));
    }
    used.add(endpoints[0].id);
  }
  return () => {
    for (const tick of update) tick();
  };
}
