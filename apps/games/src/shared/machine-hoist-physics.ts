import { PulleyJoint, Vec2, type World } from 'planck';
import { PARTS, type Link } from './machine.ts';
import { PPM, type Entry } from './machine-physics-bodies.ts';
import { hoistPair, hoistPort, isHoist } from './machine-hoist-rules.ts';
import { capHoistTravel } from './machine-hoist-travel.ts';
import { SlackPulleyJoint } from './machine-slack-pulley-joint.ts';

export function connectHoists(world: World, entries: Entry[], links: Link[]) {
  const parts = new Map(entries.map(({ model }) => [model.id, model]));
  const byId = new Map(entries.map((entry) => [entry.model.id, entry]));
  for (const block of entries) {
    const { model } = block;
    if (!isHoist(model)) continue;
    const pair = hoistPair(model, parts, links);
    if (!pair) continue;
    const leftLoad = byId.get(pair.left.to);
    const rightLoad = byId.get(pair.right.to);
    if (!leftLoad || !rightLoad || leftLoad === rightLoad) continue;
    const { body: a } = leftLoad;
    const { body: b } = rightLoad;
    if (!a.isDynamic() || !b.isDynamic()) continue;
    const left = hoistPort(model, 'hoistLeft');
    const right = hoistPort(model, 'hoistRight');
    const groundA = Vec2(left.x / PPM, left.y / PPM);
    const groundB = Vec2(right.x / PPM, right.y / PPM);
    const spec = PARTS[model.kind];
    const ratio = spec.hoistRatio ?? 1;
    const joint = spec.hoistSlack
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
        );
    world.createJoint(joint);
    capHoistTravel(world, block, leftLoad, rightLoad, joint);
  }
}
