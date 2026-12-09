import { PulleyJoint, type World } from 'planck';
import { PARTS, type Link } from './machine.ts';
import { PPM, type Entry } from './machine-physics-bodies.ts';
import { hoistPair, hoistPort, isHoist } from './machine-hoist-rules.ts';

export function connectHoists(world: World, entries: Entry[], links: Link[]) {
  const parts = new Map(entries.map(({ model }) => [model.id, model]));
  const bodies = new Map(entries.map(({ model, body }) => [model.id, body]));
  for (const { model } of entries) {
    if (!isHoist(model)) continue;
    const pair = hoistPair(model, parts, links);
    if (!pair) continue;
    const a = bodies.get(pair.left.to);
    const b = bodies.get(pair.right.to);
    if (!a?.isDynamic() || !b?.isDynamic() || a === b) continue;
    const left = hoistPort(model, 'hoistLeft');
    const right = hoistPort(model, 'hoistRight');
    world.createJoint(
      new PulleyJoint(
        { collideConnected: true },
        a,
        b,
        { x: left.x / PPM, y: left.y / PPM },
        { x: right.x / PPM, y: right.y / PPM },
        a.getWorldCenter(),
        b.getWorldCenter(),
        PARTS[model.kind].hoistRatio ?? 1,
      ),
    );
  }
}
