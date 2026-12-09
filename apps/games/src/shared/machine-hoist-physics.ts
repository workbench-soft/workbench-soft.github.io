import { PulleyJoint, Vec2, type World } from 'planck';
import { PARTS, type Link } from './machine.ts';
import { PPM, type Entry } from './machine-physics-bodies.ts';
import { hoistPair, hoistPort, isHoist } from './machine-hoist-rules.ts';
import { SlackPulleyJoint } from './machine-slack-pulley-joint.ts';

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
    const groundA = Vec2(left.x / PPM, left.y / PPM);
    const groundB = Vec2(right.x / PPM, right.y / PPM);
    const spec = PARTS[model.kind];
    const ratio = spec.hoistRatio ?? 1;
    world.createJoint(
      spec.hoistSlack
        ? new SlackPulleyJoint(a, b, groundA, groundB, ratio, spec.hoistSlack / PPM)
        : new PulleyJoint(
            { collideConnected: true },
            a,
            b,
            groundA,
            groundB,
            a.getWorldCenter(),
            b.getWorldCenter(),
            ratio,
          ),
    );
  }
}
